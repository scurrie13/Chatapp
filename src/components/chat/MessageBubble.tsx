import { Box, Paper, Typography } from '@mui/material';
import UserAvatar from '../common/UserAvatar';
import type { Message } from '../../types';

interface MessageBubbleProps {
  message: Message;
  isOwn: boolean;
}

export default function MessageBubble({ message, isOwn }: MessageBubbleProps) {
  return (
    <Box
      sx={{
        display: 'flex',
        justifyContent: isOwn ? 'flex-end' : 'flex-start',
        mb: 1,
        px: 2,
        gap: 1,
      }}
    >
      {!isOwn && (
        <UserAvatar
          name={message.senderName}
          avatarUrl={message.senderAvatar}
          size={32}
        />
      )}
      <Box sx={{ maxWidth: '60%' }}>
        {!isOwn && (
          <Typography variant="caption" color="text.secondary" sx={{ ml: 1 }}>
            {message.senderName}
          </Typography>
        )}
        <Paper
          elevation={0}
          sx={{
            px: 2,
            py: 1,
            bgcolor: isOwn ? 'primary.main' : 'background.paper',
            color: isOwn ? 'primary.contrastText' : 'text.primary',
            borderRadius: 3,
          }}
        >
          <Typography variant="body1">{message.text}</Typography>
        </Paper>
      </Box>
    </Box>
  );
}
