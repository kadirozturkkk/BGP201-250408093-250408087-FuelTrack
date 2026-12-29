import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  updateDoc,
} from 'firebase/firestore';
import { db } from './firebase';
import { Fill, FillInput } from '../types';

// Firestore yolu: users/{uid}/fills/{fillId}
const fillsRef = (uid: string) => collection(db, 'users', uid, 'fills');

// Firestore "undefined" değer kabul etmez; boş konum alanlarını çıkarır
function cleanInput(input: FillInput): Record<string, unknown> {
  const data: Record<string, unknown> = { ...input };
  Object.keys(data).forEach(key => {
    if (data[key] === undefined) {
      delete data[key];
    }
  });
  return data;
}

export function subscribeToFills(
  uid: string,
  onData: (fills: Fill[]) => void,
  onError: (message: string) => void,
): () => void {
  return onSnapshot(
    fillsRef(uid),
    snapshot => {
      onData(snapshot.docs.map(d => ({ id: d.id, ...(d.data() as Omit<Fill, 'id'>) })));
    },
    () => onError('Dolum kayıtları yüklenemedi'),
  );
}

export async function addFill(uid: string, input: FillInput): Promise<string> {
  const ref = await addDoc(fillsRef(uid), { ...cleanInput(input), createdAt: Date.now() });
  return ref.id;
}

export async function updateFill(uid: string, id: string, input: FillInput): Promise<void> {
  await updateDoc(doc(db, 'users', uid, 'fills', id), cleanInput(input));
}

export async function deleteFill(uid: string, id: string): Promise<void> {
  await deleteDoc(doc(db, 'users', uid, 'fills', id));
}
