import {
  Box,
  Typography,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  IconButton,
  Tooltip,
  Paper,
  CircularProgress,
  Button,
  Chip,
  Collapse,
  Stack,
} from '@mui/material';
import { Add, CheckCircle, ExpandMore, ExpandLess, Edit } from '@mui/icons-material';
import { useState } from 'react';
import { useOrders } from '../hooks/useOrders';
import { useRolls } from '../hooks/useRolls';
import { updateOrderStatus, createRoll, deleteOrder } from '../firebase/firestore';
import { useAuth } from '../hooks/useAuth';
import RollForm from '../components/rolls/RollForm';
import type { Order, Roll } from '../types';

function ProductionOrderRow({ order }: { order: Order }) {
  const { user } = useAuth();
  const { rolls } = useRolls();
  const orderRolls = rolls.filter((r) => r.orderId === order.id);
  const [expanded, setExpanded] = useState(false);
  const [rollFormOpen, setRollFormOpen] = useState(false);

  async function handleAddRoll(data: Omit<Roll, 'id' | 'createdAt' | 'updatedAt' | 'createdBy'>) {
    await createRoll({ ...data, createdBy: user?.uid ?? '', orderId: order.id });
  }

  async function handleComplete() {
    if (!confirm(`Mark job ${order.jobNumber} as complete?`)) return;
    await updateOrderStatus(order.id, 'completed');
  }

  async function handleDelete() {
    if (!confirm('Delete this production order?')) return;
    await deleteOrder(order.id);
  }

  const totalFt = orderRolls.reduce((s, r) => s + r.footage, 0);

  return (
    <>
      <TableRow hover>
        <TableCell>
          <IconButton size="small" onClick={() => setExpanded((v) => !v)}>
            {expanded ? <ExpandLess /> : <ExpandMore />}
          </IconButton>
        </TableCell>
        <TableCell>
          <Typography variant="body2" fontWeight={700}>{order.jobNumber}</Typography>
        </TableCell>
        <TableCell>{order.customerName}</TableCell>
        <TableCell>
          {order.spec.width}" × {order.spec.gauge} mil {order.spec.material}
        </TableCell>
        <TableCell align="right">{order.targetFootage.toLocaleString()}</TableCell>
        <TableCell align="right">
          <Chip
            label={`${totalFt.toLocaleString()} ft`}
            size="small"
            color={totalFt >= order.targetFootage ? 'success' : 'default'}
          />
        </TableCell>
        <TableCell>{order.dueDate}</TableCell>
        <TableCell align="right">
          <Stack direction="row" justifyContent="flex-end">
            <Tooltip title="Add roll">
              <IconButton size="small" color="primary" onClick={() => setRollFormOpen(true)}>
                <Add fontSize="small" />
              </IconButton>
            </Tooltip>
            <Tooltip title="Mark complete">
              <IconButton size="small" color="success" onClick={handleComplete}>
                <CheckCircle fontSize="small" />
              </IconButton>
            </Tooltip>
            <Tooltip title="Delete order">
              <IconButton size="small" color="error" onClick={handleDelete}>
                <Edit fontSize="small" />
              </IconButton>
            </Tooltip>
          </Stack>
        </TableCell>
      </TableRow>
      <TableRow>
        <TableCell colSpan={8} sx={{ py: 0 }}>
          <Collapse in={expanded} unmountOnExit>
            <Box sx={{ p: 2, bgcolor: 'background.default' }}>
              <Typography variant="caption" color="text.secondary" fontWeight={600} mb={1} display="block">
                ROLLS ({orderRolls.length})
              </Typography>
              {orderRolls.length === 0 ? (
                <Typography variant="body2" color="text.secondary">No rolls logged yet.</Typography>
              ) : (
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell>Footage</TableCell>
                      <TableCell>Weight</TableCell>
                      <TableCell>Status</TableCell>
                      <TableCell>Notes</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {orderRolls.map((r) => (
                      <TableRow key={r.id}>
                        <TableCell>{r.footage.toLocaleString()} ft</TableCell>
                        <TableCell>{r.weight ? `${r.weight} lbs` : '—'}</TableCell>
                        <TableCell>
                          <Chip
                            label={r.status}
                            size="small"
                            color={r.status === 'inventory' ? 'success' : r.status === 'quarantine' ? 'error' : 'default'}
                          />
                        </TableCell>
                        <TableCell>
                          <Typography variant="caption">{r.quarantineReason ?? r.orphanNote ?? r.notes ?? '—'}</Typography>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
              <Button
                size="small"
                startIcon={<Add />}
                sx={{ mt: 1 }}
                onClick={() => setRollFormOpen(true)}
              >
                Add Roll
              </Button>
            </Box>
          </Collapse>
        </TableCell>
      </TableRow>

      <RollForm
        open={rollFormOpen}
        onClose={() => setRollFormOpen(false)}
        onSubmit={handleAddRoll}
        prefillOrder={order}
        defaultStatus="inventory"
      />
    </>
  );
}

export default function ProductionPage() {
  const { orders, loading } = useOrders('in_production');

  return (
    <Box>
      <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
        <Typography variant="h5" fontWeight={700} flex={1}>Production Orders</Typography>
      </Box>

      {loading ? (
        <CircularProgress />
      ) : orders.length === 0 ? (
        <Typography color="text.secondary">No orders currently in production.</Typography>
      ) : (
        <Paper>
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell width={40} />
                <TableCell>Job #</TableCell>
                <TableCell>Customer</TableCell>
                <TableCell>Spec</TableCell>
                <TableCell align="right">Target (ft)</TableCell>
                <TableCell align="right">Produced (ft)</TableCell>
                <TableCell>Due Date</TableCell>
                <TableCell align="right">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {orders.map((order) => (
                <ProductionOrderRow key={order.id} order={order} />
              ))}
            </TableBody>
          </Table>
        </Paper>
      )}
    </Box>
  );
}
