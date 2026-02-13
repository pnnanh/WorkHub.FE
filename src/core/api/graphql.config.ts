import { ApolloClient, InMemoryCache, createHttpLink } from '@apollo/client';
import { setContext } from '@apollo/client/link/context';
import { API_CONFIG } from '../../config/api.config';
import { APP_CONFIG } from '../../config/app.config';
import { storage } from '../utils/storage.utils';

const httpLink = createHttpLink({
    uri: `${API_CONFIG.BASE_URL}/graphql`,
});

const authLink = setContext((_, { headers }) => {
    // Get the authentication token from local storage if it exists
    const token = storage.local.get<string>(APP_CONFIG.TOKEN_STORAGE_KEY);

    // Return the headers to the context so httpLink can read them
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
            fetchPolicy: 'network-only', // Prefer fresh data for now
        },
    },
});
