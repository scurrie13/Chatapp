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
} from '@mui/material';
import { Add, Delete, Inventory2, Edit } from '@mui/icons-material';
import { useState } from 'react';
import { useRolls } from '../hooks/useRolls';
import { createRoll, updateRoll, deleteRoll, updateRollStatus } from '../firebase/firestore';
import { useAuth } from '../hooks/useAuth';
import RollForm from '../components/rolls/RollForm';
import type { Roll } from '../types';

export default function QuarantinePage() {
  const { rolls, loading } = useRolls('quarantine');
  const { user } = useAuth();
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Roll | null>(null);

  async function handleCreate(data: Omit<Roll, 'id' | 'createdAt' | 'updatedAt' | 'createdBy'>) {
    await createRoll({ ...data, createdBy: user?.uid ?? '' });
  }

  async function handleEdit(data: Omit<Roll, 'id' | 'createdAt' | 'updatedAt' | 'createdBy'>) {
    if (!editing) return;
    await updateRoll(editing.id, data);
  }

  async function handleDelete(id: string) {
    if (!confirm('Delete this quarantined roll?')) return;
    await deleteRoll(id);
  }

  async function handleReturnToInventory(roll: Roll) {
    if (!confirm(`Return roll (Job ${roll.jobNumber}) to inventory?`)) return;
    await updateRollStatus(roll.id, 'inventory', { quarantineReason: undefined });
  }

  function openEdit(roll: Roll) {
    setEditing(roll);
    setFormOpen(true);
  }

  function closeForm() {
    setFormOpen(false);
    setEditing(null);
  }

  return (
    <Box>
      <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
        <Typography variant="h5" fontWeight={700} flex={1}>
          Quarantine
          {rolls.length > 0 && (
            <Chip label={rolls.length} color="error" size="small" sx={{ ml: 1.5 }} />
          )}
        </Typography>
        <Button variant="contained" color="error" startIcon={<Add />} onClick={() => setFormOpen(true)}>
          Add Quarantine Roll
        </Button>
      </Box>

      {loading ? (
        <CircularProgress />
      ) : rolls.length === 0 ? (
        <Typography color="text.secondary">No rolls in quarantine.</Typography>
      ) : (
        <Paper>
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>Job #</TableCell>
                <TableCell>Customer</TableCell>
                <TableCell>Spec</TableCell>
                <TableCell align="right">Footage (ft)</TableCell>
                <TableCell align="right">Weight (lbs)</TableCell>
                <TableCell>Quarantine Reason</TableCell>
                <TableCell>Quarantined</TableCell>
                <TableCell align="right">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {rolls.map((roll) => (
                <TableRow key={roll.id} hover sx={{ '& td': { borderLeft: '3px solid #f44336' } }}>
                  <TableCell>
                    <Typography variant="body2" fontWeight={600}>{roll.jobNumber}</Typography>
                  </TableCell>
                  <TableCell>{roll.customerName}</TableCell>
                  <TableCell>
                    {roll.spec.width}" × {roll.spec.gauge} mil {roll.spec.material}
                  </TableCell>
                  <TableCell align="right">{roll.footage.toLocaleString()}</TableCell>
                  <TableCell align="right">{roll.weight ?? '—'}</TableCell>
                  <TableCell>
                    <Typography variant="body2" color="error.light">
                      {roll.quarantineReason || '—'}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Typography variant="caption" color="text.secondary">
                      {new Date(roll.createdAt).toLocaleDateString()}
                    </Typography>
                  </TableCell>
                  <TableCell align="right">
                    <Tooltip title="Return to inventory">
                      <IconButton size="small" color="success" onClick={() => handleReturnToInventory(roll)}>
                        <Inventory2 fontSize="small" />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Edit">
                      <IconButton size="small" onClick={() => openEdit(roll)}>
                        <Edit fontSize="small" />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Delete">
                      <IconButton size="small" color="error" onClick={() => handleDelete(roll.id)}>
                        <Delete fontSize="small" />
                      </IconButton>
                    </Tooltip>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Paper>
      )}

      <RollForm
        open={formOpen}
        onClose={closeForm}
        onSubmit={editing ? handleEdit : handleCreate}
        initial={editing ?? undefined}
        defaultStatus="quarantine"
      />
    </Box>
  );
}
