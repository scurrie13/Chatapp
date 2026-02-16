import { useState } from 'react';
import {
  Box,
  Divider,
  IconButton,
  Menu,
  MenuItem,
  Typography,
  Toolbar,
} from '@mui/material';
import { Add as AddIcon, Logout as LogoutIcon } from '@mui/icons-material';
import ConversationList from './ConversationList';
import { useAuth } from '../../hooks/useAuth';
import { useConversations } from '../../hooks/useConversations';

interface SidebarProps {
  selectedId: string | undefined;
  onSelect: (id: string) => void;
  onNewDm: () => void;
  onNewGroup: () => void;
}

export default function Sidebar({ selectedId, onSelect, onNewDm, onNewGroup }: SidebarProps) {
  const { user, logOut } = useAuth();
  const { conversations } = useConversations(user?.uid);
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);

  return (
    <Box
      sx={{
        width: 320,
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        borderRight: 1,
        borderColor: 'divider',
        bgcolor: 'background.paper',
      }}
    >
      <Toolbar sx={{ justifyContent: 'space-between' }}>
        <Typography variant="h6" fontWeight={700} noWrap>
          Chats
        </Typography>
        <Box>
          <IconButton onClick={(e) => setAnchorEl(e.currentTarget)}>
            <AddIcon />
          </IconButton>
          <IconButton onClick={logOut}>
            <LogoutIcon />
          </IconButton>
        </Box>
      </Toolbar>

      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={() => setAnchorEl(null)}
      >
        <MenuItem
          onClick={() => {
            setAnchorEl(null);
            onNewDm();
          }}
        >
          New Direct Message
        </MenuItem>
        <MenuItem
          onClick={() => {
            setAnchorEl(null);
            onNewGroup();
          }}
        >
          New Group Chat
        </MenuItem>
      </Menu>

      <Divider />

      <Box sx={{ flexGrow: 1, overflow: 'auto' }}>
        <ConversationList
          conversations={conversations}
          selectedId={selectedId}
          currentUid={user?.uid ?? ''}
          onSelect={onSelect}
        />
      </Box>
    </Box>
  );
}
