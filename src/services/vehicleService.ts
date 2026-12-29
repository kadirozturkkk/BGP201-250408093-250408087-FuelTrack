import {
  addDoc,
  collection,
  doc,
  getDocs,
  onSnapshot,
  query,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { db } from './firebase';
import { Vehicle, VehicleInput } from '../types';

// Firestore yolu: users/{uid}/vehicles/{vehicleId}
const vehiclesRef = (uid: string) => collection(db, 'users', uid, 'vehicles');

// Araç listesini canlı dinler (başka cihazda eklenen araç da anında görünür)
export function subscribeToVehicles(
  uid: string,
  onData: (vehicles: Vehicle[]) => void,
  onError: (message: string) => void,
): () => void {
  return onSnapshot(
    vehiclesRef(uid),
    snapshot => {
      const vehicles = snapshot.docs.map(d => ({ id: d.id, ...(d.data() as VehicleInput) }));
      vehicles.sort((a, b) => a.brand.localeCompare(b.brand, 'tr'));
      onData(vehicles);
    },
    () => onError('Araçlar yüklenemedi'),
  );
}

export async function addVehicle(uid: string, input: VehicleInput): Promise<string> {
  const ref = await addDoc(vehiclesRef(uid), input);
  return ref.id;
}

export async function updateVehicle(uid: string, id: string, input: VehicleInput): Promise<void> {
  await updateDoc(doc(db, 'users', uid, 'vehicles', id), { ...input });
}

// Aracı ve ona ait tüm dolumları birlikte siler
export async function deleteVehicle(uid: string, id: string): Promise<void> {
  const fillsQuery = query(collection(db, 'users', uid, 'fills'), where('vehicleId', '==', id));
  const fills = await getDocs(fillsQuery);
  const batch = writeBatch(db);
  fills.forEach(f => batch.delete(f.ref));
  batch.delete(doc(db, 'users', uid, 'vehicles', id));
  await batch.commit();
}

