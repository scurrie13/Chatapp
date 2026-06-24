import { useEffect, useState } from 'react';
import { collection, onSnapshot, orderBy, query } from 'firebase/firestore';
import { db } from '../firebase/config';
import { firestoreDocToOrder } from '../firebase/firestore';
import type { Order, OrderStatus } from '../types';

export function useOrders(status?: OrderStatus) {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const q = query(collection(db, 'orders'), orderBy('dueDate', 'asc'));
    const unsub = onSnapshot(q, (snap) => {
      const all = snap.docs.map((d) => firestoreDocToOrder(d.id, d.data()));
      setOrders(status ? all.filter((o) => o.status === status) : all);
      setLoading(false);
    });
    return unsub;
  }, [status]);

  return { orders, loading };
}
