import { Toolbar, Typography } from '@mui/material';
import type { Conversation } from '../../types';

interface ChatHeaderProps {
  conversation: Conversation | undefined;
  currentUid: string;
}

export default function ChatHeader({ conversation, currentUid }: ChatHeaderProps) {
  if (!conversation) return null;

  const displayName =
    conversation.type === 'group'
      ? conversation.name
      : conversation.participantIds.find((id) => id !== currentUid) ?? 'Chat';

  return (
    <Toolbar sx={{ borderBottom: 1, borderColor: 'divider' }}>
      <Typography variant="h6" fontWeight={600} noWrap>
        {displayName}
      </Typography>
    </Toolbar>
  );
}
