import { useEffect, useState } from 'react';
import { collection, onSnapshot, orderBy, query } from 'firebase/firestore';
import { db } from '../firebase/config';
import { firestoreDocToRoll } from '../firebase/firestore';
import type { Roll, RollStatus } from '../types';

export function useRolls(status?: RollStatus) {
  const [rolls, setRolls] = useState<Roll[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const q = query(collection(db, 'rolls'), orderBy('createdAt', 'desc'));
    const unsub = onSnapshot(q, (snap) => {
      const all = snap.docs.map((d) => firestoreDocToRoll(d.id, d.data()));
      setRolls(status ? all.filter((r) => r.status === status) : all);
      setLoading(false);
    });
    return unsub;
  }, [status]);

  return { rolls, loading };
}
