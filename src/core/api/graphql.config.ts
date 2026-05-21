import { ApolloClient, InMemoryCache, createHttpLink } from '@apollo/client';
import { setContext } from '@apollo/client/link/context';
import { API_CONFIG } from '../../config/api.config';
import { tokenStore } from '../auth/token.store';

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

export const graphqlClient = new ApolloClient({
    link: authLink.concat(httpLink),
    cache: new InMemoryCache(),
    defaultOptions: {
        watchQuery: {
            // cache-and-network: returns cached data immediately, then updates from network.
            fetchPolicy: 'cache-and-network',
        },
    },
});
