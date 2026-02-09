import { useQuery, useMutation, useSubscription } from '@apollo/client/react';
import {
    GET_MEETING,
    GET_UPCOMING_MEETINGS,
    CREATE_MEETING,
    ON_MEETING_REMINDER,
    ON_MEETING_STATUS_CHANGED,
    ON_MEETING_CREATED
} from '../api/meetings.graphql';

export const useMeetingGraphQL = (id: string) => {
    return useQuery(GET_MEETING, {
        variables: { id },
        skip: !id,
    });
};

export const useUpcomingMeetingsGraphQL = (organizationId: string, days = 7) => {
    return useQuery(GET_UPCOMING_MEETINGS, {
        variables: { organizationId, days },
        skip: !organizationId,
    });
};

export const useCreateMeetingGraphQL = () => {
    const [createMeeting, { data, loading, error }] = useMutation(CREATE_MEETING);
    return { createMeeting, data, loading, error };
};

export const useMeetingReminderSubscription = (userId: string) => {
    return useSubscription(ON_MEETING_REMINDER, {
        variables: { userId },
        skip: !userId,
    });
};

export const useMeetingStatusChangedSubscription = (meetingId: string) => {
    return useSubscription(ON_MEETING_STATUS_CHANGED, {
        variables: { meetingId },
        skip: !meetingId,
    });
};

export const useMeetingCreatedSubscription = (organizationId: string) => {
    return useSubscription(ON_MEETING_CREATED, {
        variables: { organizationId },
        skip: !organizationId,
    });
};
