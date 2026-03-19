import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertVehicleSchema, InsertVehicle } from "@shared/schema";
import { vehicleStorage } from "@/lib/vehicle-storage";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";

interface AddVehicleModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  defaultType?: "make-ready" | "service";
}

export function AddVehicleModal({ open, onOpenChange, defaultType = "make-ready" }: AddVehicleModalProps) {
  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors, isSubmitting }
  } = useForm<InsertVehicle>({
    resolver: zodResolver(insertVehicleSchema),
    defaultValues: {
      type: defaultType,
      isShipping: false,
      notes: "",
      customDaysAgo: 0,
    }
  });

  const watchedType = watch("type");
  const watchedIsShipping = watch("isShipping");

  const onSubmit = async (data: InsertVehicle) => {
    try {
      vehicleStorage.addVehicle(data);
      
      // Dispatch custom event to notify other components
      window.dispatchEvent(new Event('vehicleUpdate'));
      
      reset();
      onOpenChange(false);
    } catch (error) {
      console.error("Error adding vehicle:", error);
    }
  };

  const handleClose = () => {
    reset();
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="bg-card text-foreground max-w-lg">
        <DialogHeader>
          <DialogTitle className="text-xl font-semibold">Add New Vehicle</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label className="text-sm font-medium text-muted-foreground">Year</Label>
              <Input
                type="number"
                placeholder="2023"
                min={1900}
                max={2030}
                className="form-input"
                {...register("year", { valueAsNumber: true })}
              />
              {errors.year && (
                <p className="text-xs text-destructive mt-1">{errors.year.message}</p>
              )}
            </div>
            <div>
              <Label className="text-sm font-medium text-muted-foreground">Stock Number</Label>
              <Input
                placeholder="A12345"
                className="form-input"
                {...register("stockNumber")}
              />
              {errors.stockNumber && (
                <p className="text-xs text-destructive mt-1">{errors.stockNumber.message}</p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label className="text-sm font-medium text-muted-foreground">Make</Label>
              <Input
                placeholder="Toyota"
                className="form-input"
                {...register("make")}
              />
              {errors.make && (
                <p className="text-xs text-destructive mt-1">{errors.make.message}</p>
              )}
            </div>
            <div>
              <Label className="text-sm font-medium text-muted-foreground">Model</Label>
              <Input
                placeholder="Camry"
                className="form-input"
                {...register("model")}
              />
              {errors.model && (
                <p className="text-xs text-destructive mt-1">{errors.model.message}</p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label className="text-sm font-medium text-muted-foreground">Color</Label>
              <Input
                placeholder="Silver"
                className="form-input"
                {...register("color")}
              />
              {errors.color && (
                <p className="text-xs text-destructive mt-1">{errors.color.message}</p>
              )}
            </div>
            <div>
              <Label className="text-sm font-medium text-muted-foreground">
                {watchedType === "service" ? "Location" : "Salesperson"}
              </Label>
              <Input
                placeholder={watchedType === "service" ? "Shop Bay 3" : "John Smith"}
                className="form-input"
                {...register("salesperson")}
              />
              {errors.salesperson && (
                <p className="text-xs text-destructive mt-1">{errors.salesperson.message}</p>
              )}
            </div>
          </div>

          <div>
            <Label className="text-sm font-medium text-muted-foreground">Type</Label>
            <Select value={watchedType} onValueChange={(value) => setValue("type", value as "make-ready" | "service")}>
              <SelectTrigger className="form-input">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="make-ready">Make Ready</SelectItem>
                <SelectItem value="service">Service</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="flex items-center space-x-3 p-3 bg-background rounded-lg">
            <Checkbox 
              id="shipping-toggle"
              checked={watchedIsShipping}
              onCheckedChange={(checked) => setValue("isShipping", !!checked)}
            />
            <Label htmlFor="shipping-toggle" className="text-sm font-medium text-muted-foreground">
              <i className="fas fa-shipping-fast mr-2 text-[hsl(187,100%,42%)]"></i>
              Mark as Shipping
            </Label>
          </div>

          {watchedType === "service" && (
            <div>
              <Label className="text-sm font-medium text-muted-foreground">Days Ago (Optional)</Label>
              <Input
                type="number"
                placeholder="0"
                min={0}
                step={0.1}
                className="form-input"
                {...register("customDaysAgo", { valueAsNumber: true })}
              />
              <p className="text-xs text-muted-foreground mt-1">
                Set custom days for vehicles already unavailable for some time
              </p>
            </div>
          )}

          <div>
            <Label className="text-sm font-medium text-muted-foreground">Notes</Label>
            <Textarea
              placeholder="Additional notes..."
              className="form-input h-20 resize-none"
              {...register("notes")}
            />
          </div>

          <div className="flex space-x-3 pt-4">
            <Button 
              type="button" 
              variant="outline" 
              className="flex-1"
              onClick={handleClose}
            >
              Cancel
            </Button>
            <Button 
              type="submit" 
              className="flex-1"
              disabled={isSubmitting}
            >
              {isSubmitting ? "Adding..." : "Add Vehicle"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
