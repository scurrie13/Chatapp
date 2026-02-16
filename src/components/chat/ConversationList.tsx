import { List, Typography, Box } from '@mui/material';
import ConversationItem from './ConversationItem';
import type { Conversation } from '../../types';

interface ConversationListProps {
  conversations: Conversation[];
  selectedId: string | undefined;
  currentUid: string;
  onSelect: (id: string) => void;
}

export default function ConversationList({
  conversations,
  selectedId,
  currentUid,
  onSelect,
}: ConversationListProps) {
  if (conversations.length === 0) {
    return (
      <Box sx={{ p: 3, textAlign: 'center' }}>
        <Typography color="text.secondary" variant="body2">
          No conversations yet. Start a new chat!
        </Typography>
      </Box>
    );
  }

  return (
    <List sx={{ px: 1 }}>
      {conversations.map((convo) => (
        <ConversationItem
          key={convo.id}
          conversation={convo}
          selected={convo.id === selectedId}
          currentUid={currentUid}
          onClick={() => onSelect(convo.id)}
        />
      ))}
    </List>
  );
}
