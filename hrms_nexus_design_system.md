# HRMS Design System & Visual Guidelines

## Overall Design Philosophy

### Design Approach
- **Modern Dashboard Aesthetic**: Clean, professional interface with emphasis on data visualization
- **Information Hierarchy**: Clear visual hierarchy with metrics prominently displayed
- **Dual-Theme Structure**: Dark sidebar contrasting with light main content area
- **Data-Driven Design**: Focus on making complex HR data easily digestible

### Visual Style Direction
- **Corporate Professional**: Suitable for enterprise HR environments
- **Clean & Minimal**: Reduced visual noise to focus on content
- **Accessible**: High contrast between navigation and content areas

## Theme System

### Primary Theme Structure

#### Dark Navigation Theme
- **Background**: Deep navy blue (`#1e293b` or `#1a202c`)
- **Purpose**: Creates visual separation and professional appearance
- **Text Color**: White/light gray (`#ffffff`, `#f7fafc`)
- **Active State**: Bright blue highlight (`#3b82f6`)
- **Hover Effects**: Subtle lightening of background

#### Light Content Theme  
- **Background**: Clean white (`#ffffff`)
- **Purpose**: Maximum readability for data and content
- **Text Color**: Dark gray (`#1f2937`, `#374151`)
- **Secondary Text**: Medium gray (`#6b7280`)

### Theme Implementation Strategy
```css
/* Navigation Theme */
.sidebar {
  background: #1e293b;
  color: #f8fafc;
}

.sidebar-item:hover {
  background: rgba(59, 130, 246, 0.1);
}

.sidebar-item.active {
  background: #3b82f6;
  border-right: 3px solid #60a5fa;
}

/* Content Theme */
.main-content {
  background: #f9fafb;
  color: #111827;
}
```

## Card Design System

### Card Architecture

#### Base Card Structure
- **Background**: Pure white (`#ffffff`)
- **Border Radius**: 12px (modern, friendly feel)
- **Shadow**: Subtle elevation (`0 1px 3px rgba(0, 0, 0, 0.1)`)
- **Padding**: 24px (generous breathing room)
- **Border**: None (clean look)

#### Card Variants

##### 1. Metric Cards (KPI Cards)
```css
.metric-card {
  background: white;
  border-radius: 12px;
  padding: 24px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  border-left: 4px solid var(--accent-color);
}
```

**Components**:
- **Icon Area**: 48x48px colored background circle
- **Primary Number**: Large, bold typography (32-36px)
- **Label**: Medium weight, 16px
- **Change Indicator**: Small percentage with colored arrow
- **Color Coding**: 
  - Green: Positive metrics
  - Red: Negative metrics  
  - Blue: Neutral/informational
  - Purple: Special categories

##### 2. Content Cards (Activity, Events)
```css
.content-card {
  background: white;
  border-radius: 12px;
  padding: 24px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
}

.content-card-header {
  border-bottom: 1px solid #e5e7eb;
  padding-bottom: 16px;
  margin-bottom: 20px;
}
```

**Components**:
- **Header Section**: Title with optional action button
- **Content List**: Organized list items with consistent spacing
- **Footer Actions**: Links or buttons for extended actions

##### 3. Data Table Cards
```css
.table-card {
  background: white;
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
}

.table-card-header {
  padding: 20px 24px;
  background: #f9fafb;
  border-bottom: 1px solid #e5e7eb;
}
```

### Card Spacing & Layout

#### Grid System
```css
.dashboard-grid {
  display: grid;
  gap: 24px;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
}

/* Metric Cards Row */
.metrics-row {
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  gap: 20px;
  margin-bottom: 32px;
}

/* Three Column Layout */
.three-column {
  display: grid;
  grid-template-columns: 1fr 1fr 1fr;
  gap: 24px;
}
```

## Color System & Usage

### Primary Color Palette

#### Functional Colors
```css
:root {
  /* Semantic Colors */
  --success: #10b981;     /* Green - positive metrics */
  --warning: #f59e0b;     /* Amber - pending/attention */
  --error: #ef4444;       /* Red - negative metrics */
  --info: #3b82f6;        /* Blue - informational */
  --purple: #8b5cf6;      /* Purple - special categories */
  
  /* Neutral Grays */
  --gray-50: #f9fafb;
  --gray-100: #f3f4f6;
  --gray-200: #e5e7eb;
  --gray-300: #d1d5db;
  --gray-400: #9ca3af;
  --gray-500: #6b7280;
  --gray-600: #4b5563;
  --gray-700: #374151;
  --gray-800: #1f2937;
  --gray-900: #111827;
}
```

