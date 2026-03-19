import type { Vehicle, InsertVehicle } from "@shared/schema";
import { config } from "./config";

export interface StorageAdapter {
  getAllVehicles(): Promise<Vehicle[]>;
  addVehicle(vehicle: InsertVehicle): Promise<Vehicle>;
  updateVehicle(id: string, updates: Partial<Vehicle>): Promise<void>;
  removeVehicle(id: string): Promise<void>;
  getVehiclesByType(type: "make-ready" | "service"): Promise<Vehicle[]>;
  exportVehicles(): Promise<Vehicle[]>;
  importVehicles(vehicles: Vehicle[]): Promise<void>;
}

// Local Storage Implementation
export class LocalStorageAdapter implements StorageAdapter {
  private readonly STORAGE_KEY = 'cpd-vehicles';
  
  async getAllVehicles(): Promise<Vehicle[]> {
    try {
      const stored = localStorage.getItem(this.STORAGE_KEY);
      return stored ? JSON.parse(stored) : [];
    } catch (error) {
      console.error('Failed to load vehicles from localStorage:', error);
      return [];
    }
  }

  async addVehicle(vehicleData: InsertVehicle): Promise<Vehicle> {
    const vehicles = await this.getAllVehicles();
    const newVehicle: Vehicle = {
      ...vehicleData,
      id: `vehicle_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      checkInTime: vehicleData.customDaysAgo 
        ? Date.now() - (vehicleData.customDaysAgo * 24 * 60 * 60 * 1000)
        : Date.now(),
    };
    
    vehicles.push(newVehicle);
    await this.saveVehicles(vehicles);
    return newVehicle;
  }

  async updateVehicle(id: string, updates: Partial<Vehicle>): Promise<void> {
    const vehicles = await this.getAllVehicles();
    const index = vehicles.findIndex(v => v.id === id);
    if (index !== -1) {
      vehicles[index] = { ...vehicles[index], ...updates };
      await this.saveVehicles(vehicles);
    }
  }

  async removeVehicle(id: string): Promise<void> {
    const vehicles = await this.getAllVehicles();
    const vehicleToRemove = vehicles.find(v => v.id === id);
    
    if (vehicleToRemove) {
      this.logRemovedVehicle(vehicleToRemove);
    }
    
    const filteredVehicles = vehicles.filter(v => v.id !== id);
    await this.saveVehicles(filteredVehicles);
  }

  async getVehiclesByType(type: "make-ready" | "service"): Promise<Vehicle[]> {
    const vehicles = await this.getAllVehicles();
    return vehicles
      .filter(v => v.type === type)
      .sort((a, b) => b.checkInTime - a.checkInTime)
      .slice(0, config.grid.maxVehicles);
  }

  async exportVehicles(): Promise<Vehicle[]> {
    return this.getAllVehicles();
  }

  async importVehicles(vehicles: Vehicle[]): Promise<void> {
    await this.saveVehicles(vehicles);
  }

  private async saveVehicles(vehicles: Vehicle[]): Promise<void> {
    try {
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(vehicles));
    } catch (error) {
      console.error('Failed to save vehicles to localStorage:', error);
      throw error;
    }
  }

  private logRemovedVehicle(vehicle: Vehicle): void {
    if (!config.features.vehicleLogging) return;
    
    try {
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
      
      if (loggedVehicles.length > 100) {
        loggedVehicles.splice(0, loggedVehicles.length - 100);
      }
      
      localStorage.setItem('cpd-logged-vehicles', JSON.stringify(loggedVehicles));
    } catch (error) {
      console.error('Failed to log removed vehicle:', error);
    }
  }

  private getVehicleStatusAtRemoval(vehicle: Vehicle): string {
    const now = new Date();
    const checkInTime = new Date(vehicle.checkInTime);
    const minutesElapsed = Math.floor((now.getTime() - checkInTime.getTime()) / (1000 * 60));

    if (vehicle.type === "make-ready") {
      if (vehicle.isShipping) return "SHIPPING";
      if (minutesElapsed < config.workflows.makeReady.timeline.newThreshold) return config.workflows.makeReady.timeline.labels.new.toUpperCase();
      if (minutesElapsed < config.workflows.makeReady.timeline.workingThreshold) return config.workflows.makeReady.timeline.labels.working.toUpperCase();
      if (minutesElapsed < config.workflows.makeReady.timeline.warningThreshold) return config.workflows.makeReady.timeline.labels.warning.toUpperCase();
      return config.workflows.makeReady.timeline.labels.overdue.toUpperCase();
    } else {
      const daysElapsed = Math.floor(minutesElapsed / (60 * 24));
      if (daysElapsed < config.workflows.service.timeline.goodThreshold) return config.workflows.service.timeline.labels.good.toUpperCase();
      if (daysElapsed < config.workflows.service.timeline.attentionThreshold) return config.workflows.service.timeline.labels.attention.toUpperCase();
      return config.workflows.service.timeline.labels.critical.toUpperCase();
    }
  }
}

// Google Sheets Implementation (placeholder for future)
export class GoogleSheetsAdapter implements StorageAdapter {
  private spreadsheetId: string;
  private credentials: any;

  constructor(spreadsheetId: string, credentials: any) {
    this.spreadsheetId = spreadsheetId;
    this.credentials = credentials;
  }

  async getAllVehicles(): Promise<Vehicle[]> {
    // TODO: Implement Google Sheets API integration
    throw new Error('Google Sheets integration not yet implemented');
  }

  async addVehicle(vehicle: InsertVehicle): Promise<Vehicle> {
    // TODO: Implement Google Sheets API integration
    throw new Error('Google Sheets integration not yet implemented');
  }

  async updateVehicle(id: string, updates: Partial<Vehicle>): Promise<void> {
    // TODO: Implement Google Sheets API integration
    throw new Error('Google Sheets integration not yet implemented');
  }

  async removeVehicle(id: string): Promise<void> {
    // TODO: Implement Google Sheets API integration
    throw new Error('Google Sheets integration not yet implemented');
  }

  async getVehiclesByType(type: "make-ready" | "service"): Promise<Vehicle[]> {
    // TODO: Implement Google Sheets API integration
    throw new Error('Google Sheets integration not yet implemented');
  }

  async exportVehicles(): Promise<Vehicle[]> {
    // TODO: Implement Google Sheets API integration
    throw new Error('Google Sheets integration not yet implemented');
  }

  async importVehicles(vehicles: Vehicle[]): Promise<void> {
    // TODO: Implement Google Sheets API integration
    throw new Error('Google Sheets integration not yet implemented');
  }
}

// Storage factory
export function createStorageAdapter(): StorageAdapter {
  if (config.storage.type === 'googleSheets' && config.storage.googleSheets) {
    return new GoogleSheetsAdapter(
      config.storage.googleSheets.spreadsheetId,
      config.storage.googleSheets.credentialsFile
    );
  }
  
  return new LocalStorageAdapter();
}

// Singleton instance
export const storageAdapter = createStorageAdapter();