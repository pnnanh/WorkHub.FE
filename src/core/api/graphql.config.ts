import { ApolloClient, InMemoryCache, createHttpLink, Observable } from '@apollo/client';
import { setContext } from '@apollo/client/link/context';
import { onError } from '@apollo/client/link/error';
import { ServerError } from '@apollo/client/errors';
import { API_CONFIG, API_ENDPOINTS } from '../../config/api.config';
import { tokenStore } from '../auth/token.store';
import { APP_CONFIG } from '../../config/app.config';
import { storage } from '../utils/storage.utils';
import axios from 'axios';

const httpLink = createHttpLink({
    uri: `${API_CONFIG.BASE_URL}/graphql`,
});

const authLink = setContext((_, { headers }) => {
    // Read the access token from in-memory store (never from localStorage).
    const token = tokenStore.getAccessToken();

    return {
        headers: {
            ...headers,
            Authorization: token ? `Bearer ${token}` : '',
        },
    };
});

/**
 * Shared refresh promise for Apollo 401 handling.
 * Mirrors the same deduplication pattern used in the axios interceptor.
 */
let _apolloRefreshPromise: Promise<string> | null = null;

const errorLink = onError(({ error, operation, forward }) => {
    if (ServerError.is(error) && error.statusCode === 401) {
        const refreshToken = storage.local.get<string>(APP_CONFIG.REFRESH_TOKEN_STORAGE_KEY);
        if (!refreshToken) {
            window.dispatchEvent(new CustomEvent('auth:session-expired'));
            return;
        }

        if (!_apolloRefreshPromise) {
            _apolloRefreshPromise = axios
                .post(`${API_CONFIG.BASE_URL}${API_ENDPOINTS.auth.refresh}`, { refreshToken })
                .then((res) => {
                    const data = res.data as { accessToken?: string; refreshToken?: string };
                    if (!data?.accessToken || !data?.refreshToken) {
                        throw new Error('Invalid refresh response');
                    }
                    tokenStore.setAccessToken(data.accessToken);
                    storage.local.set(APP_CONFIG.REFRESH_TOKEN_STORAGE_KEY, data.refreshToken);
                    return data.accessToken;
                })
                .catch((err) => {
                    _apolloRefreshPromise = null;
                    tokenStore.clear();
                    storage.local.remove(APP_CONFIG.REFRESH_TOKEN_STORAGE_KEY);
                    window.dispatchEvent(new CustomEvent('auth:session-expired'));
                    throw err;
                })
                .finally(() => {
                    _apolloRefreshPromise = null;
                });
        }

        // Retry the operation with the new token after refresh.
        return new Observable((observer) => {
            _apolloRefreshPromise!
                .then((newToken) => {
                    operation.setContext(({ headers: h }: { headers: Record<string, string> }) => ({
                        headers: {
                            ...h,
                            Authorization: `Bearer ${newToken}`,
                        },
                    }));
                    forward(operation).subscribe(observer);
                })
                .catch((err) => observer.error(err));
        });
    }
});

export const graphqlClient = new ApolloClient({
    link: errorLink.concat(authLink).concat(httpLink),
    cache: new InMemoryCache(),
    defaultOptions: {
        watchQuery: {
            // cache-and-network: returns cached data immediately, then updates from network.
            fetchPolicy: 'cache-and-network',
        },
    },
});