#### Color Usage Rules
- **Green (`#10b981`)**: Attendance up, positive changes, approved items
- **Red (`#ef4444`)**: Attendance down, negative changes, rejected items  
- **Blue (`#3b82f6`)**: Navigation active states, primary actions, new items
- **Purple (`#8b5cf6`)**: Attendance rates, performance metrics
- **Amber (`#f59e0b`)**: Pending items, warnings, requires attention

### Icon Color Mapping
```css
.icon-success { color: #10b981; background: rgba(16, 185, 129, 0.1); }
.icon-warning { color: #f59e0b; background: rgba(245, 158, 11, 0.1); }
.icon-error { color: #ef4444; background: rgba(239, 68, 68, 0.1); }
.icon-info { color: #3b82f6; background: rgba(59, 130, 246, 0.1); }
.icon-purple { color: #8b5cf6; background: rgba(139, 92, 246, 0.1); }
```

## Typography System

### Font Hierarchy
```css
/* Font Family */
body {
  font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
}

/* Typography Scale */
.text-4xl { font-size: 36px; font-weight: 700; } /* Large metrics */
.text-3xl { font-size: 30px; font-weight: 600; } /* Section headers */
.text-xl { font-size: 20px; font-weight: 600; }  /* Card titles */
.text-lg { font-size: 18px; font-weight: 500; }  /* Subheadings */
.text-base { font-size: 16px; font-weight: 400; } /* Body text */
.text-sm { font-size: 14px; font-weight: 400; }   /* Secondary text */
.text-xs { font-size: 12px; font-weight: 400; }   /* Labels, metadata */
```

### Text Color Usage
```css
.text-primary { color: #111827; }    /* Main headings, important text */
.text-secondary { color: #6b7280; }  /* Supporting text, descriptions */
.text-muted { color: #9ca3af; }      /* Timestamps, less important info */
.text-white { color: #ffffff; }      /* Sidebar text */
```

## Component Design Patterns

### Navigation Design
```css
.sidebar {
  width: 280px;
  background: linear-gradient(180deg, #1e293b 0%, #0f172a 100%);
  border-right: 1px solid rgba(255, 255, 255, 0.1);
}

.nav-item {
  padding: 12px 20px;
  margin: 2px 12px;
  border-radius: 8px;
  transition: all 0.2s ease;
}

.nav-item:hover {
  background: rgba(59, 130, 246, 0.1);
  transform: translateX(2px);
}

.nav-item.active {
  background: #3b82f6;
  box-shadow: 0 4px 12px rgba(59, 130, 246, 0.3);
}
```

### Button Design System
```css
/* Primary Button */
.btn-primary {
  background: #3b82f6;
  color: white;
  padding: 8px 16px;
  border-radius: 6px;
  font-weight: 500;
  transition: all 0.2s;
}

.btn-primary:hover {
  background: #2563eb;
  transform: translateY(-1px);
}

/* Success/Approve Button */
.btn-success {
  background: #10b981;
  color: white;
}

/* Danger/Reject Button */
.btn-danger {
  background: #ef4444;
  color: white;
}
```

### Interactive States
```css
/* Card Hover Effects */
.card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  transition: all 0.3s ease;
}

/* Metric Card Hover */
.metric-card:hover {
  border-left-width: 6px;
  padding-left: 22px;
}
```

## Animation & Transitions

### Micro-Interactions
```css
/* Page Load Animation */
.fade-in {
  animation: fadeIn 0.6s ease-out;
}

@keyframes fadeIn {
  from { opacity: 0; transform: translateY(20px); }
  to { opacity: 1; transform: translateY(0); }
}

/* Number Counter Animation */
.counter {
  animation: countUp 1.5s ease-out;
}

/* Progress Bar Animation */
.progress-bar {
  animation: progressFill 2s ease-out;
}
```

### Loading States
```css
.skeleton {
  background: linear-gradient(90deg, #f0f0f0 25%, #e0e0e0 50%, #f0f0f0 75%);
  background-size: 200% 100%;
  animation: loading 1.5s infinite;
}

@keyframes loading {
  0% { background-position: 200% 0; }
  100% { background-position: -200% 0; }
}
```

## Responsive Design System

