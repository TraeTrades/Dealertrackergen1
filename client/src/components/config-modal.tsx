import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Settings, Palette, Clock, Grid, Database, Download, Upload } from "lucide-react";
import { defaultConfig, saveConfig, configPresets, type DealershipConfig } from "@/lib/config";

interface ConfigModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConfigUpdate: (config: DealershipConfig) => void;
  currentConfig: DealershipConfig;
}

export function ConfigModal({ open, onOpenChange, onConfigUpdate, currentConfig }: ConfigModalProps) {
  const [config, setConfig] = useState<DealershipConfig>(currentConfig);

  useEffect(() => {
    if (open) {
      setConfig(currentConfig);
    }
  }, [open, currentConfig]);

  const handleSave = () => {
    saveConfig(config);
    onConfigUpdate(config);
    onOpenChange(false);
    // Reload page to apply new configuration
    window.location.reload();
  };

  const applyPreset = (presetName: string) => {
    const preset = configPresets[presetName];
    if (preset) {
      setConfig(preset);
    }
  };

  const exportConfig = () => {
    const blob = new Blob([JSON.stringify(config, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${config.name.replace(/\s+/g, '-').toLowerCase()}-config.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const importConfig = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const importedConfig = JSON.parse(e.target?.result as string);
          setConfig({ ...defaultConfig, ...importedConfig });
        } catch (error) {
          console.error('Failed to import configuration:', error);
        }
      };
      reader.readAsText(file);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center space-x-2">
            <Settings className="w-5 h-5" />
            <span>Dealership Configuration</span>
          </DialogTitle>
        </DialogHeader>

        <Tabs defaultValue="general" className="space-y-4">
          <TabsList className="grid grid-cols-5 w-full">
            <TabsTrigger value="general">General</TabsTrigger>
            <TabsTrigger value="workflows">Workflows</TabsTrigger>
            <TabsTrigger value="theme">Theme</TabsTrigger>
            <TabsTrigger value="features">Features</TabsTrigger>
            <TabsTrigger value="presets">Presets</TabsTrigger>
          </TabsList>

          <TabsContent value="general" className="space-y-4">
            <div className="space-y-4">
              <div>
                <Label className="text-sm font-medium">Dealership Name</Label>
                <Input
                  value={config.name}
                  onChange={(e) => setConfig(prev => ({ ...prev, name: e.target.value }))}
                  placeholder="Enter dealership name"
                />
              </div>

              <div>
                <Label className="text-sm font-medium">Maximum Vehicles per Grid</Label>
                <Input
                  type="number"
                  min="4"
                  max="36"
                  value={config.grid.maxVehicles}
                  onChange={(e) => setConfig(prev => ({
                    ...prev,
                    grid: { ...prev.grid, maxVehicles: parseInt(e.target.value) || 16 }
                  }))}
                />
              </div>

              <div className="flex items-center justify-between">
                <Label className="text-sm font-medium">Show Empty Grid Slots</Label>
                <Switch
                  checked={config.grid.showEmptySlots}
                  onCheckedChange={(checked) => setConfig(prev => ({
                    ...prev,
                    grid: { ...prev.grid, showEmptySlots: checked }
                  }))}
                />
              </div>

              <Separator />

              <div className="space-y-2">
                <Label className="text-sm font-medium">Storage Configuration</Label>
                <Select
                  value={config.storage.type}
                  onValueChange={(value) => setConfig(prev => ({
                    ...prev,
                    storage: { ...prev.storage, type: value as "localStorage" | "googleSheets" }
                  }))}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="localStorage">Local Storage (Offline)</SelectItem>
                    <SelectItem value="googleSheets">Google Sheets (Online)</SelectItem>
                  </SelectContent>
                </Select>
                {config.storage.type === "googleSheets" && (
                  <div className="p-3 bg-muted rounded-lg">
                    <p className="text-sm text-muted-foreground">
                      Google Sheets integration requires additional setup. Contact support for configuration.
                    </p>
                  </div>
                )}
              </div>
            </div>
          </TabsContent>

          <TabsContent value="workflows" className="space-y-4">
            <div className="space-y-6">
              {/* Make Ready Workflow */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-medium">Make Ready Workflow</h3>
                  <Switch
                    checked={config.workflows.makeReady.enabled}
                    onCheckedChange={(checked) => setConfig(prev => ({
                      ...prev,
                      workflows: {
                        ...prev.workflows,
                        makeReady: { ...prev.workflows.makeReady, enabled: checked }
                      }
                    }))}
                  />
                </div>

                {config.workflows.makeReady.enabled && (
                  <div className="space-y-3 pl-4 border-l-2 border-border">
                    <div>
                      <Label className="text-sm font-medium">Display Name</Label>
                      <Input
                        value={config.workflows.makeReady.displayName}
                        onChange={(e) => setConfig(prev => ({
                          ...prev,
                          workflows: {
                            ...prev.workflows,
                            makeReady: { ...prev.workflows.makeReady, displayName: e.target.value }
                          }
                        }))}
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label className="text-sm font-medium">New Threshold (minutes)</Label>
                        <Input
                          type="number"
                          value={config.workflows.makeReady.timeline.newThreshold}
                          onChange={(e) => setConfig(prev => ({
                            ...prev,
                            workflows: {
                              ...prev.workflows,
                              makeReady: {
                                ...prev.workflows.makeReady,
                                timeline: {
                                  ...prev.workflows.makeReady.timeline,
                                  newThreshold: parseInt(e.target.value) || 5
                                }
                              }
                            }
                          }))}
                        />
                      </div>
                      <div>
                        <Label className="text-sm font-medium">Working Threshold (minutes)</Label>
                        <Input
                          type="number"
                          value={config.workflows.makeReady.timeline.workingThreshold}
                          onChange={(e) => setConfig(prev => ({
                            ...prev,
                            workflows: {
                              ...prev.workflows,
                              makeReady: {
                                ...prev.workflows.makeReady,
                                timeline: {
                                  ...prev.workflows.makeReady.timeline,
                                  workingThreshold: parseInt(e.target.value) || 30
                                }
                              }
                            }
                          }))}
                        />
                      </div>
                    </div>

                    <div>
                      <Label className="text-sm font-medium">Warning Threshold (minutes)</Label>
                      <Input
                        type="number"
                        value={config.workflows.makeReady.timeline.warningThreshold}
                        onChange={(e) => setConfig(prev => ({
                          ...prev,
                          workflows: {
                            ...prev.workflows,
                            makeReady: {
                              ...prev.workflows.makeReady,
                              timeline: {
                                ...prev.workflows.makeReady.timeline,
                                warningThreshold: parseInt(e.target.value) || 40
                              }
                            }
                          }
                        }))}
                      />
                    </div>
                  </div>
                )}
              </div>

              <Separator />

              {/* Service Workflow */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-medium">Service Workflow</h3>
                  <Switch
                    checked={config.workflows.service.enabled}
                    onCheckedChange={(checked) => setConfig(prev => ({
                      ...prev,
                      workflows: {
                        ...prev.workflows,
                        service: { ...prev.workflows.service, enabled: checked }
                      }
                    }))}
                  />
                </div>

                {config.workflows.service.enabled && (
                  <div className="space-y-3 pl-4 border-l-2 border-border">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label className="text-sm font-medium">Good Threshold (days)</Label>
                        <Input
                          type="number"
                          value={config.workflows.service.timeline.goodThreshold}
                          onChange={(e) => setConfig(prev => ({
                            ...prev,
                            workflows: {
                              ...prev.workflows,
                              service: {
                                ...prev.workflows.service,
                                timeline: {
                                  ...prev.workflows.service.timeline,
                                  goodThreshold: parseInt(e.target.value) || 4
                                }
                              }
                            }
                          }))}
                        />
                      </div>
                      <div>
                        <Label className="text-sm font-medium">Attention Threshold (days)</Label>
                        <Input
                          type="number"
                          value={config.workflows.service.timeline.attentionThreshold}
                          onChange={(e) => setConfig(prev => ({
                            ...prev,
                            workflows: {
                              ...prev.workflows,
                              service: {
                                ...prev.workflows.service,
                                timeline: {
                                  ...prev.workflows.service.timeline,
                                  attentionThreshold: parseInt(e.target.value) || 12
                                }
                              }
                            }
                          }))}
                        />
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </TabsContent>

          <TabsContent value="theme" className="space-y-4">
            <div className="space-y-4">
              <div>
                <Label className="text-sm font-medium">Header Background Color</Label>
                <Input
                  value={config.theme.headerBackground}
                  onChange={(e) => setConfig(prev => ({
                    ...prev,
                    theme: { ...prev.theme, headerBackground: e.target.value }
                  }))}
                  placeholder="CSS color value"
                />
              </div>

              <div>
                <Label className="text-sm font-medium">Header Text Color</Label>
                <Input
                  value={config.theme.headerTextColor}
                  onChange={(e) => setConfig(prev => ({
                    ...prev,
                    theme: { ...prev.theme, headerTextColor: e.target.value }
                  }))}
                  placeholder="CSS color value"
                />
              </div>

              <div>
                <Label className="text-sm font-medium">Primary Color</Label>
                <Input
                  value={config.theme.primaryColor}
                  onChange={(e) => setConfig(prev => ({
                    ...prev,
                    theme: { ...prev.theme, primaryColor: e.target.value }
                  }))}
                  placeholder="CSS color value"
                />
              </div>
            </div>
          </TabsContent>

          <TabsContent value="features" className="space-y-4">
            <div className="space-y-4">
              {Object.entries(config.features).map(([key, value]) => (
                <div key={key} className="flex items-center justify-between">
                  <Label className="text-sm font-medium capitalize">
                    {key.replace(/([A-Z])/g, ' $1').toLowerCase()}
                  </Label>
                  <Switch
                    checked={value}
                    onCheckedChange={(checked) => setConfig(prev => ({
                      ...prev,
                      features: { ...prev.features, [key]: checked }
                    }))}
                  />
                </div>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="presets" className="space-y-4">
            <div className="space-y-4">
              <div className="space-y-2">
                <Label className="text-sm font-medium">Configuration Presets</Label>
                <p className="text-sm text-muted-foreground">
                  Quick setup templates for different dealership types
                </p>
              </div>

              <div className="grid grid-cols-1 gap-4">
                {Object.entries(configPresets).map(([key, preset]) => (
                  <div key={key} className="border rounded-lg p-4 space-y-2">
                    <div className="flex items-center justify-between">
                      <h3 className="font-medium">{preset.name}</h3>
                      <Button variant="outline" size="sm" onClick={() => applyPreset(key)}>
                        Apply
                      </Button>
                    </div>
                    <div className="text-sm text-muted-foreground">
                      {key === 'luxury' && 'Optimized for luxury dealerships with faster timelines'}
                      {key === 'volume' && 'Designed for high-volume dealers with extended timelines'}
                      {key === 'serviceOnly' && 'Service-only configuration with no make ready workflow'}
                    </div>
                  </div>
                ))}
              </div>

              <Separator />

              <div className="space-y-2">
                <Label className="text-sm font-medium">Import/Export Configuration</Label>
                <div className="flex gap-2">
                  <Button variant="outline" onClick={exportConfig}>
                    <Download className="w-4 h-4 mr-2" />
                    Export Config
                  </Button>
                  <div className="relative">
                    <input
                      type="file"
                      accept=".json"
                      onChange={importConfig}
                      className="absolute inset-0 opacity-0 cursor-pointer"
                    />
                    <Button variant="outline">
                      <Upload className="w-4 h-4 mr-2" />
                      Import Config
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          </TabsContent>
        </Tabs>

        <div className="flex justify-between pt-4">
          <Button variant="outline" onClick={() => setConfig(defaultConfig)}>
            Reset to Default
          </Button>
          <div className="space-x-2">
            <Button variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button onClick={handleSave}>
              Save & Apply
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}