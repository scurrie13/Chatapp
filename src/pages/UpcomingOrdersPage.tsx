import {
  Box,
  Typography,
  Button,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  Chip,
  IconButton,
  Tooltip,
  Paper,
  CircularProgress,
} from '@mui/material';
import { Add, Edit, Delete, PlayArrow } from '@mui/icons-material';
import { useState } from 'react';
import { useOrders } from '../hooks/useOrders';
import { createOrder, updateOrder, deleteOrder, updateOrderStatus } from '../firebase/firestore';
import { useAuth } from '../hooks/useAuth';
import OrderForm from '../components/orders/OrderForm';
import type { Order } from '../types';

export default function UpcomingOrdersPage() {
  const { orders, loading } = useOrders('upcoming');
  const { user } = useAuth();
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Order | null>(null);

  async function handleCreate(data: Omit<Order, 'id' | 'createdAt' | 'updatedAt' | 'createdBy'>) {
    await createOrder({ ...data, createdBy: user?.uid ?? '' });
  }

  async function handleEdit(data: Omit<Order, 'id' | 'createdAt' | 'updatedAt' | 'createdBy'>) {
    if (!editing) return;
    await updateOrder(editing.id, data);
  }

  async function handleDelete(id: string) {
    if (!confirm('Delete this order?')) return;
    await deleteOrder(id);
  }

  async function handleStartProduction(id: string) {
    await updateOrderStatus(id, 'in_production');
  }

  function openEdit(order: Order) {
    setEditing(order);
    setFormOpen(true);
  }

  function closeForm() {
    setFormOpen(false);
    setEditing(null);
  }

  const overdueDate = new Date().toISOString().split('T')[0];

  return (
    <Box>
      <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
        <Typography variant="h5" fontWeight={700} flex={1}>Upcoming Orders</Typography>
        <Button variant="contained" startIcon={<Add />} onClick={() => setFormOpen(true)}>
          New Order
        </Button>
      </Box>

      {loading ? (
        <CircularProgress />
      ) : orders.length === 0 ? (
        <Typography color="text.secondary">No upcoming orders.</Typography>
      ) : (
        <Paper>
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>Job #</TableCell>
                <TableCell>Customer</TableCell>
                <TableCell>Spec</TableCell>
                <TableCell align="right">Target (ft)</TableCell>
                <TableCell>Due Date</TableCell>
                <TableCell>Notes</TableCell>
                <TableCell align="right">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {orders.map((order) => {
                const overdue = order.dueDate < overdueDate;
                return (
                  <TableRow key={order.id} hover>
                    <TableCell>
                      <Typography variant="body2" fontWeight={600}>{order.jobNumber}</Typography>
                    </TableCell>
                    <TableCell>{order.customerName}</TableCell>
                    <TableCell>
                      <Typography variant="body2">
                        {order.spec.width}" × {order.spec.gauge} mil {order.spec.material}
                      </Typography>
                    </TableCell>
                    <TableCell align="right">{order.targetFootage.toLocaleString()}</TableCell>
                    <TableCell>
                      <Chip
                        label={order.dueDate}
                        size="small"
                        color={overdue ? 'error' : 'default'}
                        variant={overdue ? 'filled' : 'outlined'}
                      />
                    </TableCell>
                    <TableCell>
                      <Typography variant="caption" color="text.secondary">{order.notes}</Typography>
                    </TableCell>
                    <TableCell align="right">
                      <Tooltip title="Start production">
                        <IconButton size="small" color="warning" onClick={() => handleStartProduction(order.id)}>
                          <PlayArrow fontSize="small" />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Edit">
                        <IconButton size="small" onClick={() => openEdit(order)}>
                          <Edit fontSize="small" />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Delete">
                        <IconButton size="small" color="error" onClick={() => handleDelete(order.id)}>
                          <Delete fontSize="small" />
                        </IconButton>
                      </Tooltip>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </Paper>
      )}

      <OrderForm
        open={formOpen}
        onClose={closeForm}
        onSubmit={editing ? handleEdit : handleCreate}
        initial={editing ?? undefined}
        defaultStatus="upcoming"
      />
    </Box>
  );
}
