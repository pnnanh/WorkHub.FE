import { gql } from '@apollo/client';

export const GET_USER = gql`
  query GetUser($id: ID!) {
    getUser(id: $id) {
      id
      email
      firstName
      lastName
      phoneNumber
      avatar
      bio
      status
    }
  }
`;

export const GET_ME = gql`
  query GetMe {
    getMe {
      id
      email
      firstName
      lastName
      phoneNumber
      avatar
      bio
      status
    }
  }
`;

export const UPDATE_PROFILE = gql`
  mutation UpdateProfile($input: UpdateProfileInput!) {
    updateProfile(input: $input) {
      success
      userId
      errorMessage
    }
  }
`;

// Subscription for user presence (mentioned in GRAPHQL.md)
export const ON_USER_PRESENCE_CHANGED = gql`
  subscription OnUserPresenceChanged {
    onUserPresenceChanged {
      userId
      status
      timestamp
    }
  }
`;
