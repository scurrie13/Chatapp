import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  Grid,
  MenuItem,
  Stack,
} from '@mui/material';
import { useState } from 'react';
import type { Order, Roll, RollStatus } from '../../types';

const MATERIALS = ['LDPE', 'LLDPE', 'HDPE', 'MDPE', 'EVA', 'Other'];

interface Props {
  open: boolean;
  onClose: () => void;
  onSubmit: (data: Omit<Roll, 'id' | 'createdAt' | 'updatedAt' | 'createdBy'>) => Promise<void>;
  initial?: Roll;
  defaultStatus?: RollStatus;
  prefillOrder?: Order;
}

export default function RollForm({ open, onClose, onSubmit, initial, defaultStatus = 'inventory', prefillOrder }: Props) {
  const [jobNumber, setJobNumber] = useState(initial?.jobNumber ?? prefillOrder?.jobNumber ?? '');
  const [customerName, setCustomerName] = useState(initial?.customerName ?? prefillOrder?.customerName ?? '');
  const [width, setWidth] = useState(String(initial?.spec.width ?? prefillOrder?.spec.width ?? ''));
  const [gauge, setGauge] = useState(String(initial?.spec.gauge ?? prefillOrder?.spec.gauge ?? ''));
  const [material, setMaterial] = useState(initial?.spec.material ?? prefillOrder?.spec.material ?? 'LDPE');
  const [footage, setFootage] = useState(String(initial?.footage ?? ''));
  const [weight, setWeight] = useState(String(initial?.weight ?? ''));
  const [status, setStatus] = useState<RollStatus>(initial?.status ?? defaultStatus);
  const [quarantineReason, setQuarantineReason] = useState(initial?.quarantineReason ?? '');
  const [orphanNote, setOrphanNote] = useState(initial?.orphanNote ?? '');
  const [notes, setNotes] = useState(initial?.notes ?? '');
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit() {
    if (!jobNumber || !customerName || !width || !gauge || !footage) return;
    setSubmitting(true);
    try {
      await onSubmit({
        jobNumber,
        customerName,
        spec: { width: Number(width), gauge: Number(gauge), material },
        footage: Number(footage),
        weight: weight ? Number(weight) : undefined,
        status,
        quarantineReason: status === 'quarantine' ? quarantineReason || undefined : undefined,
        orphanNote: status === 'orphan' ? orphanNote || undefined : undefined,
        orderId: prefillOrder?.id ?? initial?.orderId,
        notes: notes || undefined,
      });
      onClose();
    } finally {
      setSubmitting(false);
    }
  }

  const valid = !!jobNumber && !!customerName && !!width && !!gauge && !!footage;

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>{initial ? 'Edit Roll' : 'Add Roll'}</DialogTitle>
      <DialogContent>
        <Stack spacing={2} sx={{ mt: 1 }}>
          <Grid container spacing={2}>
            <Grid size={6}>
              <TextField label="Job Number" value={jobNumber} onChange={(e) => setJobNumber(e.target.value)} fullWidth required />
            </Grid>
            <Grid size={6}>
              <TextField label="Customer Name" value={customerName} onChange={(e) => setCustomerName(e.target.value)} fullWidth required />
            </Grid>
          </Grid>
          <Grid container spacing={2}>
            <Grid size={4}>
              <TextField label='Width (in)"' type="number" value={width} onChange={(e) => setWidth(e.target.value)} fullWidth required />
            </Grid>
            <Grid size={4}>
              <TextField label="Gauge (mil)" type="number" value={gauge} onChange={(e) => setGauge(e.target.value)} fullWidth required />
            </Grid>
            <Grid size={4}>
              <TextField label="Material" select value={material} onChange={(e) => setMaterial(e.target.value)} fullWidth>
                {MATERIALS.map((m) => <MenuItem key={m} value={m}>{m}</MenuItem>)}
              </TextField>
            </Grid>
          </Grid>
          <Grid container spacing={2}>
            <Grid size={6}>
              <TextField label="Footage (ft)" type="number" value={footage} onChange={(e) => setFootage(e.target.value)} fullWidth required />
            </Grid>
            <Grid size={6}>
              <TextField label="Weight (lbs)" type="number" value={weight} onChange={(e) => setWeight(e.target.value)} fullWidth />
            </Grid>
          </Grid>
          <TextField
            label="Status"
            select
            value={status}
            onChange={(e) => setStatus(e.target.value as RollStatus)}
            fullWidth
          >
            <MenuItem value="inventory">Inventory</MenuItem>
            <MenuItem value="quarantine">Quarantine</MenuItem>
            <MenuItem value="orphan">Orphan</MenuItem>
          </TextField>
          {status === 'quarantine' && (
            <TextField
              label="Quarantine Reason"
              value={quarantineReason}
              onChange={(e) => setQuarantineReason(e.target.value)}
              fullWidth
              multiline
              rows={2}
            />
          )}
          {status === 'orphan' && (
            <TextField
              label="Orphan Note"
              value={orphanNote}
              onChange={(e) => setOrphanNote(e.target.value)}
              fullWidth
              multiline
              rows={2}
            />
          )}
          <TextField
            label="Notes"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            fullWidth
            multiline
            rows={2}
          />
        </Stack>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} disabled={submitting}>Cancel</Button>
        <Button onClick={handleSubmit} variant="contained" disabled={submitting || !valid}>
          {initial ? 'Save' : 'Add Roll'}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
