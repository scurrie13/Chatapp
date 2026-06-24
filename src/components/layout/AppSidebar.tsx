import {
  Box,
  Drawer,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Toolbar,
  Typography,
  Divider,
  Avatar,
  Tooltip,
} from '@mui/material';
import {
  Dashboard,
  Schedule,
  Build,
  Inventory2,
  Warning,
  LinkOff,
  Logout,
} from '@mui/icons-material';
import { useLocation, useNavigate } from 'react-router-dom';
import { signOut } from 'firebase/auth';
import { auth } from '../../firebase/config';
import { useAuth } from '../../hooks/useAuth';

const DRAWER_WIDTH = 220;

const navItems = [
  { label: 'Dashboard', path: '/', icon: <Dashboard /> },
  { label: 'Upcoming Orders', path: '/upcoming', icon: <Schedule /> },
  { label: 'Production', path: '/production', icon: <Build /> },
  { label: 'Inventory', path: '/inventory', icon: <Inventory2 /> },
  { label: 'Quarantine', path: '/quarantine', icon: <Warning /> },
  { label: 'Orphan Film', path: '/orphan', icon: <LinkOff /> },
];

export default function AppSidebar() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useAuth();

  async function handleLogout() {
    await signOut(auth);
    navigate('/login');
  }

  return (
    <Drawer
      variant="permanent"
      sx={{
        width: DRAWER_WIDTH,
        flexShrink: 0,
        '& .MuiDrawer-paper': {
          width: DRAWER_WIDTH,
          boxSizing: 'border-box',
          borderRight: '1px solid rgba(255,255,255,0.08)',
        },
      }}
    >
      <Toolbar sx={{ px: 2, py: 1.5 }}>
        <Box>
          <Typography variant="subtitle2" fontWeight={700} color="primary.main" lineHeight={1}>
            FILM INVENTORY
          </Typography>
          <Typography variant="caption" color="text.secondary">
            Warehouse Management
          </Typography>
        </Box>
      </Toolbar>
      <Divider />
      <List sx={{ flex: 1, pt: 1 }}>
        {navItems.map((item) => {
          const active = location.pathname === item.path;
          return (
            <ListItemButton
              key={item.path}
              onClick={() => navigate(item.path)}
              selected={active}
              sx={{
                mx: 1,
                mb: 0.5,
                borderRadius: 1,
                '&.Mui-selected': {
                  bgcolor: 'primary.main',
                  '&:hover': { bgcolor: 'primary.dark' },
                },
              }}
            >
              <ListItemIcon sx={{ minWidth: 36, color: active ? 'white' : 'text.secondary' }}>
                {item.icon}
              </ListItemIcon>
              <ListItemText
                primary={item.label}
                primaryTypographyProps={{ fontSize: 13, fontWeight: active ? 600 : 400 }}
              />
            </ListItemButton>
          );
        })}
      </List>
      <Divider />
      <Box sx={{ p: 1.5, display: 'flex', alignItems: 'center', gap: 1 }}>
        <Avatar sx={{ width: 32, height: 32, fontSize: 13, bgcolor: 'primary.dark' }}>
          {user?.email?.[0]?.toUpperCase() ?? '?'}
        </Avatar>
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Typography variant="caption" noWrap display="block" color="text.secondary">
            {user?.email}
          </Typography>
        </Box>
        <Tooltip title="Sign out">
          <ListItemIcon
            sx={{ minWidth: 0, cursor: 'pointer', color: 'text.secondary', '&:hover': { color: 'error.main' } }}
            onClick={handleLogout}
          >
            <Logout fontSize="small" />
          </ListItemIcon>
        </Tooltip>
      </Box>
    </Drawer>
  );
}
