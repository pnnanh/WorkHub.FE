import { useQuery, useMutation } from '@apollo/client/react';
import { GET_TEAM, CREATE_TEAM } from '../api/teams.graphql';

export const useTeamGraphQL = (id: string) => {
    return useQuery(GET_TEAM, {
        variables: { id },
        skip: !id,
    });
};

export const useCreateTeamGraphQL = () => {
    const [createTeam, { data, loading, error }] = useMutation(CREATE_TEAM);
    return { createTeam, data, loading, error };
};
