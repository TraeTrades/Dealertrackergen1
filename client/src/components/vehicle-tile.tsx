import { useState, useEffect } from "react";
import { Vehicle } from "@shared/schema";
import { getVehicleTileClass, getStatusLabel, getTimeAgo, getStatusIcon } from "@/lib/utils";
import { vehicleStorage } from "@/lib/vehicle-storage";
import { Star, Check, Edit, Trash2, Save, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface VehicleTileProps {
  vehicle: Vehicle;
  onRemove: (id: string) => void;
  batchMode?: boolean;
  isSelected?: boolean;
  onSelect?: (vehicleId: string) => void;
  onStar?: (vehicleId: string) => void;
}

export function VehicleTile({ 
  vehicle, 
  onRemove, 
  batchMode = false, 
  isSelected = false, 
  onSelect, 
  onStar 
}: VehicleTileProps) {
  const [isEditingTime, setIsEditingTime] = useState(false);
  const [tempDays, setTempDays] = useState(vehicle.customDaysAgo?.toString() || "0");
  const [isEditing, setIsEditing] = useState(false);
  const [isFlipped, setIsFlipped] = useState(false);
  const [editForm, setEditForm] = useState({
    stockNumber: vehicle.stockNumber,
    year: vehicle.year.toString(),
    make: vehicle.make,
    model: vehicle.model,
    color: vehicle.color,
    salesperson: vehicle.salesperson,
    notes: vehicle.notes || "",
    isShipping: vehicle.isShipping
  });
  
  const tileClass = getVehicleTileClass(vehicle);
  const statusLabel = getStatusLabel(vehicle);
  const timeAgo = getTimeAgo(vehicle);
  const statusIcon = getStatusIcon(vehicle);
  
  // Auto-flip effect to show notes occasionally
  useEffect(() => {
    if (vehicle.notes && vehicle.notes.trim() !== "") {
      const flipInterval = setInterval(() => {
        setIsFlipped(true);
        setTimeout(() => setIsFlipped(false), 3000); // Show notes for 3 seconds
      }, 15000); // Flip every 15 seconds
      
      return () => clearInterval(flipInterval);
    }
  }, [vehicle.notes]);

  const handleClick = (e: React.MouseEvent) => {
    // Don't trigger actions if clicking on edit controls, time edit area, star, or batch checkbox
    if (isEditing || isEditingTime || (e.target as HTMLElement).closest('.time-edit-area, .star-button, .batch-checkbox, .edit-controls, .edit-form')) {
      return;
    }
    
    if (batchMode) {
      onSelect?.(vehicle.id);
    } else {
      if (confirm(`Mark vehicle ${vehicle.stockNumber} as complete?`)) {
        onRemove(vehicle.id);
      }
    }
  };

  const handleStarClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    onStar?.(vehicle.id);
  };

  const handleSelectClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    onSelect?.(vehicle.id);
  };

  const handleEditClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsEditing(true);
  };

  const handleDeleteClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (confirm(`Are you sure you want to delete vehicle ${vehicle.stockNumber}? This action cannot be undone.`)) {
      onRemove(vehicle.id);
    }
  };

  const handleSaveEdit = (e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      const updatedVehicle = {
        ...vehicle,
        stockNumber: editForm.stockNumber.trim(),
        year: parseInt(editForm.year),
        make: editForm.make.trim(),
        model: editForm.model.trim(),
        color: editForm.color.trim(),
        salesperson: editForm.salesperson.trim(),
        notes: editForm.notes.trim(),
        isShipping: editForm.isShipping
      };
      
      vehicleStorage.updateVehicle(vehicle.id, updatedVehicle);
      setIsEditing(false);
      window.dispatchEvent(new Event('vehicleUpdate'));
    } catch (error) {
      console.error('Error updating vehicle:', error);
      alert('Error updating vehicle. Please check your inputs.');
    }
  };

  const handleCancelEdit = (e: React.MouseEvent) => {
    e.stopPropagation();
    setEditForm({
      stockNumber: vehicle.stockNumber,
      year: vehicle.year.toString(),
      make: vehicle.make,
      model: vehicle.model,
      color: vehicle.color,
      salesperson: vehicle.salesperson,
      notes: vehicle.notes || "",
      isShipping: vehicle.isShipping
    });
    setIsEditing(false);
  };

  const handleTimeClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (vehicle.type === "service") {
      setIsEditingTime(true);
    }
  };

  const handleTimeSubmit = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      const days = parseFloat(tempDays) || 0;
      vehicleStorage.updateVehicle(vehicle.id, { customDaysAgo: days });
      setIsEditingTime(false);
      window.dispatchEvent(new Event('vehicleUpdate'));
    }
    if (e.key === "Escape") {
      setTempDays(vehicle.customDaysAgo?.toString() || "0");
      setIsEditingTime(false);
    }
  };

  const handleTimeBlur = () => {
    const days = parseFloat(tempDays) || 0;
    vehicleStorage.updateVehicle(vehicle.id, { customDaysAgo: days });
    setIsEditingTime(false);
    window.dispatchEvent(new Event('vehicleUpdate'));
  };

  return (
    <div 
      className={`vehicle-tile ${tileClass} text-white p-4 flex flex-col justify-between relative cursor-pointer ${isSelected ? 'ring-2 ring-blue-400' : ''}`}
      onClick={handleClick}
    >
      {/* Batch Selection Checkbox */}
      {batchMode && (
        <div className="absolute top-2 left-2 batch-checkbox">
          <Button
            size="sm"
            variant={isSelected ? "default" : "secondary"}
            onClick={handleSelectClick}
            className="w-6 h-6 p-0 rounded-full"
          >
            {isSelected && <Check className="w-3 h-3" />}
          </Button>
        </div>
      )}

      {/* Star Button */}
      {!batchMode && !isEditing && (
        <div className="absolute top-2 left-2 star-button">
          <Button
            size="sm"
            variant="ghost"
            onClick={handleStarClick}
            className={`w-6 h-6 p-0 rounded-full hover:bg-white hover:bg-opacity-20 ${vehicle.starred ? 'text-yellow-400' : 'text-white opacity-50'}`}
          >
            <Star className={`w-3 h-3 ${vehicle.starred ? 'fill-current' : ''}`} />
          </Button>
        </div>
      )}

      {/* Shipping Badge - Positioned to avoid conflicts */}
      {vehicle.isShipping && !isEditing && (
        <div className="absolute top-2 right-2">
          <div className="shipping-badge text-xs px-2 py-1 rounded-full bg-blue-600 text-white font-medium">
            SHIPPING
          </div>
        </div>
      )}

      {/* Edit Controls - Positioned below shipping if present */}
      {!batchMode && !isEditing && (
        <div className={`absolute ${vehicle.isShipping ? 'top-10' : 'top-2'} right-2 edit-controls flex gap-1`}>
          <Button
            size="sm"
            variant="ghost"
            onClick={handleEditClick}
            className="w-6 h-6 p-0 rounded-full hover:bg-white hover:bg-opacity-20 text-white opacity-70 hover:opacity-100"
          >
            <Edit className="w-3 h-3" />
          </Button>
          <Button
            size="sm"
            variant="ghost"
            onClick={handleDeleteClick}
            className="w-6 h-6 p-0 rounded-full hover:bg-white hover:bg-opacity-20 text-red-400 opacity-70 hover:opacity-100"
          >
            <Trash2 className="w-3 h-3" />
          </Button>
        </div>
      )}

      {/* Edit Mode Controls */}
      {isEditing && (
        <div className="absolute top-2 right-2 edit-controls flex gap-1">
          <Button
            size="sm"
            variant="ghost"
            onClick={handleSaveEdit}
            className="w-6 h-6 p-0 rounded-full hover:bg-white hover:bg-opacity-20 text-green-400 opacity-80 hover:opacity-100"
          >
            <Save className="w-3 h-3" />
          </Button>
          <Button
            size="sm"
            variant="ghost"
            onClick={handleCancelEdit}
            className="w-6 h-6 p-0 rounded-full hover:bg-white hover:bg-opacity-20 text-red-400 opacity-80 hover:opacity-100"
          >
            <X className="w-3 h-3" />
          </Button>
        </div>
      )}
      
      {isEditing ? (
        /* Edit Form */
        <div className="edit-form space-y-2">
          <Input
            value={editForm.stockNumber}
            onChange={(e) => setEditForm(prev => ({ ...prev, stockNumber: e.target.value }))}
            placeholder="Stock Number"
            className="text-xs h-6 bg-white bg-opacity-20 text-white border-white border-opacity-30 placeholder:text-white placeholder:opacity-50"
          />
          <div className="flex gap-1">
            <Input
              value={editForm.year}
              onChange={(e) => setEditForm(prev => ({ ...prev, year: e.target.value }))}
              placeholder="Year"
              className="text-xs h-6 bg-white bg-opacity-20 text-white border-white border-opacity-30 placeholder:text-white placeholder:opacity-50"
            />
            <Input
              value={editForm.model}
              onChange={(e) => setEditForm(prev => ({ ...prev, model: e.target.value }))}
              placeholder="Model"
              className="text-xs h-6 bg-white bg-opacity-20 text-white border-white border-opacity-30 placeholder:text-white placeholder:opacity-50"
            />
          </div>
          <div className="flex gap-1">
            <Input
              value={editForm.make}
              onChange={(e) => setEditForm(prev => ({ ...prev, make: e.target.value }))}
              placeholder="Make"
              className="text-xs h-6 bg-white bg-opacity-20 text-white border-white border-opacity-30 placeholder:text-white placeholder:opacity-50"
            />
            <Input
              value={editForm.color}
              onChange={(e) => setEditForm(prev => ({ ...prev, color: e.target.value }))}
              placeholder="Color"
              className="text-xs h-6 bg-white bg-opacity-20 text-white border-white border-opacity-30 placeholder:text-white placeholder:opacity-50"
            />
          </div>
          <Input
            value={editForm.salesperson}
            onChange={(e) => setEditForm(prev => ({ ...prev, salesperson: e.target.value }))}
            placeholder={vehicle.type === "service" ? "Location" : "Salesperson"}
            className="text-xs h-6 bg-white bg-opacity-20 text-white border-white border-opacity-30 placeholder:text-white placeholder:opacity-50"
          />
          <Input
            value={editForm.notes}
            onChange={(e) => setEditForm(prev => ({ ...prev, notes: e.target.value }))}
            placeholder="Notes"
            className="text-xs h-6 bg-white bg-opacity-20 text-white border-white border-opacity-30 placeholder:text-white placeholder:opacity-50"
          />
          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={editForm.isShipping}
              onChange={(e) => setEditForm(prev => ({ ...prev, isShipping: e.target.checked }))}
              className="w-3 h-3"
            />
            <span className="text-xs opacity-90">Shipping</span>
          </div>
        </div>
      ) : (
        /* Normal Display with Flip Animation */
        <div className={`flip-container ${isFlipped ? 'flipped' : ''}`}>
          {/* Front Side */}
          <div className="flip-front">
            <div className="mb-3">
              <span className="text-xs font-medium opacity-90">
                STOCK #{vehicle.stockNumber}
              </span>
            </div>
            
            <h3 className="font-semibold text-lg mb-1">
              {vehicle.year} {vehicle.model}
            </h3>
            <p className="text-sm opacity-90 mb-2">
              {vehicle.make} • {vehicle.color}
            </p>
          </div>

          {/* Back Side - Notes */}
          <div className="flip-back">
            <div className="mb-3">
              <span className="text-xs font-medium opacity-90">
                NOTES
              </span>
            </div>
            
            <div className="text-sm leading-relaxed">
              {vehicle.notes || "No notes available"}
            </div>
          </div>
        </div>
      )}
      
      {!isEditing && (
        <div className="mt-auto space-y-2">
          <div className="text-xs opacity-90">
            <div className="font-medium">
              {vehicle.type === "service" ? "Location" : "Salesperson"}: {vehicle.salesperson}
            </div>
          </div>
          
          <div className="flex items-center justify-between mt-3">
            <span className="text-sm font-bold bg-white bg-opacity-30 px-3 py-1 rounded-full">
              {statusLabel}
            </span>
            
            {/* Time Display - Bottom Right */}
            <div className="time-edit-area" onClick={handleTimeClick}>
              {isEditingTime && vehicle.type === "service" ? (
                <input
                  type="number"
                  value={tempDays}
                  onChange={(e) => setTempDays(e.target.value)}
                  onKeyDown={handleTimeSubmit}
                  onBlur={handleTimeBlur}
                  className="w-12 bg-white bg-opacity-30 text-white text-xs rounded px-1 py-1 outline-none text-center font-bold"
                  autoFocus
                  step="0.1"
                  min="0"
                />
              ) : (
                <div className={`text-xs font-bold bg-white bg-opacity-20 px-2 py-1 rounded ${vehicle.type === "service" ? "cursor-pointer hover:bg-opacity-30" : ""}`}>
                  {timeAgo}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

interface AddTileProps {
  onClick: () => void;
}

export function AddTile({ onClick }: AddTileProps) {
  return (
    <div 
      className="vehicle-tile bg-muted border-2 border-dashed border-border p-4 flex items-center justify-center cursor-pointer hover:bg-muted/80 transition-colors"
      onClick={onClick}
    >
      <div className="text-center text-muted-foreground">
        <i className="fas fa-plus text-3xl mb-2"></i>
        <p className="text-sm font-medium">Add Vehicle</p>
      </div>
    </div>
  );
}