### Breakpoint Strategy
```css
/* Mobile First Approach */
@media (min-width: 640px) { /* sm */ }
@media (min-width: 768px) { /* md */ }
@media (min-width: 1024px) { /* lg */ }
@media (min-width: 1280px) { /* xl */ }

/* Layout Adaptations */
@media (max-width: 768px) {
  .metrics-row {
    grid-template-columns: repeat(2, 1fr);
  }
  
  .three-column {
    grid-template-columns: 1fr;
  }
  
  .sidebar {
    transform: translateX(-100%);
    position: fixed;
    z-index: 50;
  }
}
```

## Layout Architecture & Navigation System

### Application Structure
```css
.app-container {
  display: grid;
  grid-template-areas: 
    "sidebar header header"
    "sidebar main main"
    "sidebar footer footer";
  grid-template-columns: 280px 1fr;
  grid-template-rows: 60px 1fr 40px;
  height: 100vh;
  overflow: hidden; /* Prevent body scroll */
}

.sidebar { grid-area: sidebar; }
.header { grid-area: header; }
.main-content { grid-area: main; }
.footer { grid-area: footer; }
```

### Header Design
```css
.header {
  background: var(--header-bg);
  border-bottom: 1px solid var(--border-color);
  padding: 0 24px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  box-shadow: 0 1px 3px var(--shadow-light);
  z-index: 10;
  transition: all 0.3s ease;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 16px;
}

.header-center {
  display: flex;
  align-items: center;
  gap: 8px;
}

.header-right {
  display: flex;
  align-items: center;
  gap: 16px;
}

/* Theme Toggle Button */
.theme-toggle {
  display: flex;
  align-items: center;
  background: var(--toggle-bg);
  border: 1px solid var(--border-color);
  border-radius: 24px;
  padding: 4px;
  cursor: pointer;
  transition: all 0.3s ease;
  width: 64px;
  height: 32px;
  position: relative;
}

.theme-toggle:hover {
  border-color: var(--primary-color);
  box-shadow: 0 2px 8px var(--shadow-light);
}

.theme-toggle-slider {
  position: absolute;
  width: 24px;
  height: 24px;
  background: var(--slider-bg);
  border-radius: 50%;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  left: 4px;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
}

.theme-toggle.dark .theme-toggle-slider {
  transform: translateX(32px);
}

.theme-icon {
  width: 14px;
  height: 14px;
  color: var(--icon-color);
  transition: all 0.3s ease;
}

.theme-toggle-labels {
  display: flex;
  justify-content: space-between;
  align-items: center;
  width: 100%;
  padding: 0 8px;
  font-size: 10px;
  font-weight: 500;
  color: var(--text-muted);
}
```

### Footer Design
```css
.footer {
  background: #f9fafb;
  border-top: 1px solid #e5e7eb;
  padding: 8px 24px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 12px;
  color: #6b7280;
}
```

## Tab-Based Content System

### Tab Navigation Architecture
```css
.main-content {
  display: flex;
  flex-direction: column;
  overflow: hidden;
  height: 100%;
}

.tab-navigation {
  background: white;
  border-bottom: 1px solid #e5e7eb;
  padding: 0 24px;
  display: flex;
  gap: 0;
  flex-shrink: 0;
}

.tab-button {
  padding: 12px 20px;
  border: none;
  background: transparent;
  color: #6b7280;
  font-weight: 500;
  cursor: pointer;
  border-bottom: 2px solid transparent;
  transition: all 0.2s ease;
}

.tab-button:hover {
  color: #374151;
  background: #f9fafb;
}

.tab-button.active {
  color: #3b82f6;
  border-bottom-color: #3b82f6;
  background: white;
}

.tab-content {
  flex: 1;
  overflow-y: auto;
  overflow-x: hidden;
  padding: 24px;
  background: #f9fafb;
}
```

### Tab System Implementation
```javascript
// Tab Configuration
const TAB_SYSTEM = {
  dashboard: {
    id: 'dashboard',
    label: 'Overview',
    icon: 'home',
    scrollable: false, // Fixed height cards
    layout: 'grid'
  },
  employees: {
    id: 'employees',
    label: 'Employee Management',
    icon: 'users',
    scrollable: true, // Large data tables
    layout: 'table'
  },
  attendance: {
    id: 'attendance',
    label: 'Attendance',
    icon: 'clock',
    scrollable: false, // Calendar/chart view
    layout: 'calendar'
  },
  leaves: {
    id: 'leaves',
    label: 'Leave Management',
    icon: 'calendar',
    scrollable: true, // Request lists
    layout: 'list'
  },
  reports: {
    id: 'reports',
    label: 'Reports',
    icon: 'chart',
    scrollable: false, // Dashboard-style
    layout: 'dashboard'
  }
}
```

