export enum ChatRoomType {
  Direct = 0,
  Group = 1,
  Channel = 2,
}

export enum RoomMemberRole {
  Creator = 0,
  Admin = 1,
  Member = 2,
}

export enum Reaction {
  ThumbsUp = 0,
  Heart = 1,
  Laugh = 2,
  Wow = 3,
  Sad = 4,
  Angry = 5,
}

export interface RoomMember {
  id: string;
  roomId: string;
  userId: string;
  userName?: string;
  userAvatar?: string;
  role: RoomMemberRole;
  joinedAt: string;
  lastReadMessageId?: string;
}

export interface MessageReaction {
  id: string;
  messageId: string;
  userId: string;
  userName?: string;
  reaction: Reaction;
  createdAt: string;
}

export interface Message {
  id: string;
  roomId: string;
  senderId: string;
  senderName?: string;
  senderAvatar?: string;
  content: string;
  sentAt: string;
  isEdited: boolean;
  editedAt?: string;
  isDeleted: boolean;
  deletedAt?: string;
  parentMessageId?: string;
  replyCount?: number;
  isPinned?: boolean;
  pinnedAt?: string;
  reactions: MessageReaction[];
}

export interface ChatRoom {
  id: string;
  name?: string;
  type: ChatRoomType;
  creatorId: string;
  createdAt: string;
  members: RoomMember[];
  lastMessage?: Message;
  unreadCount?: number;
  mutedUntil?: string;
}

export interface CreateRoomRequest {
  name?: string;
  type: ChatRoomType;
  memberIds: string[];
}

export interface SendMessageRequest {
  content: string;
  parentMessageId?: string;
  /** File URLs (not IDs) as expected by the BE SendMessageRequest.AttachmentUrls field. */
  attachmentUrls?: string[];
}

export interface MuteRoomRequest {
  mutedUntil: string | null;
}

export interface EditMessageRequest {
  content: string;
}

export interface ReactToMessageRequest {
  reaction: Reaction;
}

export interface AddMemberRequest {
  userId: string;
}

export interface GetMessagesParams {
  beforeMessageId?: string;
  pageSize?: number;
}

export interface SearchMessagesParams {
  query: string;
  page?: number;
  pageSize?: number;
}
