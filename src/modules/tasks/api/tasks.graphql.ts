/**
 * @deprecated These GraphQL operations are no longer used. The Tasks module
 * has migrated to REST-based data fetching via React Query (see tasks.api.ts).
 * These definitions are kept for reference only and can be deleted once the
 * GraphQL endpoint is fully removed from the backend.
 */
import { gql } from '@apollo/client';

export const GET_TASKS = gql`
  query GetTasks($pageNumber: Int = 1, $pageSize: Int = 10, $status: TaskStatus, $priority: TaskPriority) {
    getTasks(pageNumber: $pageNumber, pageSize: $pageSize, status: $status, priority: $priority) {
      items {
        id
        title
        description
        status
        priority
        dueDate
        assignee {
          id
          name
          email
          avatar
        }
        team {
          id
          name
          leadName
        }
      }
      pageNumber
      pageSize
      totalCount
      totalPages
    }
  }
`;

export const GET_MY_TASKS = gql`
  query GetMyTasks($pageNumber: Int = 1, $pageSize: Int = 10, $status: TaskStatus) {
    getMyTasks(pageNumber: $pageNumber, pageSize: $pageSize, status: $status) {
      items {
        id
        title
        description
        status
        priority
        dueDate
        assignee {
          id
          name
          email
          avatar
        }
        team {
          id
          name
          leadName
        }
      }
      pageNumber
      pageSize
      totalCount
      totalPages
    }
  }
`;

export const SEARCH_TASKS = gql`
  query SearchTasks($searchTerm: String!, $pageNumber: Int = 1, $pageSize: Int = 10) {
    searchTasks(searchTerm: $searchTerm, pageNumber: $pageNumber, pageSize: $pageSize) {
      items {
        id
        title
        description
        status
        priority
        dueDate
        assignee {
          id
          name
          email
          avatar
        }
        team {
          id
          name
          leadName
        }
      }
      pageNumber
      pageSize
      totalCount
      totalPages
    }
  }
`;

export const CREATE_TASK = gql`
  mutation CreateTask($input: CreateTaskInput!) {
    createTask(input: $input) {
      success
      taskId
      errorMessage
    }
  }
`;

// Subscriptions
export const ON_TASK_UPDATED = gql`
  subscription OnTaskUpdated($taskId: ID!) {
    onTaskUpdated(taskId: $taskId) {
      taskId
      title
      status
      updatedBy {
        name
      }
      updatedAt
    }
  }
`;
