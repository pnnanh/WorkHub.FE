import { gql } from '@apollo/client';

export const GET_TEAM = gql`
  query GetTeam($id: ID!) {
    getTeam(id: $id) {
      id
      name
      description
      leadName
      memberCount
      members {
        id
        name
        role
        avatar
      }
    }
  }
`;

export const CREATE_TEAM = gql`
  mutation CreateTeam($input: CreateTeamInput!) {
    createTeam(input: $input) {
      success
      teamId
      errorMessage
    }
  }
`;
