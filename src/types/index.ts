import { Timestamp } from 'firebase/firestore';

export interface User {
  uid: string;
  email: string;
  displayName: string;
  avatarUrl: string;
  online: boolean;
  lastSeen: Timestamp;
  createdAt: Timestamp;
}

export interface LastMessage {
  text: string;
  senderId: string;
  senderName: string;
  sentAt: Timestamp;
}

export interface Conversation {
  id: string;
  type: 'dm' | 'group';
  name: string;
  participantIds: string[];
  createdBy: string;
  lastMessage: LastMessage | null;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

export interface Message {
  id: string;
  text: string;
  senderId: string;
  senderName: string;
  senderAvatar: string;
  sentAt: Timestamp;
}
