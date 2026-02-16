import { ListItemButton, ListItemAvatar, ListItemText, Typography } from '@mui/material';
import { Group as GroupIcon } from '@mui/icons-material';
import UserAvatar from '../common/UserAvatar';
import type { Conversation } from '../../types';

interface ConversationItemProps {
  conversation: Conversation;
  selected: boolean;
  currentUid: string;
  onClick: () => void;
}

export default function ConversationItem({
  conversation,
  selected,
  currentUid,
  onClick,
}: ConversationItemProps) {
  const { type, name, lastMessage, participantIds } = conversation;

  const displayName =
    type === 'group'
      ? name
      : participantIds.find((id) => id !== currentUid) ?? 'Unknown';

  const preview = lastMessage
    ? `${lastMessage.senderName}: ${lastMessage.text}`
    : 'No messages yet';

  return (
    <ListItemButton selected={selected} onClick={onClick} sx={{ borderRadius: 2, mb: 0.5 }}>
      <ListItemAvatar>
        {type === 'group' ? (
          <UserAvatar name={name || 'G'} />
        ) : (
          <UserAvatar name={displayName} />
        )}
      </ListItemAvatar>
      <ListItemText
        primary={
          <Typography noWrap fontWeight={selected ? 700 : 500}>
            {type === 'group' && <GroupIcon sx={{ fontSize: 14, mr: 0.5, verticalAlign: 'middle' }} />}
            {displayName}
          </Typography>
        }
        secondary={
          <Typography variant="body2" color="text.secondary" noWrap>
            {preview}
          </Typography>
        }
      />
    </ListItemButton>
  );
}
