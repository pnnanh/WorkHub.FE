import { useQuery, useMutation, useSubscription } from '@apollo/client/react';
import { GET_USER, GET_ME, UPDATE_PROFILE, ON_USER_PRESENCE_CHANGED } from '../api/users.graphql';

export const useUserGraphQL = (id: string) => {
    return useQuery(GET_USER, {
        variables: { id },
        skip: !id,
    });
};

export const useMeGraphQL = () => {
    return useQuery(GET_ME);
};

export const useUpdateProfileGraphQL = () => {
    const [updateProfile, { data, loading, error }] = useMutation(UPDATE_PROFILE);
    return { updateProfile, data, loading, error };
};

export const useUserPresenceSubscription = () => {
    return useSubscription(ON_USER_PRESENCE_CHANGED);
};
