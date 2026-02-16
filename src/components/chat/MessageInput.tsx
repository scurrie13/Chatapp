import { useState, type FormEvent } from 'react';
import { Box, IconButton, TextField } from '@mui/material';
import { Send as SendIcon } from '@mui/icons-material';
import { sendMessage } from '../../firebase/firestore';
import { useAuth } from '../../hooks/useAuth';

interface MessageInputProps {
  conversationId: string;
}

export default function MessageInput({ conversationId }: MessageInputProps) {
  const { user } = useAuth();
  const [text, setText] = useState('');

  const handleSend = async (e: FormEvent) => {
    e.preventDefault();
    const trimmed = text.trim();
    if (!trimmed || !user) return;

    setText('');
    await sendMessage(
      conversationId,
      trimmed,
      user.uid,
      user.displayName ?? 'Unknown',
      user.photoURL ?? '',
    );
  };

  return (
    <Box
      component="form"
      onSubmit={handleSend}
      sx={{
        display: 'flex',
        alignItems: 'center',
        gap: 1,
        p: 2,
        borderTop: 1,
        borderColor: 'divider',
      }}
    >
      <TextField
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Type a message..."
        fullWidth
        size="small"
        autoComplete="off"
      />
      <IconButton type="submit" color="primary" disabled={!text.trim()}>
        <SendIcon />
      </IconButton>
    </Box>
  );
}
