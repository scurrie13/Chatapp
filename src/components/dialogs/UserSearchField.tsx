import { useState } from 'react';
import {
  Box,
  IconButton,
  List,
  ListItemButton,
  ListItemAvatar,
  ListItemText,
  TextField,
  Typography,
} from '@mui/material';
import { Search as SearchIcon } from '@mui/icons-material';
import UserAvatar from '../common/UserAvatar';
import { useUsers } from '../../hooks/useUsers';
import type { User } from '../../types';

interface UserSearchFieldProps {
  excludeUids?: string[];
  onSelect: (user: User) => void;
}

export default function UserSearchField({ excludeUids = [], onSelect }: UserSearchFieldProps) {
  const [email, setEmail] = useState('');
  const { results, searching, searchByEmail } = useUsers();

  const filtered = results.filter((u) => !excludeUids.includes(u.uid));

  return (
    <Box>
      <Box sx={{ display: 'flex', gap: 1 }}>
        <TextField
          label="Search by email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          size="small"
          fullWidth
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              searchByEmail(email);
            }
          }}
        />
        <IconButton onClick={() => searchByEmail(email)} disabled={searching}>
          <SearchIcon />
        </IconButton>
      </Box>

      {filtered.length > 0 && (
        <List dense>
          {filtered.map((user) => (
            <ListItemButton key={user.uid} onClick={() => onSelect(user)}>
              <ListItemAvatar>
                <UserAvatar name={user.displayName} size={32} />
              </ListItemAvatar>
              <ListItemText primary={user.displayName} secondary={user.email} />
            </ListItemButton>
          ))}
        </List>
      )}

      {results.length > 0 && filtered.length === 0 && (
        <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
          No new users found
        </Typography>
      )}
    </Box>
  );
}
