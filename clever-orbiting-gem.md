# Chat App — Implementation Plan

## Context
Building a real-time chat web app from an empty git repo. The app supports email/password auth, direct messages, and group chats, all powered by Firebase (Firestore + Auth).

## Tech Stack
- **React 19** + TypeScript via Vite (`react-swc-ts` template)
- **MUI v6** (Material UI) + Emotion
- **Firebase v11** — Firestore (real-time DB) + Auth (email/password)
- **React Router v7**

## Firebase Setup (Manual)
1. Create project at console.firebase.google.com
2. Register a web app, copy config to `.env.local`
3. Enable **Email/Password** auth
4. Create **Firestore** database in test mode
5. Deploy security rules later

## Firestore Data Model
- **`users/{uid}`** — `uid, email, displayName, avatarUrl, online, lastSeen, createdAt`
- **`conversations/{id}`** — `type ('dm'|'group'), name, participantIds[], createdBy, lastMessage{text,senderId,senderName,sentAt}, createdAt, updatedAt`
  - DM IDs are deterministic: sorted UIDs joined with `_`
  - Query via `where('participantIds', 'array-contains', uid)`
- **`conversations/{id}/messages/{msgId}`** — `text, senderId, senderName, senderAvatar, sentAt`

## Project Structure
```
src/
  types/index.ts              — User, Conversation, Message interfaces
  theme/theme.ts              — MUI theme
  firebase/config.ts          — Firebase init, exports auth & db
  firebase/auth.ts            — signUp, logIn, logOut helpers
  firebase/firestore.ts       — createDm, createGroup, sendMessage helpers
  contexts/AuthContext.tsx     — Auth state provider
  hooks/useAuth.ts            — Auth context + actions
  hooks/useConversations.ts   — Real-time conversation list subscription
  hooks/useMessages.ts        — Real-time message subscription
  hooks/useUsers.ts           — User search by email
  hooks/usePresence.ts        — Online/offline tracking
  components/
    common/ProtectedRoute.tsx, LoadingScreen.tsx, UserAvatar.tsx
    auth/AuthLayout.tsx, LoginPage.tsx, SignUpPage.tsx
    chat/ChatLayout.tsx, Sidebar.tsx, ConversationList.tsx,
         ConversationItem.tsx, MessageArea.tsx, MessageList.tsx,
         MessageBubble.tsx, MessageInput.tsx, ChatHeader.tsx
    dialogs/NewDmDialog.tsx, CreateGroupDialog.tsx, UserSearchField.tsx
  App.tsx                     — Router + providers
  main.tsx                    — Entry point
```

## Implementation Phases

### Phase 1 — Foundation (~12 files)
Scaffold Vite project, install deps, create types, theme, Firebase config, auth helpers, Firestore helpers, AuthContext, useAuth hook, ProtectedRoute, LoadingScreen, App.tsx routing, main.tsx.

### Phase 2 — Auth Pages (~3 files)
AuthLayout, LoginPage, SignUpPage. Sign up creates Firebase Auth user + Firestore `users` doc.

### Phase 3 — Chat Layout & Conversations (~6 files)
ChatLayout, Sidebar, ConversationList, ConversationItem, UserAvatar, useConversations hook.

### Phase 4 — Messaging (~5 files)
MessageArea, MessageList, MessageBubble, MessageInput, ChatHeader, useMessages hook. Full real-time messaging.

### Phase 5 — Dialogs (~3 files)
UserSearchField, NewDmDialog, CreateGroupDialog, useUsers hook. Users can create conversations.

### Phase 6 — Polish (~2 files)
usePresence hook, Firestore security rules, edge cases.

**Total: ~33 files** (including config files and Vite scaffolding modifications)

## Real-Time Flow
- **Send**: `addDoc` to messages subcollection + `updateDoc` conversation's `lastMessage`
- **Receive**: `onSnapshot` listeners on messages (per conversation) and conversation list
- **Sidebar**: Updates automatically when `lastMessage`/`updatedAt` changes

## Verification
1. `npm run dev` — app loads without errors
2. Sign up two users in separate browser tabs
3. Create a DM between them — verify real-time message delivery
4. Create a group chat — verify multi-user messaging
5. Verify sidebar updates with latest message previews
6. Verify auth: logout redirects to login, protected routes block unauthenticated access
