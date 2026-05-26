# WorkHub.FE — API Integration Architecture

**Document Version:** 1.0  
**Scope:** HTTP client, REST patterns, GraphQL, SignalR real-time, error handling, request deduplication

---

## 1. API Layer Overview

WorkHub.FE integrates with the backend through three transport mechanisms:

| Transport   | Library             | Scope                | Config Location                  |
| ----------- | ------------------- | -------------------- | -------------------------------- |
| REST (HTTP) | Axios 1.14          | All feature modules  | `src/core/api/axios.config.ts`   |
| GraphQL     | Apollo Client 4.1.6 | Tasks (limited)      | `src/core/api/graphql.config.ts` |
| Real-time   | SignalR 10.0.0      | Chat + Notifications | `src/core/api/signalr.config.ts` |

---

## 2. API Configuration

**Source:** App config (inferred from `src/core/api/`)

```text
BASE_URL:  VITE_API_BASE_URL || (dev: '', prod: 'https://localhost:7117')
API_BASE:  ${BASE_URL}/api/v1
GRAPHQL:   ${BASE_URL}/graphql
CHAT_HUB:  /hubs/chat
NOTIF_HUB: /hubs/notifications
Timeout:   30 seconds
Max File:  50MB
```

---

## 3. Axios HTTP Client

**Source:** [`src/core/api/axios.config.ts`]

### 3.1 Axios Instance Configuration

```typescript
const axiosInstance = axios.create({
  baseURL: API_BASE, // /api/v1
  timeout: 30000, // 30 seconds
  headers: {
    'Content-Type': 'application/json',
  },
})
```

### 3.2 Request Interceptor

Every outgoing request is augmented with:

1. **Bearer token** — from `tokenStore` in-memory access token:

   ```typescript
   config.headers.Authorization = `Bearer ${tokenStore.getAccessToken()}`
   ```

2. **Organization context header** — from `userStore.getState()`:

   ```typescript
   const orgId = useUserStore.getState().activeOrganizationId
   if (orgId) config.headers['X-Organization-Id'] = orgId
   ```

### 3.3 Response Interceptor — Error Handling

**Network errors (GET only):**

```typescript
// Exponential backoff retry for network failures
if (error.code === 'ERR_NETWORK' && config.method === 'GET') {
  const retryCount = config._retryCount || 0
  if (retryCount < 3) {
    const delay = Math.pow(2, retryCount) * 1000 // 2s, 4s, 8s
    config._retryCount = retryCount + 1
    await new Promise((resolve) => setTimeout(resolve, delay))
    return axiosInstance(config)
  }
}
```

**401 Unauthorized — Token Refresh:**

```typescript
// Single shared refresh promise prevents concurrent refresh races
if (error.response?.status === 401) {
  if (!_refreshPromise) {
    _refreshPromise = authService.refreshToken().finally(() => {
      _refreshPromise = null
    })
  }

  const newToken = await _refreshPromise
  // Retry original request with new token
  config.headers.Authorization = `Bearer ${newToken}`
  return axiosInstance(config)
}
```

If refresh fails:

```typescript
tokenStore.clearAccessToken()
localStorage.removeItem('workhub_refresh_token')
window.dispatchEvent(new Event('auth:session-expired'))
// AuthProvider listens → calls logout() → clears state → navigate to /login
```

**403 with Organization Access Denied:**

```typescript
if (
  error.response?.status === 403 &&
  error.response?.data?.title === 'Organization Access Denied'
) {
  useUserStore.getState().setActiveOrganizationId(null)
  window.dispatchEvent(new Event('auth:org-access-denied'))
  // AuthProvider listens → queryClient.clear()
}
```

### 3.4 GET Request Deduplication

In-flight GET requests are deduplicated by URL + params key to prevent concurrent duplicate fetches:

```typescript
const pendingRequests = new Map<string, Promise<any>>()

// Before request:
const key = `${config.url}?${JSON.stringify(config.params)}`
if (config.method === 'GET' && pendingRequests.has(key)) {
  return pendingRequests.get(key) // Return existing promise
}

// Store + cleanup on completion:
const requestPromise = axiosInstance(config).finally(() => pendingRequests.delete(key))
pendingRequests.set(key, requestPromise)
```

---

## 4. API Client Wrapper

**Source:** [`src/core/api/api-client.ts`]

The `request<T>()` function provides a consistent response envelope:

### 4.1 ApiResponse Type

```typescript
interface ApiResponse<T> {
  value: T
  isSuccess: boolean
  isFailure: boolean
  error: ApiError | null
}
```

### 4.2 request<T>() Implementation

```typescript
async function request<T>(config: AxiosRequestConfig): Promise<ApiResponse<T>> {
  const response = await axiosInstance(config)

  // Handle 204 No Content
  if (response.status === 204 || !response.data) {
    return { value: null as T, isSuccess: true, isFailure: false, error: null }
  }

  // If backend already returns ApiResponse structure → passthrough
  if ('isSuccess' in response.data && 'value' in response.data) {
    return response.data
  }

  // Wrap raw response in ApiResponse envelope
  return { value: response.data, isSuccess: true, isFailure: false, error: null }
}
```

