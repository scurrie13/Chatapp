import { useState } from 'react';
import {
  Button,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Stack,
  TextField,
} from '@mui/material';
import UserSearchField from './UserSearchField';
import { useAuth } from '../../hooks/useAuth';
import { createGroup } from '../../firebase/firestore';
import type { User } from '../../types';

interface CreateGroupDialogProps {
  open: boolean;
  onClose: () => void;
  onCreated: (id: string) => void;
}

export default function CreateGroupDialog({ open, onClose, onCreated }: CreateGroupDialogProps) {
  const { user } = useAuth();
  const [name, setName] = useState('');
  const [members, setMembers] = useState<User[]>([]);

  const handleCreate = async () => {
    if (!user || !name.trim()) return;
    const participantIds = [user.uid, ...members.map((m) => m.uid)];
    const id = await createGroup(name.trim(), participantIds, user.uid);
    setName('');
    setMembers([]);
    onCreated(id);
  };

  const handleClose = () => {
    setName('');
    setMembers([]);
    onClose();
  };

  return (
    <Dialog open={open} onClose={handleClose} fullWidth maxWidth="xs">
      <DialogTitle>Create Group Chat</DialogTitle>
      <DialogContent>
        <Stack spacing={2} sx={{ mt: 1 }}>
          <TextField
            label="Group Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            fullWidth
            size="small"
          />
          <UserSearchField
            excludeUids={user ? [user.uid, ...members.map((m) => m.uid)] : []}
            onSelect={(u) => setMembers((prev) => [...prev, u])}
          />
          {members.length > 0 && (
            <Stack direction="row" flexWrap="wrap" gap={0.5}>
              {members.map((m) => (
                <Chip
                  key={m.uid}
                  label={m.displayName}
                  onDelete={() => setMembers((prev) => prev.filter((p) => p.uid !== m.uid))}
                  size="small"
                />
              ))}
            </Stack>
          )}
        </Stack>
      </DialogContent>
      <DialogActions>
        <Button onClick={handleClose}>Cancel</Button>
        <Button
          variant="contained"
          onClick={handleCreate}
          disabled={!name.trim() || members.length === 0}
        >
          Create
        </Button>
      </DialogActions>
    </Dialog>
  );
}