### Scroll Management Strategy

#### No-Scroll Tabs (Preferred)
```css
/* Dashboard, Reports, Calendar Views */
.tab-content.no-scroll {
  overflow: hidden;
  display: grid;
  grid-template-rows: auto 1fr;
  gap: 20px;
}

.content-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 20px;
  overflow: hidden;
}

.scrollable-card {
  overflow-y: auto;
  max-height: 400px; /* Fixed height for individual cards */
}
```

#### Controlled Scroll Tabs (When Necessary)
```css
/* Employee Lists, Data Tables */
.tab-content.controlled-scroll {
  overflow-y: auto;
  overflow-x: hidden;
}

.virtual-table {
  height: calc(100vh - 200px); /* Viewport height minus header/tabs */
  overflow: hidden;
}

.table-container {
  height: 100%;
  overflow-y: auto;
  overflow-x: hidden;
}
```

### Content Layout Patterns

#### 1. Dashboard Layout (No Scroll)
```css
.dashboard-layout {
  display: grid;
  grid-template-rows: auto auto 1fr;
  gap: 24px;
  height: 100%;
  overflow: hidden;
}

.metrics-section {
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  gap: 20px;
}

.content-section {
  display: grid;
  grid-template-columns: 1fr 1fr 1fr;
  gap: 24px;
  overflow: hidden;
}

.content-card {
  overflow-y: auto;
  max-height: 500px;
}
```

#### 2. Table Layout (Minimal Scroll)
```css
.table-layout {
  display: grid;
  grid-template-rows: auto auto 1fr auto;
  gap: 16px;
  height: 100%;
}

.table-filters { /* Fixed */ }
.table-header { /* Fixed */ }
.table-body { 
  overflow-y: auto;
  min-height: 0; /* Important for flex/grid children */
}
.table-pagination { /* Fixed */ }
```

#### 3. Form Layout (No Scroll)
```css
.form-layout {
  display: grid;
  grid-template-columns: 1fr 300px;
  gap: 32px;
  height: 100%;
  overflow: hidden;
}

.form-main {
  overflow-y: auto;
  padding-right: 8px;
}

.form-sidebar {
  background: white;
  border-radius: 12px;
  padding: 24px;
  height: fit-content;
  position: sticky;
  top: 0;
}
```

### Tab Content Animation
```css
.tab-content {
  opacity: 0;
  transform: translateY(10px);
  animation: tabFadeIn 0.3s ease-out forwards;
}

@keyframes tabFadeIn {
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.tab-content.exiting {
  animation: tabFadeOut 0.2s ease-in forwards;
}

@keyframes tabFadeOut {
  to {
    opacity: 0;
    transform: translateY(-10px);
  }
}
```

### Responsive Tab System
```css
@media (max-width: 768px) {
  .tab-navigation {
    overflow-x: auto;
    overflow-y: hidden;
    white-space: nowrap;
    padding-bottom: 2px; /* Space for scrollbar */
  }
  
  .tab-button {
    flex-shrink: 0;
    min-width: max-content;
  }
  
  .tab-content {
    padding: 16px;
  }
  
  /* Stack cards vertically on mobile */
  .content-section {
    grid-template-columns: 1fr;
    gap: 16px;
  }
  
  .metrics-section {
    grid-template-columns: repeat(2, 1fr);
  }
}
```

### Performance Optimizations

#### Virtual Scrolling for Large Lists
```css
.virtual-scroll-container {
  height: 100%;
  overflow: hidden;
}

.virtual-scroll-viewport {
  height: 100%;
  overflow-y: auto;
  overflow-x: hidden;
}

.virtual-scroll-spacer {
  /* Dynamic height based on total items */
}
```

#### Lazy Loading Implementation
```javascript
// Tab content lazy loading
const TAB_LAZY_LOADING = {
  preload: ['dashboard'], // Always preloaded
  lazy: ['employees', 'reports'], // Load when accessed
  cache: true, // Cache loaded content
  maxCacheSize: 3 // Maximum cached tabs
}
```

