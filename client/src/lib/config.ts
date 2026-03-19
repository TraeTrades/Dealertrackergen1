export interface DealershipConfig {
  name: string;
  logo?: string;
  theme: {
    primaryColor: string;
    headerBackground: string;
    headerTextColor: string;
  };
  workflows: {
    makeReady: {
      enabled: boolean;
      displayName: string;
      timeline: {
        newThreshold: number; // minutes
        workingThreshold: number;
        warningThreshold: number;
        labels: {
          new: string;
          working: string;
          warning: string;
          overdue: string;
        };
      };
      salespersonLabel: string;
    };
    service: {
      enabled: boolean;
      displayName: string;
      timeline: {
        goodThreshold: number; // days
        attentionThreshold: number;
        labels: {
          good: string;
          attention: string;
          critical: string;
        };
      };
      locationLabel: string;
    };
  };
  features: {
    textEnlargement: boolean;
    vehicleLogging: boolean;
    timeEditing: boolean;
    advancedSearch: boolean;
    exportCapability: boolean;
  };
  grid: {
    maxVehicles: number;
    showEmptySlots: boolean;
  };
  storage: {
    type: "localStorage" | "googleSheets";
    googleSheets?: {
      spreadsheetId: string;
      credentialsFile: string;
    };
  };
}

// Default CPD configuration
export const defaultConfig: DealershipConfig = {
  name: "CPD Service Board",
  theme: {
    primaryColor: "hsl(0, 0%, 55%)", // Nardo Gray
    headerBackground: "var(--nardo-gray)",
    headerTextColor: "black",
  },
  workflows: {
    makeReady: {
      enabled: true,
      displayName: "Make Ready",
      timeline: {
        newThreshold: 5,
        workingThreshold: 30,
        warningThreshold: 40,
        labels: {
          new: "New",
          working: "Working",
          warning: "Wrap up",
          overdue: "Overdue",
        },
      },
      salespersonLabel: "Salesperson",
    },
    service: {
      enabled: true,
      displayName: "Service",
      timeline: {
        goodThreshold: 4,
        attentionThreshold: 12,
        labels: {
          good: "Good",
          attention: "Attention",
          critical: "Critical",
        },
      },
      locationLabel: "Location",
    },
  },
  features: {
    textEnlargement: true,
    vehicleLogging: true,
    timeEditing: true,
    advancedSearch: true,
    exportCapability: true,
  },
  grid: {
    maxVehicles: 16,
    showEmptySlots: false,
  },
  storage: {
    type: "localStorage",
  },
};

// Load configuration with fallback to default
export function loadConfig(): DealershipConfig {
  try {
    const saved = localStorage.getItem('dealership-config');
    if (saved) {
      const config = JSON.parse(saved);
      // Merge with defaults to ensure all properties exist
      return { ...defaultConfig, ...config };
    }
  } catch (error) {
    console.warn('Failed to load configuration, using defaults:', error);
  }
  return defaultConfig;
}

// Save configuration
export function saveConfig(config: DealershipConfig): void {
  try {
    localStorage.setItem('dealership-config', JSON.stringify(config));
  } catch (error) {
    console.error('Failed to save configuration:', error);
  }
}

// Get current configuration
export const config = loadConfig();

// Utility function for deep merging configurations
function deepMerge(target: any, source: any): any {
  const result = { ...target };
  for (const key in source) {
    if (source[key] && typeof source[key] === 'object' && !Array.isArray(source[key])) {
      result[key] = deepMerge(target[key] || {}, source[key]);
    } else {
      result[key] = source[key];
    }
  }
  return result;
}

// Configuration presets for different dealership types
export const configPresets: Record<string, DealershipConfig> = {
  luxury: deepMerge(defaultConfig, {
    name: "Luxury Auto Service Board",
    theme: {
      primaryColor: "hsl(220, 13%, 18%)",
      headerBackground: "hsl(220, 13%, 18%)",
      headerTextColor: "white",
    },
    workflows: {
      makeReady: {
        timeline: {
          newThreshold: 3,
          workingThreshold: 20,
          warningThreshold: 30,
        },
      },
      service: {
        timeline: {
          goodThreshold: 2,
          attentionThreshold: 7,
        },
      },
    },
  }),
  volume: deepMerge(defaultConfig, {
    name: "Volume Dealer Board",
    theme: {
      primaryColor: "hsl(210, 100%, 50%)",
      headerBackground: "hsl(210, 100%, 50%)",
      headerTextColor: "white",
    },
    grid: {
      maxVehicles: 24,
    },
    workflows: {
      makeReady: {
        timeline: {
          newThreshold: 10,
          workingThreshold: 45,
          warningThreshold: 60,
        },
      },
    },
  }),
  serviceOnly: deepMerge(defaultConfig, {
    name: "Service Center Board",
    workflows: {
      makeReady: {
        enabled: false,
      },
      service: {
        displayName: "Service Bay",
        timeline: {
          goodThreshold: 1,
          attentionThreshold: 3,
          labels: {
            good: "On Time",
            attention: "Behind",
            critical: "Critical",
          },
        },
        locationLabel: "Bay",
      },
    },
  }),
};