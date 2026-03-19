import { useState, useEffect } from "react";
import { VehicleGrid } from "@/components/vehicle-grid";
import { AddVehicleModal } from "@/components/add-vehicle-modal";
import { OptionsModal } from "@/components/options-modal";
import { Button } from "@/components/ui/button";
import { Settings, Star, RotateCcw, Volume2, VolumeX } from "lucide-react";
import { Vehicle } from "@shared/schema";
import { vehicleStorage } from "@/lib/vehicle-storage";

export default function MakeReady() {
  const [showModal, setShowModal] = useState(false);
  const [showOptions, setShowOptions] = useState(false);
  const [allVehicles, setAllVehicles] = useState<Vehicle[]>([]);
  const [selectedVehicles, setSelectedVehicles] = useState<Set<string>>(new Set());
  const [batchMode, setBatchMode] = useState(false);
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [soundEnabled, setSoundEnabled] = useState(true);

  useEffect(() => {
    const loadVehicles = () => {
      const vehicles = vehicleStorage.getVehiclesByType("make-ready");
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
      const vehicles = vehicleStorage.getVehiclesByType("make-ready");
      setAllVehicles(vehicles);
    }, 30000); // 30 seconds

    return () => clearInterval(interval);
  }, [autoRefresh]);

  // Sound alerts for urgent vehicles
  useEffect(() => {
    if (!soundEnabled) return;

    const checkForUrgentVehicles = () => {
      const urgentVehicles = allVehicles.filter(vehicle => {
        const now = Date.now();
        const timeDiff = now - vehicle.checkInTime;
        const minutesAgo = Math.floor(timeDiff / (1000 * 60));
        return minutesAgo > 40; // Overdue vehicles
      });

      if (urgentVehicles.length > 0) {
        playAlertSound();
      }
    };

    const interval = setInterval(checkForUrgentVehicles, 60000); // Check every minute
    return () => clearInterval(interval);
  }, [allVehicles, soundEnabled]);

  const playAlertSound = () => {
    // Create a simple alert sound using Web Audio API
    try {
      const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
      const oscillator = audioContext.createOscillator();
      const gainNode = audioContext.createGain();
      
      oscillator.connect(gainNode);
      gainNode.connect(audioContext.destination);
      
      oscillator.frequency.setValueAtTime(800, audioContext.currentTime);
      oscillator.frequency.setValueAtTime(600, audioContext.currentTime + 0.1);
      oscillator.frequency.setValueAtTime(800, audioContext.currentTime + 0.2);
      
      gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.3);
      
      oscillator.start(audioContext.currentTime);
      oscillator.stop(audioContext.currentTime + 0.3);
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
      {/* Batch Controls Bar - Only show when batch mode is active */}
      {batchMode && (
        <div className="p-4 lg:p-6 xl:p-8">
          <div className="flex items-center justify-center gap-2">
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
        </div>
      )}

      <VehicleGrid 
        type="make-ready" 
        onAddVehicle={() => setShowModal(true)}
        batchMode={batchMode}
        selectedVehicles={selectedVehicles}
        onVehicleSelect={toggleVehicleSelection}
        onVehicleStar={toggleVehicleStar}
      />

      {/* Legend at bottom */}
      <div className="fixed bottom-20 left-1/2 transform -translate-x-1/2 z-10">
        <div className="bg-card border border-border rounded-lg px-4 py-2 shadow-lg">
          <div className="text-sm lg:text-base text-muted-foreground">
            <div className="hidden lg:block">
              Timeline: <span className="text-[hsl(291,64%,42%)] font-medium">New (&lt;5min)</span> → 
              <span className="text-[hsl(122,39%,49%)] font-medium"> Working (5-30min)</span> → 
              <span className="text-[hsl(36,77%,49%)] font-medium"> Wrap up (30-40min)</span> → 
              <span className="text-[hsl(4,90%,58%)] font-medium"> Overdue (&gt;40min)</span>
            </div>
            <div className="lg:hidden">
              <span className="text-[hsl(291,64%,42%)]">●</span> New 
              <span className="text-[hsl(122,39%,49%)]">●</span> Working 
              <span className="text-[hsl(36,77%,49%)]">●</span> Wrap up 
              <span className="text-[hsl(4,90%,58%)]">●</span> Overdue
            </div>
          </div>
        </div>
      </div>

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
        defaultType="make-ready"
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