### Fixed Height Card System
```css
.fixed-height-card {
  height: 400px;
  display: flex;
  flex-direction: column;
}

.card-header {
  flex-shrink: 0;
  padding: 20px 24px 16px;
  border-bottom: 1px solid #e5e7eb;
}

.card-content {
  flex: 1;
  overflow-y: auto;
  padding: 16px 24px 20px;
}

.card-footer {
  flex-shrink: 0;
  padding: 16px 24px 20px;
  border-top: 1px solid #e5e7eb;
  background: #f9fafb;
}
```

## Implementation Guidelines

### CSS Architecture
- Use CSS Custom Properties for theming
- Implement utility-first approach (Tailwind-style)
- Maintain consistent spacing scale (4px, 8px, 12px, 16px, 20px, 24px, 32px)
- Use semantic class names for components
- **Avoid page scrolling with fixed viewport heights**
- **Implement tab-based navigation for all major sections**

### Performance Considerations
- Lazy load tab content (not dashboard components)
- Use CSS transforms for animations (GPU acceleration)
- Implement virtual scrolling for large data lists within tabs
- Optimize asset loading with proper caching
- **Fixed height containers to prevent layout shifts**
- **Minimal scroll areas confined to specific components**

### Scroll Strategy Rules
1. **Dashboard Tab**: No scrolling - fixed height cards with internal scroll if needed
2. **Data Tables**: Minimal scrolling - fixed header/footer, scrollable body only
3. **Forms**: No scrolling - use multi-column layouts or pagination
4. **Lists**: Controlled scrolling - virtual scrolling for performance
5. **Calendar Views**: No scrolling - fixed viewport with navigation controls

## Component Library Specifications

### TypeScript Component Interfaces

#### Core Component Props
```typescript
// Base component interface
interface BaseComponentProps {
  children?: React.ReactNode;
  className?: string;
  testId?: string;
  id?: string;
}

// Metric Card Component
interface MetricCardProps extends BaseComponentProps {
  title: string;
  value: number | string;
  change?: {
    value: number;
    type: 'positive' | 'negative' | 'neutral';
    period?: string;
  };
  icon: React.ElementType;
  color: 'success' | 'warning' | 'error' | 'info' | 'purple';
  loading?: boolean;
  onClick?: () => void;
}

// Content Card Component
interface ContentCardProps extends BaseComponentProps {
  title: string;
  subtitle?: string;
  headerAction?: React.ReactNode;
  footerAction?: React.ReactNode;
  maxHeight?: number;
  loading?: boolean;
}

// Data Table Card Component
interface DataTableCardProps<T> extends BaseComponentProps {
  title: string;
  data: T[];
  columns: TableColumn<T>[];
  loading?: boolean;
  pagination?: {
    page: number;
    pageSize: number;
    total: number;
    onPageChange: (page: number) => void;
  };
  onRowClick?: (row: T) => void;
  actions?: TableAction<T>[];
}

// Button Component
interface ButtonProps extends BaseComponentProps {
  variant: 'primary' | 'secondary' | 'success' | 'danger' | 'ghost';
  size: 'sm' | 'md' | 'lg';
  loading?: boolean;
  disabled?: boolean;
  startIcon?: React.ElementType;
  endIcon?: React.ElementType;
  onClick?: () => void;
}

// Tab System
interface TabConfig {
  id: string;
  label: string;
  icon: React.ElementType;
  scrollable: boolean;
  layout: 'grid' | 'table' | 'calendar' | 'list' | 'dashboard';
  component: React.ComponentType;
}

interface TabNavigationProps extends BaseComponentProps {
  tabs: TabConfig[];
  activeTab: string;
  onTabChange: (tabId: string) => void;
}
```

#### Utility Type Definitions
```typescript
// Color system types
type SemanticColor = 'success' | 'warning' | 'error' | 'info' | 'purple';
type GrayScale = 50 | 100 | 200 | 300 | 400 | 500 | 600 | 700 | 800 | 900;

// Theme types
interface ThemeColors {
  primary: string;
  secondary: string;
  success: string;
  warning: string;
  error: string;
  info: string;
  purple: string;
  gray: Record<GrayScale, string>;
}

interface ThemeSpacing {
  xs: string;    // 4px
  sm: string;    // 8px
  md: string;    // 12px
  lg: string;    // 16px
  xl: string;    // 20px
  '2xl': string; // 24px
  '3xl': string; // 32px
}

// Layout types
type LayoutType = 'grid' | 'table' | 'calendar' | 'list' | 'dashboard' | 'form';

interface LayoutConfig {
  type: LayoutType;
  scrollable: boolean;
  maxWidth?: string;
  padding?: keyof ThemeSpacing;
  gap?: keyof ThemeSpacing;
}
```

