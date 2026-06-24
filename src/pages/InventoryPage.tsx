import {
  Box,
  Typography,
  Button,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  IconButton,
  Tooltip,
  Paper,
  CircularProgress,
  TextField,
  Chip,
  InputAdornment,
} from '@mui/material';
import { Add, Edit, Delete, Search, Warning, LinkOff } from '@mui/icons-material';
import { useState, useMemo } from 'react';
import { useRolls } from '../hooks/useRolls';
import { createRoll, updateRoll, deleteRoll, updateRollStatus } from '../firebase/firestore';
import { useAuth } from '../hooks/useAuth';
import RollForm from '../components/rolls/RollForm';
import type { Roll } from '../types';

export default function InventoryPage() {
  const { rolls, loading } = useRolls('inventory');
  const { user } = useAuth();
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Roll | null>(null);
  const [search, setSearch] = useState('');

  const filtered = useMemo(() => {
    if (!search) return rolls;
    const q = search.toLowerCase();
    return rolls.filter(
      (r) =>
        r.jobNumber.toLowerCase().includes(q) ||
        r.customerName.toLowerCase().includes(q) ||
        r.spec.material.toLowerCase().includes(q),
    );
  }, [rolls, search]);

  async function handleCreate(data: Omit<Roll, 'id' | 'createdAt' | 'updatedAt' | 'createdBy'>) {
    await createRoll({ ...data, createdBy: user?.uid ?? '' });
  }

  async function handleEdit(data: Omit<Roll, 'id' | 'createdAt' | 'updatedAt' | 'createdBy'>) {
    if (!editing) return;
    await updateRoll(editing.id, data);
  }

  async function handleDelete(id: string) {
    if (!confirm('Remove this roll from inventory?')) return;
    await deleteRoll(id);
  }

  async function handleQuarantine(roll: Roll) {
    const reason = prompt('Quarantine reason:');
    if (reason === null) return;
    await updateRollStatus(roll.id, 'quarantine', { quarantineReason: reason });
  }

  async function handleOrphan(roll: Roll) {
    const note = prompt('Orphan note (e.g. partial job, leftover):');
    if (note === null) return;
    await updateRollStatus(roll.id, 'orphan', { orphanNote: note });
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
  const totalLbs = rolls.reduce((s, r) => s + (r.weight ?? 0), 0);

  return (
    <Box>
      <Box sx={{ display: 'flex', alignItems: 'center', mb: 3, gap: 2 }}>
        <Typography variant="h5" fontWeight={700} flex={1}>Inventory</Typography>
        <TextField
          size="small"
          placeholder="Search job, customer, material…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          slotProps={{
            input: { startAdornment: <InputAdornment position="start"><Search fontSize="small" /></InputAdornment> },
          }}
          sx={{ width: 280 }}
        />
        <Button variant="contained" startIcon={<Add />} onClick={() => setFormOpen(true)}>
          Add Roll
        </Button>
      </Box>

      {rolls.length > 0 && (
        <Box sx={{ mb: 2, display: 'flex', gap: 2 }}>
          <Chip label={`${rolls.length} rolls`} />
          <Chip label={`${totalFt.toLocaleString()} ft total`} color="primary" />
          {totalLbs > 0 && <Chip label={`${totalLbs.toLocaleString()} lbs total`} />}
        </Box>
      )}

      {loading ? (
        <CircularProgress />
      ) : filtered.length === 0 ? (
        <Typography color="text.secondary">{search ? 'No rolls match your search.' : 'No rolls in inventory.'}</Typography>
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
                <TableCell>Notes</TableCell>
                <TableCell align="right">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {filtered.map((roll) => (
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
                    <Typography variant="caption" color="text.secondary">{roll.notes}</Typography>
                  </TableCell>
                  <TableCell align="right">
                    <Tooltip title="Move to quarantine">
                      <IconButton size="small" color="error" onClick={() => handleQuarantine(roll)}>
                        <Warning fontSize="small" />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Mark as orphan">
                      <IconButton size="small" onClick={() => handleOrphan(roll)}>
                        <LinkOff fontSize="small" />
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
        defaultStatus="inventory"
      />
    </Box>
  );
}
