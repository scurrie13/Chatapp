import { Avatar } from '@mui/material';

interface UserAvatarProps {
  name: string;
  avatarUrl?: string;
  size?: number;
}

export default function UserAvatar({ name, avatarUrl, size = 40 }: UserAvatarProps) {
  return (
    <Avatar
      src={avatarUrl || undefined}
      sx={{ width: size, height: size, bgcolor: 'primary.main', fontSize: size * 0.45 }}
    >
      {name?.charAt(0).toUpperCase()}
    </Avatar>
  );
}
