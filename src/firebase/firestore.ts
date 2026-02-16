import {
  addDoc,
  collection,
  doc,
  getDoc,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import { db } from './config';

function dmId(uid1: string, uid2: string) {
  return [uid1, uid2].sort().join('_');
}

export async function createDm(currentUid: string, otherUid: string) {
  const id = dmId(currentUid, otherUid);
  const ref = doc(db, 'conversations', id);
  const snap = await getDoc(ref);
  if (snap.exists()) return id;

  await setDoc(ref, {
    type: 'dm',
    name: '',
    participantIds: [currentUid, otherUid],
    createdBy: currentUid,
    lastMessage: null,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  return id;
}

export async function createGroup(
  name: string,
  participantIds: string[],
  createdBy: string,
) {
  const ref = await addDoc(collection(db, 'conversations'), {
    type: 'group',
    name,
    participantIds,
    createdBy,
    lastMessage: null,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  return ref.id;
}

export async function sendMessage(
  conversationId: string,
  text: string,
  senderId: string,
  senderName: string,
  senderAvatar: string,
) {
  const messagesRef = collection(db, 'conversations', conversationId, 'messages');
  await addDoc(messagesRef, {
    text,
    senderId,
    senderName,
    senderAvatar,
    sentAt: serverTimestamp(),
  });

  await updateDoc(doc(db, 'conversations', conversationId), {
    lastMessage: {
      text,
      senderId,
      senderName,
      sentAt: new Date(),
    },
    updatedAt: serverTimestamp(),
  });
}
