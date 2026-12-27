import React, { createContext, ReactNode, useContext, useEffect, useState } from 'react';
import { Fill, FillInput, Vehicle, VehicleInput } from '../types';

// Araçlar ve dolumlar tüm ekranlarda bu context üzerinden paylaşılır.
// Şimdilik veriler bellekte (useState) tutulur; 12. haftada Firestore'a taşınacak.
interface DataContextValue {
  vehicles: Vehicle[];
  fills: Fill[];
  loading: boolean;
  error: string | null;
  selectedVehicleId: string | null;
  selectVehicle: (id: string) => void;
  saveVehicle: (input: VehicleInput, id?: string) => Promise<void>;
  removeVehicle: (id: string) => Promise<void>;
  saveFill: (input: FillInput, id?: string) => Promise<void>;
  removeFill: (id: string) => Promise<void>;
}

const DataContext = createContext<DataContextValue | undefined>(undefined);

const newId = () => `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

export function DataProvider({ children }: { children: ReactNode }) {
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [fills, setFills] = useState<Fill[]>([]);
  const [selectedVehicleId, setSelectedVehicleId] = useState<string | null>(null);

  // Seçili araç silinirse ilk araca geç
  useEffect(() => {
    const exists = vehicles.some(v => v.id === selectedVehicleId);
    if (!exists) {
      setSelectedVehicleId(vehicles.length > 0 ? vehicles[0].id : null);
    }
  }, [vehicles, selectedVehicleId]);

  const saveVehicle = async (input: VehicleInput, id?: string) => {
    if (id) {
      setVehicles(prev => prev.map(v => (v.id === id ? { ...input, id } : v)));
    } else {
      const vehicle = { ...input, id: newId() };
      setVehicles(prev => [...prev, vehicle]);
      setSelectedVehicleId(vehicle.id);
    }
  };

  const removeVehicle = async (id: string) => {
    setVehicles(prev => prev.filter(v => v.id !== id));
    setFills(prev => prev.filter(f => f.vehicleId !== id));
  };

  const saveFill = async (input: FillInput, id?: string) => {
    if (id) {
      setFills(prev => prev.map(f => (f.id === id ? { ...f, ...input } : f)));
    } else {
      setFills(prev => [...prev, { ...input, id: newId(), createdAt: Date.now() }]);
    }
  };

  const removeFill = async (id: string) => {
    setFills(prev => prev.filter(f => f.id !== id));
  };

  return (
    <DataContext.Provider
      value={{
        vehicles,
        fills,
        loading: false,
        error: null,
        selectedVehicleId,
        selectVehicle: setSelectedVehicleId,
        saveVehicle,
        removeVehicle,
        saveFill,
        removeFill,
      }}>
      {children}
    </DataContext.Provider>
  );
}

export function useData(): DataContextValue {
  const context = useContext(DataContext);
  if (!context) {
    throw new Error('useData, DataProvider içinde kullanılmalı');
  }
  return context;
}
