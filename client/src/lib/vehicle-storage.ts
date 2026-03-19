import { Vehicle, InsertVehicle } from "@shared/schema";

const STORAGE_KEY = "dealership-vehicles";

export class VehicleStorage {
  private static instance: VehicleStorage;
  
  static getInstance(): VehicleStorage {
    if (!VehicleStorage.instance) {
      VehicleStorage.instance = new VehicleStorage();
    }
    return VehicleStorage.instance;
  }

  getAllVehicles(): Vehicle[] {
    try {
      const data = localStorage.getItem(STORAGE_KEY);
      return data ? JSON.parse(data) : [];
    } catch (error) {
      console.error("Error reading vehicles from storage:", error);
      return [];
    }
  }

  saveVehicles(vehicles: Vehicle[]): void {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(vehicles));
    } catch (error) {
      console.error("Error saving vehicles to storage:", error);
    }
  }

  addVehicle(vehicleData: InsertVehicle): Vehicle {
    const vehicles = this.getAllVehicles();
    const newVehicle: Vehicle = {
      ...vehicleData,
      id: crypto.randomUUID(),
      checkInTime: Date.now(),
      starred: false,
    };
    
    vehicles.push(newVehicle);
    this.saveVehicles(vehicles);
    return newVehicle;
  }

  removeVehicle(id: string): void {
    const vehicles = this.getAllVehicles();
    const vehicleToRemove = vehicles.find(v => v.id === id);
    
    if (vehicleToRemove) {
      // Log the removed vehicle
      this.logRemovedVehicle(vehicleToRemove);
    }
    
    const filteredVehicles = vehicles.filter(v => v.id !== id);
    this.saveVehicles(filteredVehicles);
  }

  private logRemovedVehicle(vehicle: Vehicle): void {
    const existingLog = localStorage.getItem('cpd-logged-vehicles');
    const loggedVehicles = existingLog ? JSON.parse(existingLog) : [];
    
    const logEntry = {
      id: vehicle.id,
      stock: vehicle.stockNumber,
      year: vehicle.year.toString(),
      make: vehicle.make,
      model: vehicle.model,
      type: vehicle.type,
      removedAt: new Date().toISOString(),
      status: this.getVehicleStatusAtRemoval(vehicle)
    };
    
    loggedVehicles.push(logEntry);
    
    // Keep only last 100 entries to prevent storage bloat
    if (loggedVehicles.length > 100) {
      loggedVehicles.splice(0, loggedVehicles.length - 100);
    }
    
    localStorage.setItem('cpd-logged-vehicles', JSON.stringify(loggedVehicles));
  }

  private getVehicleStatusAtRemoval(vehicle: Vehicle): string {
    const now = new Date();
    const checkInTime = new Date(vehicle.checkInTime);
    const minutesElapsed = Math.floor((now.getTime() - checkInTime.getTime()) / (1000 * 60));

    if (vehicle.type === "make-ready") {
      if (vehicle.isShipping) return "SHIPPING";
      if (minutesElapsed < 5) return "NEW";
      if (minutesElapsed < 30) return "WORKING";
      if (minutesElapsed < 40) return "WRAP UP";
      return "OVERDUE";
    } else {
      const daysElapsed = Math.floor(minutesElapsed / (60 * 24));
      if (daysElapsed < 1) return "GOOD";
      if (daysElapsed < 3) return "ATTENTION";
      return "CRITICAL";
    }
  }

  updateVehicle(id: string, updates: Partial<Vehicle>): void {
    const vehicles = this.getAllVehicles();
    const index = vehicles.findIndex(v => v.id === id);
    if (index !== -1) {
      vehicles[index] = { ...vehicles[index], ...updates };
      this.saveVehicles(vehicles);
    }
  }

  getVehiclesByType(type: "make-ready" | "service"): Vehicle[] {
    return this.getAllVehicles()
      .filter(v => v.type === type)
      .sort((a, b) => b.checkInTime - a.checkInTime) // Newest first (left side)
      .slice(0, 16); // Maximum 16 tiles for 4x4 grid
  }
}

export const vehicleStorage = VehicleStorage.getInstance();
