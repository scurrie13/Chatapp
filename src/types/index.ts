export type OrderStatus = 'upcoming' | 'in_production' | 'completed';

export type RollStatus = 'inventory' | 'quarantine' | 'orphan';

export interface FilmSpec {
  width: number;       // inches
  gauge: number;       // mils (thousandths of an inch)
  material: string;    // e.g. "LDPE", "LLDPE", "HDPE"
}

export interface Order {
  id: string;
  jobNumber: string;
  customerName: string;
  spec: FilmSpec;
  targetFootage: number;
  targetWeight?: number;
  dueDate: string;
  status: OrderStatus;
  notes?: string;
  createdAt: string;
  createdBy: string;
  updatedAt: string;
}

export interface Roll {
  id: string;
  jobNumber: string;
  customerName: string;
  spec: FilmSpec;
  footage: number;
  weight?: number;
  status: RollStatus;
  quarantineReason?: string;
  orphanNote?: string;
  orderId?: string;
  notes?: string;
  createdAt: string;
  createdBy: string;
  updatedAt: string;
}

export interface User {
  uid: string;
  email: string;
  displayName: string;
  avatarUrl: string;
  online: boolean;
  createdAt: string;
}
