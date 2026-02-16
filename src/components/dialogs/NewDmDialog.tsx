import {
  Dialog,
  DialogTitle,
  DialogContent,
} from '@mui/material';
import UserSearchField from './UserSearchField';
import { useAuth } from '../../hooks/useAuth';
import { createDm } from '../../firebase/firestore';
import type { User } from '../../types';

interface NewDmDialogProps {
  open: boolean;
  onClose: () => void;
  onCreated: (id: string) => void;
}

export default function NewDmDialog({ open, onClose, onCreated }: NewDmDialogProps) {
  const { user } = useAuth();

  const handleSelect = async (selected: User) => {
    if (!user) return;
    const id = await createDm(user.uid, selected.uid);
    onCreated(id);
  };

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="xs">
      <DialogTitle>New Direct Message</DialogTitle>
      <DialogContent>
        <UserSearchField
          excludeUids={user ? [user.uid] : []}
          onSelect={handleSelect}
        />
      </DialogContent>
    </Dialog>
  );
}
