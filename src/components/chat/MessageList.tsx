import { useEffect, useRef } from 'react';
import { Box } from '@mui/material';
import MessageBubble from './MessageBubble';
import type { Message } from '../../types';

interface MessageListProps {
  messages: Message[];
  currentUid: string;
}

export default function MessageList({ messages, currentUid }: MessageListProps) {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  return (
    <Box sx={{ flexGrow: 1, overflow: 'auto', py: 2 }}>
      {messages.map((msg) => (
        <MessageBubble
          key={msg.id}
          message={msg}
          isOwn={msg.senderId === currentUid}
        />
      ))}
      <div ref={bottomRef} />
    </Box>
  );
}
