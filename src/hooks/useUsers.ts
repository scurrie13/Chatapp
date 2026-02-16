import { useState } from 'react';
import { collection, query, where, getDocs } from 'firebase/firestore';
import { db } from '../firebase/config';
import type { User } from '../types';

export function useUsers() {
  const [results, setResults] = useState<User[]>([]);
  const [searching, setSearching] = useState(false);

  const searchByEmail = async (email: string) => {
    if (!email.trim()) {
      setResults([]);
      return;
    }
    setSearching(true);
    const q = query(collection(db, 'users'), where('email', '==', email.trim()));
    const snapshot = await getDocs(q);
    setResults(snapshot.docs.map((d) => ({ ...d.data() } as User)));
    setSearching(false);
  };

  return { results, searching, searchByEmail, setResults };
}