## Material UI Theme Integration

### Theme Configuration
```typescript
// theme.ts - Material UI theme integration
import { createTheme, ThemeOptions } from '@mui/material/styles';

declare module '@mui/material/styles' {
  interface Palette {
    purple: Palette['primary'];
  }

  interface PaletteOptions {
    purple?: PaletteOptions['primary'];
  }
}

export const nexusTheme = createTheme({
  palette: {
    primary: {
      main: '#3b82f6',
      light: '#60a5fa',
      dark: '#2563eb',
      contrastText: '#ffffff',
    },
    secondary: {
      main: '#6b7280',
      light: '#9ca3af',
      dark: '#4b5563',
      contrastText: '#ffffff',
    },
    success: {
      main: '#10b981',
      light: '#34d399',
      dark: '#059669',
      contrastText: '#ffffff',
    },
    warning: {
      main: '#f59e0b',
      light: '#fbbf24',
      dark: '#d97706',
      contrastText: '#ffffff',
    },
    error: {
      main: '#ef4444',
      light: '#f87171',
      dark: '#dc2626',
      contrastText: '#ffffff',
    },
    info: {
      main: '#3b82f6',
      light: '#60a5fa',
      dark: '#2563eb',
      contrastText: '#ffffff',
    },
    purple: {
      main: '#8b5cf6',
      light: '#a78bfa',
      dark: '#7c3aed',
      contrastText: '#ffffff',
    },
    grey: {
      50: '#f9fafb',
      100: '#f3f4f6',
      200: '#e5e7eb',
      300: '#d1d5db',
      400: '#9ca3af',
      500: '#6b7280',
      600: '#4b5563',
      700: '#374151',
      800: '#1f2937',
      900: '#111827',
    },
    background: {
      default: '#f9fafb',
      paper: '#ffffff',
    },
    text: {
      primary: '#111827',
      secondary: '#6b7280',
      disabled: '#9ca3af',
    },
  },
  typography: {
    fontFamily: '"Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
    h1: {
      fontSize: '2.25rem',
      fontWeight: 700,
      lineHeight: 1.2,
    },
    h2: {
      fontSize: '1.875rem',
      fontWeight: 600,
      lineHeight: 1.3,
    },
    h3: {
      fontSize: '1.5rem',
      fontWeight: 600,
      lineHeight: 1.4,
    },
    h4: {
      fontSize: '1.25rem',
      fontWeight: 600,
      lineHeight: 1.4,
    },
    h5: {
      fontSize: '1.125rem',
      fontWeight: 500,
      lineHeight: 1.5,
    },
    h6: {
      fontSize: '1rem',
      fontWeight: 500,
      lineHeight: 1.5,
    },
    body1: {
      fontSize: '1rem',
      fontWeight: 400,
      lineHeight: 1.6,
    },
    body2: {
      fontSize: '0.875rem',
      fontWeight: 400,
      lineHeight: 1.6,
    },
    caption: {
      fontSize: '0.75rem',
      fontWeight: 400,
      lineHeight: 1.4,
    },
  },
  spacing: 4, // Base spacing unit of 4px
  shape: {
    borderRadius: 12,
  },
  components: {
    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: 12,
          boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
          border: 'none',
        },
      },
    },
    MuiButton: {
      styleOverrides: {
        root: {
          textTransform: 'none',
          fontWeight: 500,
          borderRadius: 6,
          padding: '8px 16px',
          boxShadow: 'none',
          '&:hover': {
            boxShadow: 'none',
            transform: 'translateY(-1px)',
          },
        },
      },
    },
    MuiTab: {
      styleOverrides: {
        root: {
          textTransform: 'none',
          fontWeight: 500,
          fontSize: '0.875rem',
          '&.Mui-selected': {
            color: '#3b82f6',
          },
        },
      },
    },
    MuiTabs: {
      styleOverrides: {
        indicator: {
          backgroundColor: '#3b82f6',
          height: 2,
        },
      },
    },
  },
} as ThemeOptions);
```

