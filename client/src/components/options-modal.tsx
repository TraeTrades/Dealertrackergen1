import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Download, Type, Clock, Settings } from "lucide-react";
import { vehicleStorage } from "@/lib/vehicle-storage";
import { ConfigModal } from "./config-modal";
import { config, type DealershipConfig } from "@/lib/config";

interface OptionsModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  batchMode?: boolean;
  onBatchModeChange?: (enabled: boolean) => void;
  autoRefresh?: boolean;
  onAutoRefreshChange?: (enabled: boolean) => void;
  soundEnabled?: boolean;
  onSoundEnabledChange?: (enabled: boolean) => void;
}

interface LoggedVehicle {
  id: string;
  stock: string;
  year: string;
  make: string;
  model: string;
  type: "make-ready" | "service";
  removedAt: string;
  status: string;
}

export function OptionsModal({ 
  open, 
  onOpenChange, 
  batchMode = false,
  onBatchModeChange,
  autoRefresh = true,
  onAutoRefreshChange,
  soundEnabled = true,
  onSoundEnabledChange
}: OptionsModalProps) {
  const [largeText, setLargeText] = useState(false);
  const [loggedVehicles, setLoggedVehicles] = useState<LoggedVehicle[]>([]);
  const [showConfig, setShowConfig] = useState(false);
  const [currentConfig, setCurrentConfig] = useState<DealershipConfig>(config);

  useEffect(() => {
    // Load text size preference
    const savedTextSize = localStorage.getItem('cpd-large-text');
    if (savedTextSize === 'true') {
      setLargeText(true);
      document.documentElement.classList.add('large-text');
    }

    // Load logged vehicles
    const logged = localStorage.getItem('cpd-logged-vehicles');
    if (logged) {
      setLoggedVehicles(JSON.parse(logged));
    }
  }, [open]);

  const handleTextSizeChange = (enabled: boolean) => {
    setLargeText(enabled);
    localStorage.setItem('cpd-large-text', enabled.toString());
    
    if (enabled) {
      document.documentElement.classList.add('large-text');
    } else {
      document.documentElement.classList.remove('large-text');
    }
  };

  const exportLoggedVehicles = () => {
    const csvContent = [
      ['Stock Number', 'Year', 'Make', 'Model', 'Type', 'Removed Date', 'Status'],
      ...loggedVehicles.map(vehicle => [
        vehicle.stock,
        vehicle.year,
        vehicle.make,
        vehicle.model,
        vehicle.type,
        new Date(vehicle.removedAt).toLocaleString(),
        vehicle.status
      ])
    ].map(row => row.join(',')).join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `cpd-logged-vehicles-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  const clearLoggedVehicles = () => {
    setLoggedVehicles([]);
    localStorage.removeItem('cpd-logged-vehicles');
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center space-x-2">
            <span>Options</span>
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Dealership Configuration */}
          <div className="space-y-3">
            <div className="flex items-center space-x-2">
              <Settings className="w-4 h-4" />
              <Label className="text-base font-medium">Dealership Configuration</Label>
            </div>
            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <Label className="text-sm">Customize for your dealership</Label>
                <p className="text-xs text-muted-foreground">
                  Branding, workflows, timelines, and features
                </p>
              </div>
              <Button variant="outline" size="sm" onClick={() => setShowConfig(true)}>
                Configure
              </Button>
            </div>
          </div>

          <Separator />

          {/* Text Size Settings */}
          <div className="space-y-3">
            <div className="flex items-center space-x-2">
              <Type className="w-4 h-4" />
              <Label className="text-base font-medium">Display Settings</Label>
            </div>
            <div className="flex items-center justify-between">
              <Label htmlFor="large-text" className="text-sm">Enlarge Text</Label>
              <Switch
                id="large-text"
                checked={largeText}
                onCheckedChange={handleTextSizeChange}
              />
            </div>
          </div>

          <Separator />

          {/* Application Controls */}
          <div className="space-y-3">
            <div className="flex items-center space-x-2">
              <Settings className="w-4 h-4" />
              <Label className="text-base font-medium">Application Controls</Label>
            </div>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <Label htmlFor="auto-refresh" className="text-sm">Auto Refresh</Label>
                  <p className="text-xs text-muted-foreground">
                    Automatically refresh vehicle status every 30 seconds
                  </p>
                </div>
                <Switch
                  id="auto-refresh"
                  checked={autoRefresh}
                  onCheckedChange={onAutoRefreshChange}
                />
              </div>
              
              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <Label htmlFor="sound-alerts" className="text-sm">Sound Alerts</Label>
                  <p className="text-xs text-muted-foreground">
                    Audio notifications for urgent vehicles
                  </p>
                </div>
                <Switch
                  id="sound-alerts"
                  checked={soundEnabled}
                  onCheckedChange={onSoundEnabledChange}
                />
              </div>
              
              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <Label htmlFor="batch-mode" className="text-sm">Batch Mode</Label>
                  <p className="text-xs text-muted-foreground">
                    Select multiple vehicles for bulk operations
                  </p>
                </div>
                <Switch
                  id="batch-mode"
                  checked={batchMode}
                  onCheckedChange={onBatchModeChange}
                />
              </div>
            </div>
          </div>

          <Separator />

          {/* Logged Vehicles */}
          <div className="space-y-3">
            <div className="flex items-center space-x-2">
              <Clock className="w-4 h-4" />
              <Label className="text-base font-medium">Logged Vehicles</Label>
            </div>
            
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">
                  {loggedVehicles.length} vehicles logged
                </span>
                <div className="space-x-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={exportLoggedVehicles}
                    disabled={loggedVehicles.length === 0}
                  >
                    <Download className="w-4 h-4 mr-2" />
                    Export CSV
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={clearLoggedVehicles}
                    disabled={loggedVehicles.length === 0}
                  >
                    Clear Log
                  </Button>
                </div>
              </div>

              {loggedVehicles.length > 0 && (
                <div className="max-h-40 overflow-y-auto border rounded-md">
                  <div className="p-2 space-y-1">
                    {loggedVehicles.slice(-10).reverse().map((vehicle, index) => (
                      <div key={index} className="text-xs p-2 bg-muted rounded flex justify-between">
                        <span>
                          {vehicle.year} {vehicle.make} {vehicle.model} ({vehicle.stock})
                        </span>
                        <span className="text-muted-foreground">
                          {new Date(vehicle.removedAt).toLocaleDateString()} - {vehicle.status}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="flex justify-between">
          <Button variant="ghost" onClick={() => window.open('/more', '_blank')}>
            More
          </Button>
          <Button onClick={() => onOpenChange(false)}>Close</Button>
        </div>

        <ConfigModal
          open={showConfig}
          onOpenChange={setShowConfig}
          currentConfig={currentConfig}
          onConfigUpdate={setCurrentConfig}
        />
      </DialogContent>
    </Dialog>
  );
}