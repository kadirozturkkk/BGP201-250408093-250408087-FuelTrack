import React, { createContext, ReactNode, useContext, useEffect, useState } from 'react';
import { Fill, FillInput, Vehicle, VehicleInput } from '../types';
import { useAuth } from './AuthContext';
import * as vehicleService from '../services/vehicleService';
import * as fillService from '../services/fillService';

// Araçlar ve dolumlar tüm ekranlarda bu context üzerinden paylaşılır.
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

export function DataProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [fills, setFills] = useState<Fill[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedVehicleId, setSelectedVehicleId] = useState<string | null>(null);

  // Kullanıcı giriş yapınca Firestore'u dinlemeye başla, çıkınca bırak
  useEffect(() => {
    if (!user) {
      setVehicles([]);
      setFills([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    const stopVehicles = vehicleService.subscribeToVehicles(
      user.uid,
      list => {
        setVehicles(list);
        setLoading(false);
      },
      message => {
        setError(message);
        setLoading(false);
      },
    );
    const stopFills = fillService.subscribeToFills(user.uid, setFills, setError);
    return () => {
      stopVehicles();
      stopFills();
    };
  }, [user]);

  // Seçili araç silinirse ilk araca geç
  useEffect(() => {
    const exists = vehicles.some(v => v.id === selectedVehicleId);
    if (!exists) {
      setSelectedVehicleId(vehicles.length > 0 ? vehicles[0].id : null);
    }
  }, [vehicles, selectedVehicleId]);

  const requireUid = (): string => {
    if (!user) {
      throw new Error('Oturum açık değil');
    }
    return user.uid;
  };

  const saveVehicle = async (input: VehicleInput, id?: string) => {
    const uid = requireUid();
    if (id) {
      await vehicleService.updateVehicle(uid, id, input);
    } else {
      const newId = await vehicleService.addVehicle(uid, input);
      setSelectedVehicleId(newId);
    }
  };

  const removeVehicle = async (id: string) => {
    await vehicleService.deleteVehicle(requireUid(), id);
  };

  const saveFill = async (input: FillInput, id?: string) => {
    const uid = requireUid();
    if (id) {
      await fillService.updateFill(uid, id, input);
    } else {
      await fillService.addFill(uid, input);
    }
  };

  const removeFill = async (id: string) => {
    await fillService.deleteFill(requireUid(), id);
  };

  return (
    <DataContext.Provider
      value={{
        vehicles,
        fills,
        loading,
        error,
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