### 4.3 Feature API Usage

```typescript
// Example: tasks API
export async function getTasks(params: TaskQueryParams): Promise<ApiResponse<TaskList>> {
  return request<TaskList>({
    method: 'GET',
    url: '/tasks',
    params,
  })
}

export async function createTask(data: CreateTaskDto): Promise<ApiResponse<Task>> {
  return request<Task>({
    method: 'POST',
    url: '/tasks',
    data,
  })
}
```

---

## 5. REST API Pattern

### 5.1 API File Structure (per module)

```typescript
// modules/<feature>/api/<feature>.api.ts

// --- Read Operations ---
export const getFeatureItems = (params) => request({ method: 'GET', url: '/feature', params })
export const getFeatureItem = (id) => request({ method: 'GET', url: `/feature/${id}` })

// --- Write Operations ---
export const createFeatureItem = (data) => request({ method: 'POST', url: '/feature', data })
export const updateFeatureItem = (id, data) =>
  request({ method: 'PUT', url: `/feature/${id}`, data })
export const deleteFeatureItem = (id) => request({ method: 'DELETE', url: `/feature/${id}` })
```

### 5.2 Naming Convention

All API functions use verb + resource naming:

| Pattern            | Examples                                                  |
| ------------------ | --------------------------------------------------------- |
| `get<Resource>`    | `getTasks`, `getOrganizationMembers`, `getCalendarEvents` |
| `create<Resource>` | `createTask`, `createTeam`, `createMeeting`               |
| `update<Resource>` | `updateTask`, `updateProfile`                             |
| `delete<Resource>` | `deleteTask`, `deleteFile`                                |
| `<verb><Resource>` | `inviteMember`, `acceptInvitation`, `transferOwnership`   |

### 5.3 File Upload

```typescript
// files-storage API
export async function uploadFile(
  file: File,
  metadata: FileMetadata
): Promise<ApiResponse<FileEntity>> {
  const formData = new FormData()
  formData.append('file', file)
  formData.append('metadata', JSON.stringify(metadata))

  return request<FileEntity>({
    method: 'POST',
    url: '/files/upload',
    data: formData,
    headers: { 'Content-Type': 'multipart/form-data' },
    // Max: 50MB (APP_CONFIG.MAX_FILE_SIZE)
  })
}
```

---

## 6. GraphQL (Apollo Client)

**Source:** [`src/core/api/graphql.config.ts`]  
**Provider:** `ApolloProvider` in `main.tsx`

### 6.1 Apollo Client Setup

```typescript
import { ApolloClient, InMemoryCache, createHttpLink } from '@apollo/client'
import { setContext } from '@apollo/client/link/context'

const httpLink = createHttpLink({
  uri: `${BASE_URL}/graphql`,
})

// Auth link adds Bearer token from tokenStore
const authLink = setContext((_, { headers }) => ({
  headers: {
    ...headers,
    Authorization: `Bearer ${tokenStore.getAccessToken()}`,
  },
}))

const apolloClient = new ApolloClient({
  link: authLink.concat(httpLink),
  cache: new InMemoryCache(),
  defaultOptions: {
    watchQuery: { fetchPolicy: 'cache-and-network' },
  },
})
```

### 6.2 Current GraphQL Usage

```typescript
// modules/tasks/hooks/useTasksGraphQL.ts
// Only known GraphQL consumer

import { useQuery, gql } from '@apollo/client'

const TASKS_QUERY = gql`
  query GetTasks($filter: TaskFilterInput) {
    tasks(filter: $filter) {
      id
      title
      status
      priority
      assignee {
        id
        name
        avatar
      }
      # ... additional fields
    }
  }
`

export function useTasksGraphQL(filter: TaskFilterInput) {
  return useQuery(TASKS_QUERY, { variables: { filter } })
}
```

⚠️ **Note:** Apollo Client is provisioned for broader GraphQL use but only `useTasksGraphQL` is confirmed as a consumer. The `apollo-vendor` chunk (~35KB+) loads for all users regardless.

---

## 7. SignalR Real-time

### 7.1 SignalR Connection Factory

**Source:** [`src/core/api/signalr.config.ts`]

```typescript
import * as signalR from '@microsoft/signalr'

export function createHubConnection(hubPath: string): signalR.HubConnection {
  return new signalR.HubConnectionBuilder()
    .withUrl(`${BASE_URL}${hubPath}`, {
      accessTokenFactory: () => tokenStore.getAccessToken() ?? '',
    })
    .withAutomaticReconnect()
    .build()
}
```

Both hubs use `withAutomaticReconnect()` for resilient connections.

### 7.2 Chat Hub [`src/modules/chat/signalr/chat.hub.ts`]

Class-based singleton (not React-lifecycle-aware):

