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
  retry: () => void;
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
  return (
    <DataSession key={user?.uid ?? 'guest'} uid={user?.uid}>
      {children}
    </DataSession>
  );
}

function DataSession({ children, uid }: { children: ReactNode; uid?: string }) {
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [fills, setFills] = useState<Fill[]>([]);
  const [vehiclesReady, setVehiclesReady] = useState(false);
  const [fillsReady, setFillsReady] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [selectedVehicleId, setSelectedVehicleId] = useState<string | null>(null);

  const loading = !!uid && !error && (!vehiclesReady || !fillsReady);
  const retry = () => {
    setVehiclesReady(false);
    setFillsReady(false);
    setError(null);
    setAttempt(n => n + 1);
  };

  // İki liste de gelmeden boş kayıt veya sıfır tüketim göstermeyelim.
  useEffect(() => {
    if (!uid) {
      return;
    }
    let active = true;
    const fail = (message: string) => {
      if (active) {
        setError(message);
      }
    };
    const stopVehicles = vehicleService.subscribeToVehicles(uid, list => {
      if (active) {
        setVehicles(list);
        setVehiclesReady(true);
      }
    }, fail);
    const stopFills = fillService.subscribeToFills(uid, list => {
      if (active) {
        setFills(list);
        setFillsReady(true);
      }
    }, fail);
    return () => {
      active = false;
      stopVehicles();
      stopFills();
    };
  }, [uid, attempt]);

  const currentId = vehicles.some(v => v.id === selectedVehicleId)
    ? selectedVehicleId
    : vehicles[0]?.id ?? null;

  const requireUid = (): string => {
    if (!uid) {
      throw new Error('Oturum açık değil');
    }
    return uid;
  };

  const saveVehicle = async (input: VehicleInput, id?: string) => {
    const userId = requireUid();
    if (id) {
      await vehicleService.updateVehicle(userId, id, input);
    } else {
      const newId = await vehicleService.addVehicle(userId, input);
      setSelectedVehicleId(newId);
    }
  };

  const removeVehicle = async (id: string) => {
    await vehicleService.deleteVehicle(requireUid(), id);
  };

  const saveFill = async (input: FillInput, id?: string) => {
    const userId = requireUid();
    if (id) {
      await fillService.updateFill(userId, id, input);
    } else {
      await fillService.addFill(userId, input);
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
        retry,
        selectedVehicleId: currentId,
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
