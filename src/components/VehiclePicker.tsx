import React from 'react';
import ChipGroup from './ChipGroup';
import { useData } from '../context/DataContext';

// Kayıtlı araçlar arasında seçim yapar; seçim tüm ekranlarda ortaktır
export default function VehiclePicker() {
  const { vehicles, selectedVehicleId, selectVehicle } = useData();
  if (vehicles.length < 2 || !selectedVehicleId) {
    return null; // tek araç varsa seçime gerek yok
  }
  return (
    <ChipGroup
      options={vehicles.map(v => ({ value: v.id, label: `${v.brand} ${v.model}` }))}
      selected={selectedVehicleId}
      onSelect={selectVehicle}
    />
  );
}
