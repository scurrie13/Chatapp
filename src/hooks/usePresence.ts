import { useEffect } from 'react';
import { doc, updateDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../firebase/config';

export function usePresence(uid: string | undefined) {
  useEffect(() => {
    if (!uid) return;

    const userRef = doc(db, 'users', uid);

    updateDoc(userRef, { online: true, lastSeen: serverTimestamp() });

    const handleOffline = () => {
      updateDoc(userRef, { online: false, lastSeen: serverTimestamp() });
    };

    window.addEventListener('beforeunload', handleOffline);
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'hidden') {
        updateDoc(userRef, { online: false, lastSeen: serverTimestamp() });
      } else {
        updateDoc(userRef, { online: true, lastSeen: serverTimestamp() });
      }
    });

    return () => {
      window.removeEventListener('beforeunload', handleOffline);
      handleOffline();
    };
  }, [uid]);
}
