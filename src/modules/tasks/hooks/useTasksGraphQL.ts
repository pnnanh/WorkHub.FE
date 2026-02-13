import { useQuery, useMutation, useSubscription } from '@apollo/client/react';
import { GET_TASKS, GET_MY_TASKS, SEARCH_TASKS, CREATE_TASK, ON_TASK_UPDATED } from '../api/tasks.graphql';
import { TaskStatus, TaskPriority } from '../types/task.types';

export interface TasksListVars {
    pageNumber: number;
    pageSize: number;
    status?: TaskStatus;
    priority?: TaskPriority;
}

export const useTasksListGraphQL = (variables: TasksListVars) => {
    return useQuery(GET_TASKS, {
        variables,
        notifyOnNetworkStatusChange: true,
    });
};

export const useMyTasksListGraphQL = (variables: Omit<TasksListVars, 'priority'>) => {
    return useQuery(GET_MY_TASKS, {
        variables,
    });
};

export const useSearchTasksGraphQL = (searchTerm: string, pageNumber = 1, pageSize = 10) => {
    return useQuery(SEARCH_TASKS, {
        variables: { searchTerm, pageNumber, pageSize },
        skip: !searchTerm,
    });
};

export const useCreateTaskGraphQL = () => {
    const [createTask, { data, loading, error }] = useMutation(CREATE_TASK);
    return { createTask, data, loading, error };
};

export const useTaskUpdatedSubscription = (taskId: string) => {
    return useSubscription(ON_TASK_UPDATED, {
        variables: { taskId },
        skip: !taskId,
    });
};
