import { Box, Card, CardContent, Typography, Grid, CircularProgress } from '@mui/material';
import { Schedule, Build, Inventory2, Warning, LinkOff } from '@mui/icons-material';
import { useOrders } from '../hooks/useOrders';
import { useRolls } from '../hooks/useRolls';
import { useNavigate } from 'react-router-dom';

interface StatCardProps {
  label: string;
  value: number;
  icon: React.ReactNode;
  color: string;
  path: string;
}

function StatCard({ label, value, icon, color, path }: StatCardProps) {
  const navigate = useNavigate();
  return (
    <Card
      onClick={() => navigate(path)}
      sx={{ cursor: 'pointer', '&:hover': { borderColor: color, border: '1px solid' }, transition: 'border 0.2s' }}
    >
      <CardContent>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <Box sx={{ color, display: 'flex' }}>{icon}</Box>
          <Box>
            <Typography variant="h4" fontWeight={700}>{value}</Typography>
            <Typography variant="body2" color="text.secondary">{label}</Typography>
          </Box>
        </Box>
      </CardContent>
    </Card>
  );
}

export default function DashboardPage() {
  const { orders: upcoming, loading: l1 } = useOrders('upcoming');
  const { orders: production, loading: l2 } = useOrders('in_production');
  const { rolls: inventory, loading: l3 } = useRolls('inventory');
  const { rolls: quarantine, loading: l4 } = useRolls('quarantine');
  const { rolls: orphan, loading: l5 } = useRolls('orphan');

  const loading = l1 || l2 || l3 || l4 || l5;

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', mt: 8 }}>
        <CircularProgress />
      </Box>
    );
  }

  const totalInventoryFt = inventory.reduce((s, r) => s + r.footage, 0);
  const totalInventoryLbs = inventory.reduce((s, r) => s + (r.weight ?? 0), 0);

  return (
    <Box>
      <Typography variant="h5" fontWeight={700} mb={3}>Dashboard</Typography>
      <Grid container spacing={2} mb={4}>
        <Grid size={{ xs: 12, sm: 6, md: 4, lg: 2.4 }}>
          <StatCard label="Upcoming Orders" value={upcoming.length} icon={<Schedule />} color="#1976d2" path="/upcoming" />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 4, lg: 2.4 }}>
          <StatCard label="In Production" value={production.length} icon={<Build />} color="#ff8f00" path="/production" />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 4, lg: 2.4 }}>
          <StatCard label="Inventory Rolls" value={inventory.length} icon={<Inventory2 />} color="#2e7d32" path="/inventory" />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 4, lg: 2.4 }}>
          <StatCard label="Quarantine" value={quarantine.length} icon={<Warning />} color="#f44336" path="/quarantine" />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 4, lg: 2.4 }}>
          <StatCard label="Orphan Film" value={orphan.length} icon={<LinkOff />} color="#9e9e9e" path="/orphan" />
        </Grid>
      </Grid>

      {inventory.length > 0 && (
        <Card sx={{ mb: 2 }}>
          <CardContent>
            <Typography variant="subtitle1" fontWeight={600} mb={1}>Inventory Summary</Typography>
            <Typography variant="body2" color="text.secondary">
              Total footage: <strong>{totalInventoryFt.toLocaleString()} ft</strong>
              {totalInventoryLbs > 0 && (
                <> &nbsp;·&nbsp; Total weight: <strong>{totalInventoryLbs.toLocaleString()} lbs</strong></>
              )}
            </Typography>
          </CardContent>
        </Card>
      )}

      {production.length > 0 && (
        <Card>
          <CardContent>
            <Typography variant="subtitle1" fontWeight={600} mb={1}>Active Production</Typography>
            {production.map((o) => (
              <Box key={o.id} sx={{ display: 'flex', gap: 2, py: 0.5, borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
                <Typography variant="body2" fontWeight={600} sx={{ minWidth: 80 }}>{o.jobNumber}</Typography>
                <Typography variant="body2" color="text.secondary">{o.customerName}</Typography>
                <Typography variant="body2" color="text.secondary">
                  {o.spec.width}" × {o.spec.gauge} mil {o.spec.material}
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ ml: 'auto' }}>
                  Due {o.dueDate}
                </Typography>
              </Box>
            ))}
          </CardContent>
        </Card>
      )}
    </Box>
  );
}