### Tailwind CSS Integration
```typescript
// tailwind.config.js integration with Material UI
module.exports = {
  content: ['./src/**/*.{js,jsx,ts,tsx}'],
  important: '#root',
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#eff6ff',
          100: '#dbeafe',
          500: '#3b82f6',
          600: '#2563eb',
          700: '#1d4ed8',
          900: '#1e3a8a',
        },
        success: {
          50: '#ecfdf5',
          100: '#d1fae5',
          500: '#10b981',
          600: '#059669',
          900: '#064e3b',
        },
        warning: {
          50: '#fffbeb',
          100: '#fef3c7',
          500: '#f59e0b',
          600: '#d97706',
          900: '#78350f',
        },
        error: {
          50: '#fef2f2',
          100: '#fee2e2',
          500: '#ef4444',
          600: '#dc2626',
          900: '#7f1d1d',
        },
        purple: {
          50: '#faf7ff',
          100: '#f3e8ff',
          500: '#8b5cf6',
          600: '#7c3aed',
          900: '#4c1d95',
        },
        gray: {
          50: '#f9fafb',
          100: '#f3f4f6',
          200: '#e5e7eb',
          300: '#d1d5db',
          400: '#9ca3af',
          500: '#6b7280',
          600: '#4b5563',
          700: '#374151',
          800: '#1f2937',
          900: '#111827',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      spacing: {
        '18': '4.5rem',
        '88': '22rem',
      },
      animation: {
        'fade-in': 'fadeIn 0.6s ease-out',
        'slide-up': 'slideUp 0.3s ease-out',
        'counter': 'countUp 1.5s ease-out',
        'progress': 'progressFill 2s ease-out',
        'skeleton': 'loading 1.5s infinite',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0', transform: 'translateY(20px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        slideUp: {
          '0%': { opacity: '0', transform: 'translateY(10px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        loading: {
          '0%': { backgroundPosition: '200% 0' },
          '100%': { backgroundPosition: '-200% 0' },
        },
      },
    },
  },
  plugins: [
    require('@tailwindcss/forms'),
    require('@tailwindcss/typography'),
  ],
};
```

## Accessibility & WCAG Compliance

### Accessibility Standards
```css
/* Focus Management */
:focus-visible {
  outline: 2px solid #3b82f6;
  outline-offset: 2px;
  border-radius: 4px;
}

/* Skip to main content */
.skip-link {
  position: absolute;
  top: -40px;
  left: 6px;
  background: #3b82f6;
  color: white;
  padding: 8px;
  text-decoration: none;
  border-radius: 4px;
  z-index: 100;
}

.skip-link:focus {
  top: 6px;
}

/* High contrast mode support */
@media (prefers-contrast: high) {
  .card {
    border: 1px solid #000;
  }
  
  .btn-primary {
    border: 2px solid #000;
  }
  
  .metric-card {
    border: 2px solid currentColor;
  }
}

/* Reduced motion support */
@media (prefers-reduced-motion: reduce) {
  *,
  *::before,
  *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
  }
}

/* Screen reader only content */
.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border: 0;
}
```

### ARIA Labels and Semantic HTML
```typescript
// Accessibility interfaces
interface AccessibilityProps {
  'aria-label'?: string;
  'aria-labelledby'?: string;
  'aria-describedby'?: string;
  'aria-expanded'?: boolean;
  'aria-selected'?: boolean;
  'aria-current'?: boolean | 'page' | 'step' | 'location' | 'date' | 'time';
  role?: string;
}

// Component with accessibility
interface AccessibleButtonProps extends ButtonProps, AccessibilityProps {
  'aria-pressed'?: boolean;
  'aria-haspopup'?: boolean;
}

interface AccessibleTableProps<T> extends DataTableCardProps<T> {
  'aria-label': string;
  caption?: string;
}
```

## Dark Mode Support

### Dark Theme Implementation
```css
/* Dark theme variables */
[data-theme="dark"] {
  /* Background colors */
  --bg-primary: #111827;
  --bg-secondary: #1f2937;
  --bg-tertiary: #374151;
  --bg-paper: #1f2937;
  
  /* Text colors */
  --text-primary: #f9fafb;
  --text-secondary: #d1d5db;
  --text-muted: #9ca3af;
  
  /* Border colors */
  --border-color: #374151;
  --border-light: #4b5563;
  
  /* Shadow colors */
  --shadow-light: rgba(0, 0, 0, 0.3);
  --shadow-medium: rgba(0, 0, 0, 0.4);
  
  /* Component specific */
  --card-bg: #1f2937;
  --header-bg: #111827;
  --sidebar-bg: linear-gradient(180deg, #0f172a 0%, #1e293b 100%);
  
  /* Form controls */
  --input-bg: #374151;
  --input-border: #4b5563;
  --input-focus: #3b82f6;
}

/* Dark theme component overrides */
[data-theme="dark"] .card {
  background: var(--card-bg);
  color: var(--text-primary);
  box-shadow: 0 1px 3px var(--shadow-light);
}

[data-theme="dark"] .sidebar {
  background: var(--sidebar-bg);
}

[data-theme="dark"] .header {
  background: var(--header-bg);
  border-bottom-color: var(--border-color);
}

[data-theme="dark"] .metric-card {
  background: var(--card-bg);
  color: var(--text-primary);
}

[data-theme="dark"] .table-card-header {
  background: var(--bg-tertiary);
  border-bottom-color: var(--border-color);
}
```

