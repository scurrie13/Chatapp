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
import type { Order, OrderStatus } from '../../types';

const MATERIALS = ['LDPE', 'LLDPE', 'HDPE', 'MDPE', 'EVA', 'Other'];

interface Props {
  open: boolean;
  onClose: () => void;
  onSubmit: (data: Omit<Order, 'id' | 'createdAt' | 'updatedAt' | 'createdBy'>) => Promise<void>;
  initial?: Order;
  defaultStatus?: OrderStatus;
}

export default function OrderForm({ open, onClose, onSubmit, initial, defaultStatus = 'upcoming' }: Props) {
  const [jobNumber, setJobNumber] = useState(initial?.jobNumber ?? '');
  const [customerName, setCustomerName] = useState(initial?.customerName ?? '');
  const [width, setWidth] = useState(String(initial?.spec.width ?? ''));
  const [gauge, setGauge] = useState(String(initial?.spec.gauge ?? ''));
  const [material, setMaterial] = useState(initial?.spec.material ?? 'LDPE');
  const [targetFootage, setTargetFootage] = useState(String(initial?.targetFootage ?? ''));
  const [targetWeight, setTargetWeight] = useState(String(initial?.targetWeight ?? ''));
  const [dueDate, setDueDate] = useState(initial?.dueDate ?? '');
  const [notes, setNotes] = useState(initial?.notes ?? '');
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit() {
    if (!jobNumber || !customerName || !width || !gauge || !targetFootage || !dueDate) return;
    setSubmitting(true);
    try {
      await onSubmit({
        jobNumber,
        customerName,
        spec: { width: Number(width), gauge: Number(gauge), material },
        targetFootage: Number(targetFootage),
        targetWeight: targetWeight ? Number(targetWeight) : undefined,
        dueDate,
        status: initial?.status ?? defaultStatus,
        notes: notes || undefined,
      });
      onClose();
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>{initial ? 'Edit Order' : 'New Order'}</DialogTitle>
      <DialogContent>
        <Stack spacing={2} sx={{ mt: 1 }}>
          <Grid container spacing={2}>
            <Grid size={6}>
              <TextField
                label="Job Number"
                value={jobNumber}
                onChange={(e) => setJobNumber(e.target.value)}
                fullWidth
                required
              />
            </Grid>
            <Grid size={6}>
              <TextField
                label="Customer Name"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                fullWidth
                required
              />
            </Grid>
          </Grid>
          <Grid container spacing={2}>
            <Grid size={4}>
              <TextField
                label='Width (in)"'
                type="number"
                value={width}
                onChange={(e) => setWidth(e.target.value)}
                fullWidth
                required
              />
            </Grid>
            <Grid size={4}>
              <TextField
                label="Gauge (mil)"
                type="number"
                value={gauge}
                onChange={(e) => setGauge(e.target.value)}
                fullWidth
                required
              />
            </Grid>
            <Grid size={4}>
              <TextField
                label="Material"
                select
                value={material}
                onChange={(e) => setMaterial(e.target.value)}
                fullWidth
              >
                {MATERIALS.map((m) => (
                  <MenuItem key={m} value={m}>{m}</MenuItem>
                ))}
              </TextField>
            </Grid>
          </Grid>
          <Grid container spacing={2}>
            <Grid size={6}>
              <TextField
                label="Target Footage (ft)"
                type="number"
                value={targetFootage}
                onChange={(e) => setTargetFootage(e.target.value)}
                fullWidth
                required
              />
            </Grid>
            <Grid size={6}>
              <TextField
                label="Target Weight (lbs)"
                type="number"
                value={targetWeight}
                onChange={(e) => setTargetWeight(e.target.value)}
                fullWidth
              />
            </Grid>
          </Grid>
          <TextField
            label="Due Date"
            type="date"
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
            fullWidth
            required
            slotProps={{ inputLabel: { shrink: true } }}
          />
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
        <Button
          onClick={handleSubmit}
          variant="contained"
          disabled={submitting || !jobNumber || !customerName || !width || !gauge || !targetFootage || !dueDate}
        >
          {initial ? 'Save' : 'Create'}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