```typescript
class ChatHub {
  private connection: signalR.HubConnection
  private joinedRooms: Set<string> = new Set()

  constructor() {
    this.connection = createHubConnection(APP_CONFIG.CHAT_HUB)
    this.setupReconnectHandlers() // Auto-rejoin rooms on reconnect
  }

  async start() {
    await this.connection.start()
  }
  async stop() {
    await this.connection.stop()
  }

  // Outbound methods
  async joinRoom(roomId: string) {
    await this.connection.invoke('JoinRoom', roomId)
  }
  async leaveRoom(roomId: string) {
    await this.connection.invoke('LeaveRoom', roomId)
  }
  async sendMessage(roomId: string, content: string) {
    await this.connection.invoke('SendMessage', roomId, content)
  }
  async notifyTyping(roomId: string) {
    await this.connection.invoke('NotifyTyping', roomId)
  }
  async stopTyping(roomId: string) {
    await this.connection.invoke('StopTyping', roomId)
  }

  // Inbound event handlers (dual event name support for backward compat)
  onMessage(handler: (msg: Message) => void) {
    this.connection.on('ReceiveMessage', handler)
    this.connection.on('NewMessage', handler) // backward compat alias
  }
}

export const chatHub = new ChatHub() // Singleton instance
```

### 7.3 Notification Hub [`src/modules/notifications/signalr/notification.hub.ts`]

```typescript
class NotificationHub {
  private connection: signalR.HubConnection

  constructor() {
    this.connection = createHubConnection(APP_CONFIG.NOTIFICATION_HUB)
  }

  async joinUserGroup(userId: string) {
    await this.connection.invoke('JoinUserGroup', userId)
  }

  onNotificationReceived(handler: (notification: Notification) => void) {
    this.connection.on('NotificationReceived', handler)
    this.connection.on('ReceiveNotification', handler) // backward compat
  }

  onNotificationRead(handler: () => void) {
    this.connection.on('NotificationRead', handler)
  }
}

export const notificationHub = new NotificationHub() // Singleton instance
```

### 7.4 Hub Usage in React Hooks

Hubs are consumed by feature hooks, not directly by components:

```typescript
// useChatHub.ts
export function useChatHub(roomId: string) {
  const [state, dispatch] = useReducer(chatReducer, initialState)

  useEffect(() => {
    chatHub.start().then(() => chatHub.joinRoom(roomId))

    chatHub.onMessage((msg) => {
      dispatch({ type: 'ADD_MESSAGE', payload: normalize(msg) })
    })

    chatHub.onTyping((userId) => {
      dispatch({ type: 'SET_TYPING', payload: { userId, roomId } })
      // 4-second auto-clear if StopTyping never arrives
      setTimeout(() => dispatch({ type: 'CLEAR_TYPING', payload: { userId } }), 4000)
    })

    return () => {
      chatHub.leaveRoom(roomId)
    }
  }, [roomId]) // State resets on roomId change

  return state
}
```

### 7.5 Backward Compatible Event Handling

Both hubs handle dual event names for backward compatibility with older server versions:

| Canonical Event        | Compat Alias          |
| ---------------------- | --------------------- |
| `ReceiveMessage`       | `NewMessage`          |
| `MemberJoined`         | `MemberAdded`         |
| `MemberLeft`           | `MemberRemoved`       |
| `MessagePinned`        | `Unpinned`            |
| `NotificationReceived` | `ReceiveNotification` |

---

## 8. system.api.ts

**Source:** [`src/core/api/system.api.ts`]

Provides system health endpoints consumed by `SystemHealthPage` in the admin module:

```typescript
export const getSystemHealth = () =>
  request<SystemHealthReport>({
    method: 'GET',
    url: '/system/health', // or similar system endpoint
  })
```

---

## 9. Error Handling in API Layer

### 9.1 ApiError Type

```typescript
interface ApiError {
  code: string
  message: string
  details?: ValidationError[]
  title?: string // Used for org-access-denied detection
}
```

### 9.2 Error Flow

```plaintext
Request error → Axios interceptor evaluates:
  ├── ERR_NETWORK + GET → retry (exponential backoff, max 3)
  ├── 401 → refresh token → retry original request
  ├── 401 (refresh fails) → dispatch 'auth:session-expired'
  ├── 403 + org-denied → dispatch 'auth:org-access-denied'
  └── other → pass to caller as rejected promise

Caller (useApiQuery) evaluates:
  ├── isFailure → throw ApiError
  └── React Query catches → sets isError=true, error=ApiError

Component evaluates:
  ├── isError → render error UI
  └── onError → show toast notification
```

### 9.3 Form Validation Error Mapping

**Source:** [`src/core/hooks/useApiFormErrors.ts`]

When the backend returns validation errors, they are mapped to react-hook-form fields:

```typescript
const { mapErrors } = useApiFormErrors()

// After mutation:
onError: (error: ApiError) => {
  if (error.details) {
    mapErrors(error.details, setError) // setError from react-hook-form
  }
}
```

---

## 10. Dev Proxy Configuration

**Source:** [`vite.config.ts`]

```typescript
server: {
  proxy: {
    '/api': {
      target: 'http://localhost:5000',  // backend
      changeOrigin: true,
    },
    '/hubs': {
      target: 'http://localhost:5000',
      ws: true,                          // WebSocket support for SignalR
      changeOrigin: true,
    }
  }
}
```

In development, all `/api` and `/hubs` requests are proxied to the local backend, enabling the Vite dev server to serve the frontend while the backend runs separately.
