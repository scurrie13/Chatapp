import { useState } from 'react';
import { Box, Typography } from '@mui/material';
import Sidebar from './Sidebar';
import MessageArea from './MessageArea';
import NewDmDialog from '../dialogs/NewDmDialog';
import CreateGroupDialog from '../dialogs/CreateGroupDialog';
import { useAuth } from '../../hooks/useAuth';
import { usePresence } from '../../hooks/usePresence';

export default function ChatLayout() {
  const { user } = useAuth();
  usePresence(user?.uid);
  const [selectedConvoId, setSelectedConvoId] = useState<string>();
  const [dmDialogOpen, setDmDialogOpen] = useState(false);
  const [groupDialogOpen, setGroupDialogOpen] = useState(false);

  return (
    <Box sx={{ display: 'flex', height: '100vh' }}>
      <Sidebar
        selectedId={selectedConvoId}
        onSelect={setSelectedConvoId}
        onNewDm={() => setDmDialogOpen(true)}
        onNewGroup={() => setGroupDialogOpen(true)}
      />

      <Box sx={{ flexGrow: 1, display: 'flex', flexDirection: 'column' }}>
        {selectedConvoId ? (
          <MessageArea conversationId={selectedConvoId} />
        ) : (
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              height: '100%',
            }}
          >
            <Typography color="text.secondary">
              Select a conversation to start chatting
            </Typography>
          </Box>
        )}
      </Box>

      <NewDmDialog
        open={dmDialogOpen}
        onClose={() => setDmDialogOpen(false)}
        onCreated={(id) => {
          setSelectedConvoId(id);
          setDmDialogOpen(false);
        }}
      />
      <CreateGroupDialog
        open={groupDialogOpen}
        onClose={() => setGroupDialogOpen(false)}
        onCreated={(id) => {
          setSelectedConvoId(id);
          setGroupDialogOpen(false);
        }}
      />
    </Box>
  );
}