### Theme Toggle Implementation
```typescript
// Theme context and hook
interface ThemeContextType {
  theme: 'light' | 'dark';
  toggleTheme: () => void;
}

const ThemeContext = React.createContext<ThemeContextType | undefined>(undefined);

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};

// Theme provider component
export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    const saved = localStorage.getItem('nexus-theme');
    return (saved as 'light' | 'dark') || 'light';
  });

  const toggleTheme = useCallback(() => {
    const newTheme = theme === 'light' ? 'dark' : 'light';
    setTheme(newTheme);
    localStorage.setItem('nexus-theme', newTheme);
    document.documentElement.setAttribute('data-theme', newTheme);
  }, [theme]);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};
```

## Performance Optimization Guidelines

### Code Splitting and Lazy Loading
```typescript
// Component lazy loading
const Dashboard = lazy(() => import('../pages/Dashboard'));
const EmployeeManagement = lazy(() => import('../pages/EmployeeManagement'));
const AttendanceTracker = lazy(() => import('../pages/AttendanceTracker'));

// Tab-based lazy loading
const TAB_COMPONENTS = {
  dashboard: lazy(() => import('../tabs/DashboardTab')),
  employees: lazy(() => import('../tabs/EmployeesTab')),
  attendance: lazy(() => import('../tabs/AttendanceTab')),
  leaves: lazy(() => import('../tabs/LeavesTab')),
  reports: lazy(() => import('../tabs/ReportsTab')),
};

// Virtual scrolling for large datasets
interface VirtualScrollProps<T> {
  items: T[];
  itemHeight: number;
  containerHeight: number;
  renderItem: (item: T, index: number) => React.ReactNode;
  overscan?: number;
}
```

### Memory Management
```typescript
// Component memoization strategies
const MetricCard = React.memo<MetricCardProps>(({ title, value, change, icon, color }) => {
  // Component implementation
}, (prevProps, nextProps) => {
  // Custom comparison for optimal re-rendering
  return (
    prevProps.value === nextProps.value &&
    prevProps.title === nextProps.title &&
    prevProps.change?.value === nextProps.change?.value &&
    prevProps.color === nextProps.color
  );
});

// Custom hooks for data fetching with caching
const useEmployeeData = (filters: EmployeeFilters) => {
  return useQuery({
    queryKey: ['employees', filters],
    queryFn: () => fetchEmployees(filters),
    staleTime: 5 * 60 * 1000, // 5 minutes
    cacheTime: 10 * 60 * 1000, // 10 minutes
  });
};
```

## Implementation Priority Phases

### Phase 1: Foundation (Weeks 1-2)
- [ ] Set up Material UI theme with custom colors
- [ ] Implement base component interfaces
- [ ] Create core layout structure (grid system)
- [ ] Build basic card components
- [ ] Set up Tailwind CSS integration

### Phase 2: Core Components (Weeks 3-4)
- [ ] Develop tab navigation system
- [ ] Create metric cards with animations
- [ ] Build data table components
- [ ] Implement button system with variants
- [ ] Add loading states and skeletons

### Phase 3: Advanced Features (Weeks 5-6)
- [ ] Add dark mode support
- [ ] Implement accessibility features
- [ ] Create responsive breakpoints
- [ ] Add micro-interactions and animations
- [ ] Build form components and layouts

### Phase 4: Performance & Polish (Weeks 7-8)
- [ ] Implement virtual scrolling
- [ ] Add lazy loading for tab content
- [ ] Optimize bundle size and code splitting
- [ ] Complete WCAG compliance testing
- [ ] Final performance optimizations

This enhanced design system provides a complete foundation for creating a modern, accessible, and high-performance HRMS application with NEXUS. The comprehensive component library, theme integration, and implementation guidelines ensure consistent development across the frontend team while maintaining excellent user experience and technical standards.