import { useEffect, useState } from 'react';
import { Box } from '@mui/material';
import { doc, onSnapshot } from 'firebase/firestore';
import { db } from '../../firebase/config';
import { useAuth } from '../../hooks/useAuth';
import { useMessages } from '../../hooks/useMessages';
import ChatHeader from './ChatHeader';
import MessageList from './MessageList';
import MessageInput from './MessageInput';
import LoadingScreen from '../common/LoadingScreen';
import type { Conversation } from '../../types';

interface MessageAreaProps {
  conversationId: string;
}

export default function MessageArea({ conversationId }: MessageAreaProps) {
  const { user } = useAuth();
  const { messages, loading } = useMessages(conversationId);
  const [conversation, setConversation] = useState<Conversation>();

  useEffect(() => {
    const unsubscribe = onSnapshot(
      doc(db, 'conversations', conversationId),
      (snap) => {
        if (snap.exists()) {
          setConversation({ id: snap.id, ...snap.data() } as Conversation);
        }
      },
    );
    return unsubscribe;
  }, [conversationId]);

  if (loading) return <LoadingScreen />;

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <ChatHeader conversation={conversation} currentUid={user?.uid ?? ''} />
      <MessageList messages={messages} currentUid={user?.uid ?? ''} />
      <MessageInput conversationId={conversationId} />
    </Box>
  );
}
