import { gql } from '@apollo/client';

export const GET_MEETING = gql`
  query GetMeeting($id: ID!) {
    getMeeting(id: $id) {
      id
      title
      description
      startTime
      endTime
      location
      meetingUrl
      organizer {
        id
        name
        avatar
      }
      attendees {
        user {
          id
          name
          email
          avatar
        }
        responseStatus
      }
    }
  }
`;

export const GET_UPCOMING_MEETINGS = gql`
  query GetUpcomingMeetings($organizationId: ID!, $days: Int = 7) {
    getUpcomingMeetings(organizationId: $organizationId, days: $days) {
      id
      title
      startTime
      endTime
      location
      meetingUrl
      attendees {
        user {
          name
          email
        }
        responseStatus
      }
    }
  }
`;

export const CREATE_MEETING = gql`
  mutation CreateMeeting($input: CreateMeetingInput!) {
    createMeeting(input: $input) {
      success
      meetingId
      errorMessage
    }
  }
`;

// Subscriptions
export const ON_MEETING_REMINDER = gql`
  subscription OnMeetingReminder($userId: ID!) {
    onMeetingReminder(userId: $userId) {
      meetingId
      title
      startTime
      reminderType
    }
  }
`;

export const ON_MEETING_STATUS_CHANGED = gql`
  subscription OnMeetingStatusChanged($meetingId: ID!) {
    onMeetingStatusChanged(meetingId: $meetingId) {
      meetingId
      newStatus
      updatedBy {
        name
      }
    }
  }
`;

export const ON_MEETING_CREATED = gql`
  subscription OnMeetingCreated($organizationId: ID!) {
    onMeetingCreated(organizationId: $organizationId) {
      meetingId
      title
      startTime
      organizer {
        name
      }
    }
  }
`;
