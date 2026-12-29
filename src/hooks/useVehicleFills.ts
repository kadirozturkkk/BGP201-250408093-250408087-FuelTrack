import { useMemo } from 'react';
import { useData } from '../context/DataContext';
import { calculateStats } from '../utils/consumption';

// Seçili aracı, onun dolumlarını ve hesaplanmış istatistiklerini verir
export function useVehicleFills() {
  const { vehicles, fills, selectedVehicleId } = useData();

  const vehicle = vehicles.find(v => v.id === selectedVehicleId) ?? null;
  const vehicleFills = useMemo(
    () => fills.filter(f => f.vehicleId === selectedVehicleId),
    [fills, selectedVehicleId],
  );
  const stats = useMemo(() => calculateStats(vehicleFills), [vehicleFills]);

  return { vehicle, vehicleFills, stats };
}
