import { useState, useEffect } from "react";
import { VehicleGrid } from "@/components/vehicle-grid";
import { AddVehicleModal } from "@/components/add-vehicle-modal";
import { OptionsModal } from "@/components/options-modal";
import { Button } from "@/components/ui/button";
import { Settings, Star, RotateCcw, Volume2, VolumeX } from "lucide-react";
import { Vehicle } from "@shared/schema";
import { vehicleStorage } from "@/lib/vehicle-storage";

export default function Service() {
  const [showModal, setShowModal] = useState(false);
  const [showOptions, setShowOptions] = useState(false);
  const [allVehicles, setAllVehicles] = useState<Vehicle[]>([]);
  const [selectedVehicles, setSelectedVehicles] = useState<Set<string>>(new Set());
  const [batchMode, setBatchMode] = useState(false);
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [soundEnabled, setSoundEnabled] = useState(true);

  useEffect(() => {
    const loadVehicles = () => {
      const vehicles = vehicleStorage.getVehiclesByType("service");
      setAllVehicles(vehicles);
    };

    loadVehicles();
    
    // Listen for vehicle updates
    const handleVehicleUpdate = () => loadVehicles();
    window.addEventListener('vehicleUpdate', handleVehicleUpdate);
    
    return () => window.removeEventListener('vehicleUpdate', handleVehicleUpdate);
  }, []);

  // Auto-refresh functionality
  useEffect(() => {
    if (!autoRefresh) return;

    const interval = setInterval(() => {
      const vehicles = vehicleStorage.getVehiclesByType("service");
      setAllVehicles(vehicles);
    }, 30000); // 30 seconds

    return () => clearInterval(interval);
  }, [autoRefresh]);

  // Sound alerts for critical service vehicles
  useEffect(() => {
    if (!soundEnabled) return;

    const checkForCriticalVehicles = () => {
      const criticalVehicles = allVehicles.filter(vehicle => {
        const now = Date.now();
        const timeDiff = now - vehicle.checkInTime;
        const daysAgo = vehicle.customDaysAgo || Math.floor(timeDiff / (1000 * 60 * 60 * 24));
        return daysAgo > 12; // Critical service vehicles
      });

      if (criticalVehicles.length > 0) {
        playAlertSound();
      }
    };

    const interval = setInterval(checkForCriticalVehicles, 300000); // Check every 5 minutes
    return () => clearInterval(interval);
  }, [allVehicles, soundEnabled]);

  const playAlertSound = () => {
    try {
      const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
      const oscillator = audioContext.createOscillator();
      const gainNode = audioContext.createGain();
      
      oscillator.connect(gainNode);
      gainNode.connect(audioContext.destination);
      
      oscillator.frequency.setValueAtTime(600, audioContext.currentTime);
      oscillator.frequency.setValueAtTime(800, audioContext.currentTime + 0.15);
      oscillator.frequency.setValueAtTime(600, audioContext.currentTime + 0.3);
      
      gainNode.gain.setValueAtTime(0.2, audioContext.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.45);
      
      oscillator.start(audioContext.currentTime);
      oscillator.stop(audioContext.currentTime + 0.45);
    } catch (error) {
      console.warn('Audio alert failed:', error);
    }
  };

  const toggleVehicleSelection = (vehicleId: string) => {
    setSelectedVehicles(prev => {
      const newSet = new Set(prev);
      if (newSet.has(vehicleId)) {
        newSet.delete(vehicleId);
      } else {
        newSet.add(vehicleId);
      }
      return newSet;
    });
  };

  const toggleVehicleStar = (vehicleId: string) => {
    const vehicle = allVehicles.find(v => v.id === vehicleId);
    if (vehicle) {
      vehicleStorage.updateVehicle(vehicleId, { starred: !vehicle.starred });
    }
  };

  const batchCompleteVehicles = () => {
    selectedVehicles.forEach(id => {
      vehicleStorage.removeVehicle(id);
    });
    setSelectedVehicles(new Set());
    setBatchMode(false);
  };

  const clearBatchSelection = () => {
    setSelectedVehicles(new Set());
    setBatchMode(false);
  };

  return (
    <>
      <div className="p-4 lg:p-6 xl:p-8">
        <div className="flex items-center justify-between mb-4 lg:mb-6">
          <h2 className="text-xl lg:text-2xl xl:text-3xl font-semibold">Service Dashboard</h2>
          <div className="text-sm lg:text-base xl:text-lg text-muted-foreground">
            <div className="hidden lg:block">
              Timeline: <span className="text-[hsl(122,39%,49%)] font-medium">Good (&lt;4 days)</span> → 
              <span className="text-[hsl(36,77%,49%)] font-medium"> Attention (4-12 days)</span> → 
              <span className="text-[hsl(4,90%,58%)] font-medium"> Critical (&gt;12 days)</span>
              <span className="text-xs ml-3 opacity-70">• Click time to edit</span>
            </div>
            <div className="lg:hidden">
              <span className="text-[hsl(122,39%,49%)]">●</span> Good 
              <span className="text-[hsl(36,77%,49%)]">●</span> Attention 
              <span className="text-[hsl(4,90%,58%)]">●</span> Critical
            </div>
          </div>
        </div>

        {/* Batch Controls Bar - Only show when batch mode is active */}
        {batchMode && (
          <div className="flex items-center justify-center gap-2 mb-4">
            <span className="text-sm text-muted-foreground">Batch Mode Active</span>
            {selectedVehicles.size > 0 && (
              <>
                <Button
                  variant="destructive"
                  onClick={batchCompleteVehicles}
                  size="sm"
                >
                  Complete {selectedVehicles.size} Vehicle{selectedVehicles.size > 1 ? 's' : ''}
                </Button>
                <Button
                  variant="ghost"
                  onClick={clearBatchSelection}
                  size="sm"
                >
                  Clear Selection
                </Button>
              </>
            )}
            <Button
              variant="outline"
              onClick={() => setBatchMode(false)}
              size="sm"
            >
              Exit Batch
            </Button>
          </div>
        )}
      </div>

      <VehicleGrid 
        type="service" 
        onAddVehicle={() => setShowModal(true)}
        batchMode={batchMode}
        selectedVehicles={selectedVehicles}
        onVehicleSelect={toggleVehicleSelection}
        onVehicleStar={toggleVehicleStar}
      />

      {/* Options Button - Lower Left */}
      <Button
        className="fixed bottom-4 left-4 z-50 bg-card border border-border hover:bg-muted"
        onClick={() => setShowOptions(true)}
        size="icon"
      >
        <Settings className="w-5 h-5" />
      </Button>

      <AddVehicleModal 
        open={showModal} 
        onOpenChange={setShowModal}
        defaultType="service"
      />

      <OptionsModal 
        open={showOptions} 
        onOpenChange={setShowOptions}
        batchMode={batchMode}
        onBatchModeChange={setBatchMode}
        autoRefresh={autoRefresh}
        onAutoRefreshChange={setAutoRefresh}
        soundEnabled={soundEnabled}
        onSoundEnabledChange={setSoundEnabled}
      />
    </>
  );
}
