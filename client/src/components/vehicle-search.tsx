import { useState, useEffect } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Search, Filter, X, Calendar, MapPin, Car, User, Palette } from "lucide-react";
import { getVehicleStatus } from "@/lib/utils";
import type { Vehicle, VehicleStatus } from "@shared/schema";

interface VehicleSearchProps {
  onSearchResults: (vehicles: Vehicle[]) => void;
  allVehicles: Vehicle[];
  vehicleType: "make-ready" | "service";
}

interface SearchFilters {
  text: string;
  status: VehicleStatus | "all";
  make: string;
  year: string;
  color: string;
  salesperson: string;
  isShipping: boolean | null;
}

export function VehicleSearch({ onSearchResults, allVehicles, vehicleType }: VehicleSearchProps) {
  const [filters, setFilters] = useState<SearchFilters>({
    text: "",
    status: "all",
    make: "",
    year: "",
    color: "",
    salesperson: "",
    isShipping: null
  });

  const [showAdvanced, setShowAdvanced] = useState(false);

  // Get unique values for filter dropdowns
  const uniqueMakes = Array.from(new Set(allVehicles.map(v => v.make))).sort();
  const uniqueYears = Array.from(new Set(allVehicles.map(v => v.year.toString()))).sort().reverse();
  const uniqueColors = Array.from(new Set(allVehicles.map(v => v.color))).sort();
  const uniqueSalespeople = Array.from(new Set(allVehicles.map(v => v.salesperson))).sort();

  useEffect(() => {
    let filtered = allVehicles;

    // Text search
    if (filters.text.trim()) {
      const searchLower = filters.text.toLowerCase();
      filtered = filtered.filter(vehicle =>
        vehicle.stockNumber.toLowerCase().includes(searchLower) ||
        vehicle.year.toString().includes(searchLower) ||
        vehicle.make.toLowerCase().includes(searchLower) ||
        vehicle.model.toLowerCase().includes(searchLower) ||
        vehicle.color.toLowerCase().includes(searchLower) ||
        vehicle.salesperson.toLowerCase().includes(searchLower) ||
        (vehicle.notes && vehicle.notes.toLowerCase().includes(searchLower))
      );
    }

    // Status filter
    if (filters.status !== "all") {
      filtered = filtered.filter(vehicle => getVehicleStatus(vehicle) === filters.status);
    }

    // Make filter
    if (filters.make) {
      filtered = filtered.filter(vehicle => vehicle.make === filters.make);
    }

    // Year filter
    if (filters.year) {
      filtered = filtered.filter(vehicle => vehicle.year.toString() === filters.year);
    }

    // Color filter
    if (filters.color) {
      filtered = filtered.filter(vehicle => vehicle.color === filters.color);
    }

    // Salesperson/Location filter
    if (filters.salesperson) {
      filtered = filtered.filter(vehicle => vehicle.salesperson === filters.salesperson);
    }

    // Shipping filter
    if (filters.isShipping !== null) {
      filtered = filtered.filter(vehicle => vehicle.isShipping === filters.isShipping);
    }

    onSearchResults(filtered);
  }, [filters, allVehicles, onSearchResults]);

  const clearFilters = () => {
    setFilters({
      text: "",
      status: "all",
      make: "",
      year: "",
      color: "",
      salesperson: "",
      isShipping: null
    });
  };

  const getActiveFilterCount = () => {
    let count = 0;
    if (filters.text.trim()) count++;
    if (filters.status !== "all") count++;
    if (filters.make) count++;
    if (filters.year) count++;
    if (filters.color) count++;
    if (filters.salesperson) count++;
    if (filters.isShipping !== null) count++;
    return count;
  };

  const activeFilterCount = getActiveFilterCount();

  return (
    <div className="mb-4 space-y-3">
      {/* Main search bar */}
      <div className="flex gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
          <Input
            placeholder="Search vehicles by any field..."
            value={filters.text}
            onChange={(e) => setFilters(prev => ({ ...prev, text: e.target.value }))}
            className="pl-10"
          />
        </div>
        
        {/* Advanced Filter Button */}
        <Popover open={showAdvanced} onOpenChange={setShowAdvanced}>
          <PopoverTrigger asChild>
            <Button variant="outline" className="relative">
              <Filter className="w-4 h-4 mr-2" />
              Filters
              {activeFilterCount > 0 && (
                <Badge variant="secondary" className="ml-2 px-1.5 py-0 text-xs">
                  {activeFilterCount}
                </Badge>
              )}
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-80 p-4" align="end">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h4 className="font-medium">Advanced Filters</h4>
                {activeFilterCount > 0 && (
                  <Button variant="ghost" size="sm" onClick={clearFilters}>
                    <X className="w-4 h-4 mr-1" />
                    Clear All
                  </Button>
                )}
              </div>

              {/* Status Filter */}
              <div className="space-y-2">
                <label className="text-sm font-medium flex items-center">
                  <Calendar className="w-4 h-4 mr-2" />
                  Status
                </label>
                <Select value={filters.status} onValueChange={(value) => setFilters(prev => ({ ...prev, status: value as VehicleStatus | "all" }))}>
                  <SelectTrigger>
                    <SelectValue placeholder="All statuses" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Statuses</SelectItem>
                    {vehicleType === "make-ready" ? (
                      <>
                        <SelectItem value="new">New</SelectItem>
                        <SelectItem value="working">Working</SelectItem>
                        <SelectItem value="warning">Wrap Up</SelectItem>
                        <SelectItem value="overdue">Overdue</SelectItem>
                      </>
                    ) : (
                      <>
                        <SelectItem value="good">Good</SelectItem>
                        <SelectItem value="attention">Attention</SelectItem>
                        <SelectItem value="critical">Critical</SelectItem>
                      </>
                    )}
                  </SelectContent>
                </Select>
              </div>

              {/* Make Filter */}
              <div className="space-y-2">
                <label className="text-sm font-medium flex items-center">
                  <Car className="w-4 h-4 mr-2" />
                  Make
                </label>
                <Select value={filters.make} onValueChange={(value) => setFilters(prev => ({ ...prev, make: value }))}>
                  <SelectTrigger>
                    <SelectValue placeholder="All makes" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">All Makes</SelectItem>
                    {uniqueMakes.map(make => (
                      <SelectItem key={make} value={make}>{make}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Year Filter */}
              <div className="space-y-2">
                <label className="text-sm font-medium">Year</label>
                <Select value={filters.year} onValueChange={(value) => setFilters(prev => ({ ...prev, year: value }))}>
                  <SelectTrigger>
                    <SelectValue placeholder="All years" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">All Years</SelectItem>
                    {uniqueYears.map(year => (
                      <SelectItem key={year} value={year}>{year}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Color Filter */}
              <div className="space-y-2">
                <label className="text-sm font-medium flex items-center">
                  <Palette className="w-4 h-4 mr-2" />
                  Color
                </label>
                <Select value={filters.color} onValueChange={(value) => setFilters(prev => ({ ...prev, color: value }))}>
                  <SelectTrigger>
                    <SelectValue placeholder="All colors" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">All Colors</SelectItem>
                    {uniqueColors.map(color => (
                      <SelectItem key={color} value={color}>{color}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Salesperson/Location Filter */}
              <div className="space-y-2">
                <label className="text-sm font-medium flex items-center">
                  {vehicleType === "service" ? <MapPin className="w-4 h-4 mr-2" /> : <User className="w-4 h-4 mr-2" />}
                  {vehicleType === "service" ? "Location" : "Salesperson"}
                </label>
                <Select value={filters.salesperson} onValueChange={(value) => setFilters(prev => ({ ...prev, salesperson: value }))}>
                  <SelectTrigger>
                    <SelectValue placeholder={`All ${vehicleType === "service" ? "locations" : "salespeople"}`} />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">All {vehicleType === "service" ? "Locations" : "Salespeople"}</SelectItem>
                    {uniqueSalespeople.map(person => (
                      <SelectItem key={person} value={person}>{person}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Shipping Filter */}
              <div className="space-y-2">
                <label className="text-sm font-medium">Shipping Status</label>
                <Select value={filters.isShipping === null ? "all" : filters.isShipping.toString()} onValueChange={(value) => setFilters(prev => ({ ...prev, isShipping: value === "all" ? null : value === "true" }))}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Vehicles</SelectItem>
                    <SelectItem value="true">Shipping Only</SelectItem>
                    <SelectItem value="false">Non-Shipping Only</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </PopoverContent>
        </Popover>
      </div>

      {/* Active filters display */}
      {activeFilterCount > 0 && (
        <div className="flex flex-wrap gap-2">
          {filters.text.trim() && (
            <Badge variant="secondary" className="flex items-center gap-1">
              Search: "{filters.text}"
              <X className="w-3 h-3 cursor-pointer" onClick={() => setFilters(prev => ({ ...prev, text: "" }))} />
            </Badge>
          )}
          {filters.status !== "all" && (
            <Badge variant="secondary" className="flex items-center gap-1">
              Status: {filters.status}
              <X className="w-3 h-3 cursor-pointer" onClick={() => setFilters(prev => ({ ...prev, status: "all" }))} />
            </Badge>
          )}
          {filters.make && (
            <Badge variant="secondary" className="flex items-center gap-1">
              Make: {filters.make}
              <X className="w-3 h-3 cursor-pointer" onClick={() => setFilters(prev => ({ ...prev, make: "" }))} />
            </Badge>
          )}
          {filters.year && (
            <Badge variant="secondary" className="flex items-center gap-1">
              Year: {filters.year}
              <X className="w-3 h-3 cursor-pointer" onClick={() => setFilters(prev => ({ ...prev, year: "" }))} />
            </Badge>
          )}
          {filters.color && (
            <Badge variant="secondary" className="flex items-center gap-1">
              Color: {filters.color}
              <X className="w-3 h-3 cursor-pointer" onClick={() => setFilters(prev => ({ ...prev, color: "" }))} />
            </Badge>
          )}
          {filters.salesperson && (
            <Badge variant="secondary" className="flex items-center gap-1">
              {vehicleType === "service" ? "Location" : "Salesperson"}: {filters.salesperson}
              <X className="w-3 h-3 cursor-pointer" onClick={() => setFilters(prev => ({ ...prev, salesperson: "" }))} />
            </Badge>
          )}
          {filters.isShipping !== null && (
            <Badge variant="secondary" className="flex items-center gap-1">
              {filters.isShipping ? "Shipping" : "Non-Shipping"}
              <X className="w-3 h-3 cursor-pointer" onClick={() => setFilters(prev => ({ ...prev, isShipping: null }))} />
            </Badge>
          )}
        </div>
      )}

      {/* Results count - will be updated by parent component */}
      {activeFilterCount > 0 && (
        <div className="text-sm text-muted-foreground">
          Filters applied: {activeFilterCount}
        </div>
      )}
    </div>
  );
}