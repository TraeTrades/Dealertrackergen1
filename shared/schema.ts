import { z } from "zod";

export const vehicleSchema = z.object({
  id: z.string(),
  stockNumber: z.string().min(1, "Stock number is required"),
  year: z.number().min(1900).max(2030),
  make: z.string().min(1, "Make is required"),
  model: z.string().min(1, "Model is required"),
  color: z.string().min(1, "Color is required"),
  salesperson: z.string().min(1, "Salesperson is required"),
  notes: z.string().optional(),
  type: z.enum(["make-ready", "service"]),
  isShipping: z.boolean().default(false),
  checkInTime: z.number(), // timestamp
  customDaysAgo: z.number().optional(), // For service vehicles to manually set days ago
  starred: z.boolean().default(false), // High priority flag
});

export const insertVehicleSchema = vehicleSchema.omit({ id: true, checkInTime: true });

export type Vehicle = z.infer<typeof vehicleSchema>;
export type InsertVehicle = z.infer<typeof insertVehicleSchema>;

export type VehicleStatus = "new" | "working" | "warning" | "overdue" | "good" | "attention" | "critical";
