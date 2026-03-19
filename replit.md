# CPD Service Board

## Overview

This is a full-stack web application for managing dealership vehicle inventory with two main workflows: Make Ready and Service. The application provides real-time tracking of vehicles with time-based visual indicators and offline-first functionality using local storage.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Build Tool**: Vite for development and production builds
- **Routing**: Wouter for client-side routing
- **UI Framework**: shadcn/ui components with Radix UI primitives
- **Styling**: Tailwind CSS with custom CSS variables for theming
- **State Management**: React Query for server state, local React state for UI
- **Form Handling**: React Hook Form with Zod validation

### Backend Architecture
- **Runtime**: Node.js with Express.js server
- **Database**: PostgreSQL with Drizzle ORM (configured but not actively used)
- **Database Provider**: Neon Database (serverless PostgreSQL)
- **Session Management**: express-session with connect-pg-simple for PostgreSQL sessions
- **Data Storage**: Currently using in-memory storage with fallback to localStorage for persistence

### Key Design Decisions

**Problem**: Need for offline-first functionality in a dealership environment
**Solution**: Implemented dual storage approach with localStorage as primary and future database integration
**Rationale**: Dealerships may have unreliable internet, so local storage ensures the app works offline

**Problem**: Real-time visual feedback for time-sensitive operations
**Solution**: Time-based color coding system with automatic updates every 30 seconds
**Rationale**: Visual indicators help staff quickly identify priorities without checking timestamps

**Problem**: Mobile-first design for shop floor usage
**Solution**: Bottom navigation, touch-friendly tiles, and responsive grid layout
**Rationale**: Staff primarily use tablets/phones while working on vehicles

**Problem**: Multi-dealer customization and scalability
**Solution**: Configuration-driven architecture with modular storage adapters
**Rationale**: Enables product offering to multiple dealers with custom branding, workflows, and online/offline storage options

## Key Components

### Data Storage Layer
- `VehicleStorage` class manages localStorage operations
- Singleton pattern ensures data consistency across components
- Custom events for cross-component communication
- Memory fallback with interface for future database integration

### Vehicle Management
- Time-based status calculation for Make Ready (minutes) and Service (days)
- Color-coded tiles: Purple (new), Green (working/good), Yellow (warning/attention), Red (overdue/critical)
- Special shipping status with distinct blue indicator
- Automatic refresh every 30 seconds to update time-based colors

### UI Architecture
- Grid-based layout with 4x4 vehicle tiles
- Modal forms for adding vehicles with type-specific defaults
- Bottom navigation for main workflow switching
- Header with real-time clock and offline status indicator

## Data Flow

1. **Vehicle Creation**: Form submission → VehicleStorage → localStorage → UI update via custom events
2. **Vehicle Display**: Component mount → localStorage read → status calculation → render with appropriate colors
3. **Vehicle Completion**: Tile click → confirmation → removal from storage → UI refresh
4. **Real-time Updates**: 30-second interval → recalculate statuses → re-render tiles with updated colors

## External Dependencies

### UI and Styling
- **shadcn/ui**: Complete component library with accessibility features
- **Radix UI**: Headless UI primitives for complex components
- **Tailwind CSS**: Utility-first CSS framework
- **Lucide React**: Icon library

### Data and Forms
- **React Hook Form**: Form state management and validation
- **Zod**: Runtime type validation and schema definition
- **React Query**: Server state management and caching

### Database (Configured)
- **Drizzle ORM**: Type-safe database toolkit
- **Neon Database**: Serverless PostgreSQL provider
- **connect-pg-simple**: PostgreSQL session store

### Development Tools
- **Vite**: Fast build tool with HMR
- **TypeScript**: Type safety and developer experience
- **ESBuild**: Fast JavaScript bundler for production

## Deployment Strategy

### Development
- Vite dev server with HMR for frontend
- tsx for TypeScript execution in development
- Replit-specific plugins for error overlay and debugging

### Production Build
- Frontend: Vite builds React app to `dist/public`
- Backend: ESBuild bundles server to `dist/index.js`
- Single process serves both static files and API routes
- Environment variable configuration for database connection

### Database Setup
- Drizzle migrations in `./migrations` directory
- Schema defined in `./shared/schema.ts`
- Push command: `npm run db:push` applies schema changes
- PostgreSQL connection via `DATABASE_URL` environment variable

## Changelog

```
Changelog:
- June 28, 2025. Initial setup
- June 28, 2025. Updated grid layout to show Add tile first, hide empty slots
- June 28, 2025. Added editable time functionality for service vehicles
- June 28, 2025. Renamed application to "CPD Service Board"
- June 28, 2025. Added responsive grid layout (4 columns on desktop, fewer on mobile)
- June 28, 2025. Optimized for large screens (up to 6 columns on 1920px+, larger fonts and tiles)
- June 28, 2025. Changed "Warning" timeline label to "Wrap up" for Make Ready
- June 28, 2025. Updated header with Nardo Gray background and black text
- June 28, 2025. Enhanced clock display with larger size and added date
- June 28, 2025. Removed "Make Ready Dashboard" title and "Offline Ready" status
- June 28, 2025. Moved timeline legend to bottom of screen
- June 28, 2025. Added Options button in lower left with text enlargement and logged vehicles export
- June 28, 2025. Implemented vehicle removal logging with CSV export functionality
- June 28, 2025. Changed "Service Type" to "Location" in add vehicle form for better tracking
- June 28, 2025. Implemented comprehensive search and filtering system with advanced filters
- June 28, 2025. Added multi-dealer customization system with configuration presets
- June 28, 2025. Implemented modular storage architecture for offline/online hybrid capability
- June 28, 2025. Created dealership configuration management with import/export
- June 28, 2025. Added flashing animations to NEW and OVERDUE tiles for urgency signaling
- June 28, 2025. Switched Make and Model positions on tiles to show "Year Model Make" format
- June 28, 2025. Removed search field functionality as requested
- June 28, 2025. Implemented auto-refresh dashboard (30-second intervals)
- June 28, 2025. Added sound alerts for overdue Make Ready (>40min) and critical Service (>12 days)
- June 28, 2025. Created vehicle starring system for high-priority flagging
- June 28, 2025. Built batch operations for selecting and completing multiple vehicles
- June 28, 2025. Added control bar with Auto Refresh, Sound, and Batch Mode toggles
- June 28, 2025. Implemented inline vehicle editing with save/cancel controls
- June 28, 2025. Added delete functionality with confirmation dialog
- June 28, 2025. Moved batch mode, auto refresh, and sound controls to Settings menu
- June 28, 2025. Added hidden "More" page with developer attribution accessible via Settings
- June 28, 2025. Streamlined UI by removing control bar and showing batch controls only when active
- June 28, 2025. Fixed tile overlapping issues and enhanced time display visibility with better positioning
- June 28, 2025. Moved time display to bottom right corner of tiles for better layout
- June 28, 2025. Added flip animation to show vehicle notes every 15 seconds (3-second display)
```

## User Preferences

```
Preferred communication style: Simple, everyday language.
Grid Layout: First tile always "Add Vehicle", subsequent tiles show vehicles chronologically left to right
Service Time Editing: Service vehicles should have editable time to reflect vehicles already unavailable
Application Name: "CPD Service Board"
```