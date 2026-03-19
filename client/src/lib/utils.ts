import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";
import { Vehicle, VehicleStatus } from "@shared/schema";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function getVehicleStatus(vehicle: Vehicle): VehicleStatus {
  const now = Date.now();
  const elapsedMinutes = (now - vehicle.checkInTime) / (1000 * 60);
  
  if (vehicle.type === "make-ready") {
    if (elapsedMinutes < 5) return "new";
    if (elapsedMinutes < 30) return "working";
    if (elapsedMinutes < 40) return "warning";
    return "overdue";
  } else {
    // service type - use custom days if set, otherwise calculate from checkInTime
    const elapsedDays = vehicle.customDaysAgo !== undefined 
      ? vehicle.customDaysAgo 
      : elapsedMinutes / (60 * 24);
      
    if (elapsedDays < 4) return "good";
    if (elapsedDays < 12) return "attention";
    return "critical";
  }
}

export function getVehicleTileClass(vehicle: Vehicle): string {
  if (vehicle.isShipping) {
    return "tile-shipping";
  }
  
  const status = getVehicleStatus(vehicle);
  
  switch (status) {
    case "new":
      return "tile-purple flash-new";
    case "working":
    case "good":
      return "tile-green";
    case "warning":
    case "attention":
      return "tile-yellow";
    case "overdue":
      return "tile-red flash-overdue";
    case "critical":
      return "tile-red flash-overdue";
    default:
      return "tile-green";
  }
}

export function getStatusLabel(vehicle: Vehicle): string {
  if (vehicle.isShipping) {
    return "SHIPPING";
  }
  
  const status = getVehicleStatus(vehicle);
  
  switch (status) {
    case "new":
      return "NEW";
    case "working":
      return "WORKING";
    case "warning":
      return "WRAP UP";
    case "overdue":
      return "OVERDUE";
    case "good":
      return "GOOD";
    case "attention":
      return "ATTENTION";
    case "critical":
      return "CRITICAL";
    default:
      return "UNKNOWN";
  }
}

export function getTimeAgo(vehicle: Vehicle): string {
  // For service vehicles with custom days, show custom value
  if (vehicle.type === "service" && vehicle.customDaysAgo !== undefined) {
    const days = vehicle.customDaysAgo;
    return `${Math.floor(days)} day${Math.floor(days) === 1 ? '' : 's'} ago`;
  }
  
  // Otherwise calculate from checkInTime
  const now = Date.now();
  const diff = now - vehicle.checkInTime;
  const minutes = Math.floor(diff / (1000 * 60));
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);

  if (days > 0) {
    return `${days} day${days === 1 ? '' : 's'} ago`;
  } else if (hours > 0) {
    return `${hours} hour${hours === 1 ? '' : 's'} ago`;
  } else {
    return `${minutes} min ago`;
  }
}

export function getStatusIcon(vehicle: Vehicle): string {
  if (vehicle.isShipping) {
    return "fas fa-truck";
  }
  
  const status = getVehicleStatus(vehicle);
  
  switch (status) {
    case "new":
      return "fas fa-clock";
    case "working":
    case "good":
      return vehicle.type === "make-ready" ? "fas fa-wrench" : "fas fa-tools";
    case "warning":
    case "attention":
      return "fas fa-exclamation-triangle";
    case "overdue":
    case "critical":
      return "fas fa-times-circle";
    default:
      return "fas fa-clock";
  }
}
