# Chat Module (Frontend Business Logic)

## 1. Scope and Responsibility

Chat module implements room-based real-time communication:

- Room and member management
- Message send/edit/delete/reaction
- Read markers and message search

## 2. Route Mapping and Access

- `/chat`
(plus room context support through API and room selection state)

## 3. Real Code Map

- API: `src/modules/chat/api/chat.api.ts`
- SignalR: `src/modules/chat/signalr/chat.hub.ts`
- Pages: `ChatPage.tsx`
- Components: `ChatList`, `ChannelList`, `ChatWindow`, `MessageBubble`, `MessageInput`, `ChatMemberList`, `AddMemberModal`, `RoomMembersManager`
- Hooks: `useChatRooms`, `useChatMessages`, `useChatMutations`, `useChatHub`
- Types: `chat.types.ts`

## 4. API Surface Used by Frontend

From `chat.api.ts` (`chatApi` object):

- Rooms: `createRoom`, `getRooms`, `getRoom`, `updateRoom`, `transferCreator`, `leaveRoom`
- Members: `addMember`, `removeMember`, `getMembers`, `changeMemberRole`
- Messages: `sendMessage`, `getMessages`, `editMessage`, `deleteMessage`, `reactToMessage`, `searchMessages`
- Read state: `markRead`

## 5. Real-time Contract

- Chat hub path from API config: `/hubs/chat`
- Hook `useChatHub` binds connection lifecycle and event handlers
- Cache/store should reconcile incoming events with active room state

## 6. Business Rules in Frontend

- Register listeners once per room/session and cleanup on unmount
- Prevent duplicate message insertion when optimistic + realtime echo both occur
- Enforce role-based room member actions in UI

## 7. Query Key Conventions

From `src/modules/chat/hooks/*`:

```typescript
['chat', 'rooms']                  // All chat rooms
['chat', 'room', roomId]           // Specific room detail
['chat', 'messages', roomId]       // Messages in a room
['chat', 'members', roomId]        // Room members
```

**Reasoning**:

- All chat keys prefixed with 'chat'
- Hierarchical structure: rooms → room detail → messages/members
- Room ID included in sub-resource keys

## 8. Cache Invalidation Strategy

From `src/modules/chat/hooks/useChatMutations.ts`:

**Mutation → Invalidation Matrix**:

- `createRoom()` → invalidate `['chat', 'rooms']`
- `sendMessage(roomId)` → invalidate `['chat', 'messages', roomId]`, `['chat', 'rooms']` (last message shown in room card)
- `editMessage()` → invalidate `['chat', 'messages']`
- `deleteMessage()` → invalidate `['chat', 'messages']`
- `reactToMessage()` → invalidate `['chat', 'messages']`
- `addMember(roomId)` → invalidate `['chat', 'rooms']`
- `removeMember()` → invalidate `['chat', 'rooms']`
- `leaveRoom()` → invalidate `['chat', 'rooms']`
- `updateRoom()` → invalidate `['chat', 'rooms']`

**Real-time Updates**:

- SignalR hub events trigger selective cache updates without full invalidation
- `useNotificationHub` listens for new messages and updates `['notifications']`

**Reasoning**:

- Room operations invalidate room list (shows member count, last message)
- Message operations invalidate message list for that room
- Real-time events update cache directly (optimistic + server reconciliation)

## 9. Error Handling

Uses standard `src/core/utils/error.utils.ts`:

**Common Error Scenarios**:

- **404 Not Found**: Room doesn't exist → Show "Chat room not found"
- **403 Forbidden**: Not a member or banned → Show "You don't have access to this room"
- **400 Validation Error**: Invalid message content → Show "Message cannot be empty"
- **429 Too Many Requests**: Rate limiting → Show "Slow down, you're sending messages too quickly"
- **Network Error**: Connection lost → Show "Connection lost, reconnecting..."

**Error Display**:

- Message send: Inline error below input field + failed message indicator
- Room operations: Toast notifications
- Connection status: Banner at top of chat window

**Error Recovery**:

- Failed messages shown with retry button
- Automatic reconnection on network recovery
- Optimistic messages rollback on server error

## 10. i18n Namespace

- `public/locales/en/chat.json`
- `public/locales/vi/chat.json`
