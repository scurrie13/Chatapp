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

export default function OrphanPage() {
  const { rolls, loading } = useRolls('orphan');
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
    if (!confirm('Delete this orphan roll?')) return;
    await deleteRoll(id);
  }

  async function handleReturnToInventory(roll: Roll) {
    if (!confirm(`Return roll (Job ${roll.jobNumber}) to inventory?`)) return;
    await updateRollStatus(roll.id, 'inventory', { orphanNote: undefined });
  }

  function openEdit(roll: Roll) {
    setEditing(roll);
    setFormOpen(true);
  }

  function closeForm() {
    setFormOpen(false);
    setEditing(null);
  }

  const totalFt = rolls.reduce((s, r) => s + r.footage, 0);

  return (
    <Box>
      <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
        <Typography variant="h5" fontWeight={700} flex={1}>
          Orphan Film
          {rolls.length > 0 && (
            <Chip label={rolls.length} size="small" sx={{ ml: 1.5 }} />
          )}
        </Typography>
        <Button variant="outlined" startIcon={<Add />} onClick={() => setFormOpen(true)}>
          Add Orphan Roll
        </Button>
      </Box>

      {rolls.length > 0 && (
        <Box sx={{ mb: 2 }}>
          <Chip label={`${totalFt.toLocaleString()} ft total`} color="default" />
        </Box>
      )}

      {loading ? (
        <CircularProgress />
      ) : rolls.length === 0 ? (
        <Typography color="text.secondary">No orphan film on hand.</Typography>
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
                <TableCell>Note</TableCell>
                <TableCell>Added</TableCell>
                <TableCell align="right">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {rolls.map((roll) => (
                <TableRow key={roll.id} hover>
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
                    <Typography variant="body2" color="text.secondary">
                      {roll.orphanNote || '—'}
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
        defaultStatus="orphan"
      />
    </Box>
  );
}
