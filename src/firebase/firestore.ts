import {
  addDoc,
  collection,
  doc,
  serverTimestamp,
  updateDoc,
  deleteDoc,
  Timestamp,
} from 'firebase/firestore';
import { db } from './config';
import type { Order, Roll, OrderStatus, RollStatus } from '../types';

function toIso(ts: unknown): string {
  if (!ts) return new Date().toISOString();
  if (ts instanceof Timestamp) return ts.toDate().toISOString();
  if (ts instanceof Date) return ts.toISOString();
  return String(ts);
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function firestoreDocToOrder(id: string, data: any): Order {
  return {
    id,
    jobNumber: data.jobNumber ?? '',
    customerName: data.customerName ?? '',
    spec: data.spec ?? { width: 0, gauge: 0, material: '' },
    targetFootage: data.targetFootage ?? 0,
    targetWeight: data.targetWeight,
    dueDate: data.dueDate ?? '',
    status: data.status ?? 'upcoming',
    notes: data.notes,
    createdAt: toIso(data.createdAt),
    createdBy: data.createdBy ?? '',
    updatedAt: toIso(data.updatedAt),
  };
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function firestoreDocToRoll(id: string, data: any): Roll {
  return {
    id,
    jobNumber: data.jobNumber ?? '',
    customerName: data.customerName ?? '',
    spec: data.spec ?? { width: 0, gauge: 0, material: '' },
    footage: data.footage ?? 0,
    weight: data.weight,
    status: data.status ?? 'inventory',
    quarantineReason: data.quarantineReason,
    orphanNote: data.orphanNote,
    orderId: data.orderId,
    notes: data.notes,
    createdAt: toIso(data.createdAt),
    createdBy: data.createdBy ?? '',
    updatedAt: toIso(data.updatedAt),
  };
}

export async function createOrder(
  orderData: Omit<Order, 'id' | 'createdAt' | 'updatedAt'>,
): Promise<string> {
  const ref = await addDoc(collection(db, 'orders'), {
    ...orderData,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  return ref.id;
}

export async function updateOrder(
  id: string,
  changes: Partial<Omit<Order, 'id' | 'createdAt'>>,
): Promise<void> {
  await updateDoc(doc(db, 'orders', id), {
    ...changes,
    updatedAt: serverTimestamp(),
  });
}

export async function updateOrderStatus(id: string, status: OrderStatus): Promise<void> {
  await updateDoc(doc(db, 'orders', id), { status, updatedAt: serverTimestamp() });
}

export async function deleteOrder(id: string): Promise<void> {
  await deleteDoc(doc(db, 'orders', id));
}

export async function createRoll(
  rollData: Omit<Roll, 'id' | 'createdAt' | 'updatedAt'>,
): Promise<string> {
  const ref = await addDoc(collection(db, 'rolls'), {
    ...rollData,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  return ref.id;
}

export async function updateRoll(
  id: string,
  changes: Partial<Omit<Roll, 'id' | 'createdAt'>>,
): Promise<void> {
  await updateDoc(doc(db, 'rolls', id), {
    ...changes,
    updatedAt: serverTimestamp(),
  });
}

export async function updateRollStatus(id: string, status: RollStatus, extra?: Partial<Roll>): Promise<void> {
  await updateDoc(doc(db, 'rolls', id), {
    status,
    ...extra,
    updatedAt: serverTimestamp(),
  });
}

export async function deleteRoll(id: string): Promise<void> {
  await deleteDoc(doc(db, 'rolls', id));
}
