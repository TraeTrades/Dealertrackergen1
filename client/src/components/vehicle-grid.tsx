import { useState, useEffect, forwardRef, useImperativeHandle } from "react";
import { Vehicle } from "@shared/schema";
import { VehicleTile, AddTile } from "./vehicle-tile";
import { vehicleStorage } from "@/lib/vehicle-storage";

interface VehicleGridProps {
  type: "make-ready" | "service";
  onAddVehicle: () => void;
  filteredVehicles?: Vehicle[];
  batchMode?: boolean;
  selectedVehicles?: Set<string>;
  onVehicleSelect?: (vehicleId: string) => void;
  onVehicleStar?: (vehicleId: string) => void;
}

export function VehicleGrid({ 
  type, 
  onAddVehicle, 
  filteredVehicles, 
  batchMode = false, 
  selectedVehicles = new Set(), 
  onVehicleSelect, 
  onVehicleStar 
}: VehicleGridProps) {
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);

  const loadVehicles = () => {
    const typeVehicles = vehicleStorage.getVehiclesByType(type);
    setVehicles(typeVehicles);
  };



  useEffect(() => {
    loadVehicles();
    
    // Update vehicles every 30 seconds to refresh time-based colors
    const interval = setInterval(loadVehicles, 30000);
    
    // Listen for storage changes
    const handleStorageChange = () => {
      loadVehicles();
    };
    
    window.addEventListener('storage', handleStorageChange);
    window.addEventListener('vehicleUpdate', handleStorageChange);
    
    return () => {
      clearInterval(interval);
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener('vehicleUpdate', handleStorageChange);
    };
  }, [type]);

  const handleRemoveVehicle = (id: string) => {
    vehicleStorage.removeVehicle(id);
    loadVehicles();
    // Dispatch custom event to notify other components
    window.dispatchEvent(new Event('vehicleUpdate'));
  };

  // Use filtered vehicles if provided, otherwise use loaded vehicles
  const displayVehicles = filteredVehicles || vehicles;
  
  // Sort vehicles: starred first, then by chronological order
  const sortedVehicles = [...displayVehicles].sort((a, b) => {
    if (a.starred && !b.starred) return -1;
    if (!a.starred && b.starred) return 1;
    return a.checkInTime - b.checkInTime;
  });

  return (
    <div className="grid-container">
      {/* Always show Add tile as first item */}
      <AddTile onClick={onAddVehicle} />
      
      {/* Show vehicles */}
      {sortedVehicles.map((vehicle) => (
        <VehicleTile 
          key={vehicle.id} 
          vehicle={vehicle} 
          onRemove={handleRemoveVehicle}
          batchMode={batchMode}
          isSelected={selectedVehicles.has(vehicle.id)}
          onSelect={onVehicleSelect}
          onStar={onVehicleStar}
        />
      ))}
    </div>
  );
}
