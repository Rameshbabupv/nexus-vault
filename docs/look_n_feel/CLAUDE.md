# NEXUS Design System & Development Guidelines

This directory contains the design patterns, component specifications, and implementation guidelines for the **NEXUS** HRMS application. All frontend development must strictly follow these patterns to ensure consistency, maintainability, and optimal user experience.

## <� Purpose & Scope

This document establishes the **mandatory design patterns** and **development rules** for creating pages and components in the NEXUS HRMS application. The sample file `hrms_nexus_sample_page.tsx` serves as the **reference implementation** that demonstrates all approved patterns.

---

## =� Mandatory Design Patterns

### 1. **Application Layout Structure**
All pages MUST follow this exact layout architecture:

```typescript
// Required Layout Structure
<div className="h-screen flex">
  {/* Sidebar - MANDATORY */}
  <div className="w-80 bg-slate-900 dark:bg-slate-950 flex flex-col">
    {/* Sidebar Header */}
    {/* Navigation Menu */}
    {/* System Info Footer */}
  </div>
  
  {/* Main Content - MANDATORY */}
  <div className="flex-1 flex flex-col bg-gray-50 dark:bg-slate-900">
    {/* Header - MANDATORY */}
    <header className="bg-white dark:bg-slate-800 border-b">
      {/* Breadcrumb & User Info */}
    </header>
    
    {/* Tab Navigation - MANDATORY */}
    <div className="bg-white dark:bg-slate-800 border-b">
      {/* Tab Navigation */}
    </div>
    
    {/* Main Content Area - MANDATORY */}
    <main className="flex-1 overflow-auto p-6">
      {/* Page Content */}
    </main>
    
    {/* Footer - MANDATORY */}
    <footer className="bg-white dark:bg-slate-800 border-t">
      {/* System Status */}
    </footer>
  </div>
</div>
```

### 2. **Sidebar Navigation Pattern**
**REQUIRED SPECIFICATIONS:**
- **Width**: Fixed 280px (expanded) / 80px (collapsed)
- **Background**: `bg-slate-900 dark:bg-slate-950`
- **Collapsible**: Must support expand/collapse functionality
- **Active State**: Blue highlight with shadow (`bg-blue-600 text-white shadow-lg`)
- **Hover Effects**: `hover:bg-slate-800 hover:text-white`
- **System Info**: Version, status, uptime display at bottom

```typescript
// MANDATORY Navigation Item Structure
interface NavigationItem {
  id: string;
  label: string;
  icon: React.ElementType; // Lucide React icons ONLY
  active?: boolean;
  children?: NavigationItem[];
}

// MANDATORY Navigation Component Pattern
<button
  className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-all duration-200 ${
    activeTab === item.id
      ? 'bg-blue-600 text-white shadow-lg'
      : 'text-slate-300 hover:bg-slate-800 hover:text-white'
  }`}
>
  <item.icon size={20} />
  {!sidebarCollapsed && <span className="font-medium">{item.label}</span>}
</button>
```

### 3. **Header Pattern**
**REQUIRED ELEMENTS:**
- **Sidebar Toggle**: Hamburger menu button
- **Welcome Message**: Contextual greeting with user info
- **Search Bar**: Global search with Lucide Search icon
- **Theme Toggle**: Animated dark/light mode switch
- **Notifications**: Bell icon with badge counter
- **User Profile**: Avatar with name and role

```typescript
// MANDATORY Header Structure
<header className="bg-white dark:bg-slate-800 border-b border-gray-200 dark:border-slate-700 px-6 py-4">
  <div className="flex items-center justify-between">
    <div className="flex items-center space-x-4">
      {/* Sidebar Toggle */}
      {/* Page Title & Description */}
    </div>
    <div className="flex items-center space-x-4">
      {/* Search */}
      {/* Theme Toggle */}
      {/* Notifications */}
      {/* User Profile */}
    </div>
  </div>
</header>
```

### 4. **Tab Navigation Pattern**
**MANDATORY FOR ALL PAGES:**
- **Position**: Between header and main content
- **Style**: Underline tabs with blue accent
- **Active State**: `border-blue-500 text-blue-600 dark:text-blue-400`
- **Inactive State**: `border-transparent text-gray-500 dark:text-gray-400`

```typescript
// MANDATORY Tab Interface
interface TabConfig {
  id: string;
  label: string;
  component?: React.ComponentType;
}

// MANDATORY Tab Button Pattern
<button
  className={`py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
    activeTab === tab.id
      ? 'border-blue-500 text-blue-600 dark:text-blue-400'
      : 'border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'
  }`}
>
  {tab.label}
</button>
```

### 5. **Card System Patterns**
**THREE MANDATORY CARD TYPES:**

#### A. Metric Cards (KPI Cards)
```typescript
// MANDATORY Metric Card Pattern
interface MetricCardProps {
  title: string;
  value: number | string;
  change: number;
  positive: boolean;
  period: string;
  icon: React.ElementType;
  suffix?: string;
}

<div className="bg-white dark:bg-slate-800 rounded-lg p-3 shadow-sm border border-gray-200 dark:border-slate-700 hover:shadow-md transition-all duration-300">
  {/* Icon with semantic color */}
  {/* Large value display */}
  {/* Change indicator with arrow */}
  {/* Period description */}
</div>
```

#### B. Content Cards
```typescript
// MANDATORY Content Card Pattern
<div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-gray-200 dark:border-slate-700">
  <div className="p-6 border-b border-gray-200 dark:border-slate-700">
    {/* Card Header with Title and Action */}
  </div>
  <div className="max-h-96 overflow-y-auto">
    {/* Scrollable Content */}
  </div>
</div>
```

#### C. Data Table Cards
```typescript
// MANDATORY Table Card Pattern
<div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-gray-200 dark:border-slate-700">
  <div className="p-6 border-b border-gray-200 dark:border-slate-700">
    {/* Table Header with Actions */}
  </div>
  <div className="p-6 space-y-4">
    {/* Table Content with Row Actions */}
  </div>
</div>
```

---

## <� Color System Rules

### **Semantic Color Usage - MANDATORY**
```typescript
// MANDATORY Color Mapping
const SEMANTIC_COLORS = {
  // Status Colors
  success: 'text-green-600 dark:text-green-400 bg-green-100 dark:bg-green-900/30',
  warning: 'text-orange-600 dark:text-orange-400 bg-orange-100 dark:bg-orange-900/30',
  error: 'text-red-600 dark:text-red-400 bg-red-100 dark:bg-red-900/30',
  info: 'text-blue-600 dark:text-blue-400 bg-blue-100 dark:bg-blue-900/30',
  
  // Business Logic Colors
  positive: 'text-emerald-600 dark:text-emerald-400', // Attendance up, approvals
  negative: 'text-red-600 dark:text-red-400',         // Attendance down, rejections
  neutral: 'text-gray-600 dark:text-gray-400',        // Pending, neutral states
  
  // Navigation Colors
  primaryAction: 'bg-blue-600 text-white',            // Primary buttons, active states
  secondaryAction: 'bg-gray-200 dark:bg-slate-700',   // Secondary buttons
}
```

### **Dark Mode Support - MANDATORY**
**ALL COMPONENTS MUST SUPPORT DARK MODE:**
```typescript
// MANDATORY Dark Mode Pattern
className="bg-white dark:bg-slate-800 text-gray-900 dark:text-white border-gray-200 dark:border-slate-700"
```

---

## >� Component Patterns

### 1. **State Management Pattern**
```typescript
// MANDATORY State Pattern for Pages
const [activeTab, setActiveTab] = useState('dashboard');
const [darkMode, setDarkMode] = useState(false);
const [loading, setLoading] = useState(false);
const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

// MANDATORY Data State Pattern
const [data, setData] = useState([]);
const [filters, setFilters] = useState({});
const [pagination, setPagination] = useState({ page: 1, size: 10 });
```

### 2. **Icon Usage Pattern**
**ONLY LUCIDE REACT ICONS ALLOWED:**
```typescript
// MANDATORY Icon Imports
import { 
  Home, Users, Clock, Calendar, DollarSign, TrendingUp,
  UserPlus, Settings, BarChart3, FileText, Sun, Moon,
  CheckCircle, XCircle, ArrowUp, ArrowDown, Bell, Search,
  Filter, Download, Plus, Eye, Edit, Trash2
} from 'lucide-react';

// MANDATORY Icon Size Standards
<Icon size={20} />  // Navigation icons
<Icon size={16} />  // Card icons, buttons
<Icon size={14} />  // Small indicators
<Icon size={32} />  // Large display icons
```

### 3. **Animation & Transitions**
**MANDATORY ANIMATION CLASSES:**
```css
/* Required Transition Classes */
.transition-all { transition: all 0.3s ease; }
.transition-colors { transition: color 0.2s ease; }
.transition-transform { transition: transform 0.2s ease; }

/* Required Hover Effects */
.hover:shadow-md { /* Card hover */ }
.group-hover:scale-110 { /* Icon hover */ }
.hover:translateY(-1px) { /* Button hover */ }
```

### 4. **Loading States Pattern**
```typescript
// MANDATORY Loading Pattern
{loading ? (
  <div className="flex items-center justify-center h-96">
    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
  </div>
) : (
  // Content
)}

// MANDATORY Skeleton Pattern
<div className="animate-pulse">
  <div className="h-4 bg-gray-200 dark:bg-slate-700 rounded w-3/4 mb-2"></div>
  <div className="h-4 bg-gray-200 dark:bg-slate-700 rounded w-1/2"></div>
</div>
```

---

## =� Layout & Spacing Rules

### **Grid System - MANDATORY**
```typescript
// MANDATORY Grid Patterns
<div className="grid grid-cols-5 gap-4">          {/* Metric cards */}
<div className="grid grid-cols-1 lg:grid-cols-3 gap-6">  {/* Content sections */}
<div className="grid grid-cols-1 lg:grid-cols-2 gap-6">  {/* Two-column layout */}
```

### **Spacing Standards - MANDATORY**
```typescript
// MANDATORY Spacing Scale (Tailwind)
p-3   // Small padding (12px)
p-4   // Medium padding (16px) 
p-6   // Large padding (24px)

gap-4 // Small gap (16px)
gap-6 // Medium gap (24px)

space-x-2 // Small horizontal spacing (8px)
space-x-3 // Medium horizontal spacing (12px)
space-x-4 // Large horizontal spacing (16px)

mb-2  // Small margin bottom (8px)
mb-4  // Medium margin bottom (16px)
mb-6  // Large margin bottom (24px)
```

### **Responsive Design - MANDATORY**
```typescript
// MANDATORY Responsive Patterns
className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5"  // Responsive grids
className="hidden md:block"                                  // Show/hide elements
className="flex-col md:flex-row"                            // Responsive flex direction
```

---

## =' TypeScript Requirements

### **Interface Standards - MANDATORY**
```typescript
// MANDATORY Base Interfaces
interface BaseProps {
  children?: React.ReactNode;
  className?: string;
  testId?: string;
}

// MANDATORY Component Props Pattern
interface PageComponentProps extends BaseProps {
  title: string;
  data?: any[];
  loading?: boolean;
  onAction?: (action: string, data?: any) => void;
}

// MANDATORY Data Interfaces
interface Employee {
  id: string;
  code: string;
  firstName: string;
  lastName: string;
  email: string;
  department: Department;
  status: 'ACTIVE' | 'INACTIVE' | 'TERMINATED';
}
```

### **Event Handlers - MANDATORY**
```typescript
// MANDATORY Event Handler Pattern
const handleTabChange = useCallback((tabId: string) => {
  setActiveTab(tabId);
  // Optional: Update URL, fetch data, etc.
}, []);

const handleAction = useCallback((action: string, data?: any) => {
  switch (action) {
    case 'edit':
      // Handle edit
      break;
    case 'delete':
      // Handle delete
      break;
    default:
      console.warn('Unknown action:', action);
  }
}, []);
```

---

## <� Performance Requirements

### **React Performance - MANDATORY**
```typescript
// MANDATORY Memoization for Lists
const MetricCard = React.memo<MetricCardProps>(({ title, value, change, positive, icon }) => {
  // Component implementation
});

// MANDATORY useMemo for Expensive Calculations
const filteredData = useMemo(() => {
  return data.filter(item => item.status === 'ACTIVE');
}, [data]);

// MANDATORY useCallback for Event Handlers
const handleClick = useCallback(() => {
  // Event handling logic
}, [dependency]);
```

### **Code Splitting - MANDATORY**
```typescript
// MANDATORY Lazy Loading for Tabs
const DashboardTab = React.lazy(() => import('./tabs/DashboardTab'));
const EmployeesTab = React.lazy(() => import('./tabs/EmployeesTab'));

// MANDATORY Suspense Wrapper
<Suspense fallback={<div>Loading...</div>}>
  <TabComponent />
</Suspense>
```

---

## =� Accessibility Requirements

### **ARIA Labels - MANDATORY**
```typescript
// MANDATORY Accessibility Attributes
<button
  aria-label="Toggle sidebar"
  aria-expanded={!sidebarCollapsed}
  role="button"
>
  {/* Button content */}
</button>

<div role="tabpanel" aria-labelledby={`tab-${activeTab}`}>
  {/* Tab content */}
</div>
```

### **Keyboard Navigation - MANDATORY**
```typescript
// MANDATORY Keyboard Support
const handleKeyPress = (event: React.KeyboardEvent) => {
  if (event.key === 'Enter' || event.key === ' ') {
    event.preventDefault();
    handleAction();
  }
};

<div
  tabIndex={0}
  onKeyPress={handleKeyPress}
  role="button"
  aria-label="Clickable card"
>
  {/* Card content */}
</div>
```

---

## =� Prohibited Patterns

### **NEVER USE:**
1. **Inline Styles**: Use Tailwind classes only
2. **CSS Modules**: Use Tailwind CSS exclusively
3. **Other Icon Libraries**: Only Lucide React icons
4. **Bootstrap**: Use Tailwind CSS and Material UI only
5. **jQuery**: React patterns only
6. **Class Components**: Functional components only
7. **Untyped Props**: All props must be typed
8. **Hard-coded Colors**: Use semantic color variables
9. **Fixed Heights**: Use responsive/flexible layouts
10. **Page Scrolling**: Use tab-based navigation

### **AVOID:**
- Nested ternary operators (use early returns)
- Large component files (> 500 lines)
- Prop drilling (use context/state management)
- Magic numbers (use named constants)
- Console.log in production code

---

## =� File Naming Conventions

### **File Structure - MANDATORY**
```
src/
   pages/
      Dashboard/
         DashboardPage.tsx          # Main page component
         tabs/
            OverviewTab.tsx        # Tab components
            MetricsTab.tsx
         components/
             MetricCard.tsx         # Page-specific components
             QuickActions.tsx
   components/
      ui/                            # Reusable UI components
         Button.tsx
         Card.tsx
         Modal.tsx
      layout/                        # Layout components
         Sidebar.tsx
         Header.tsx
         Footer.tsx
      forms/                         # Form components
          Input.tsx
          Select.tsx
   hooks/                             # Custom hooks
      useAuth.tsx
      useTheme.tsx
   services/                          # API services
      graphql/
      mock/
   types/                             # TypeScript types
      employee.ts
      common.ts
   utils/                             # Utility functions
       constants.ts
       helpers.ts
```

### **Component Naming - MANDATORY**
- **PascalCase**: All component files and exports
- **Descriptive Names**: `EmployeeManagementPage`, `MetricCard`, `QuickActionButton`
- **Type Suffix**: Interfaces end with `Props`, `Config`, `Data`

---

## >� Testing Requirements

### **Testing Pattern - MANDATORY**
```typescript
// MANDATORY Test Structure
import { render, screen, fireEvent } from '@testing-library/react';
import { MetricCard } from '../MetricCard';

describe('MetricCard', () => {
  const defaultProps = {
    title: 'Test Metric',
    value: 100,
    change: 5,
    positive: true,
    period: 'vs last month',
    icon: Users,
  };

  it('renders metric card with correct data', () => {
    render(<MetricCard {...defaultProps} />);
    
    expect(screen.getByText('Test Metric')).toBeInTheDocument();
    expect(screen.getByText('100')).toBeInTheDocument();
    expect(screen.getByText('5%')).toBeInTheDocument();
  });

  it('handles click events', () => {
    const handleClick = jest.fn();
    render(<MetricCard {...defaultProps} onClick={handleClick} />);
    
    fireEvent.click(screen.getByRole('button'));
    expect(handleClick).toHaveBeenCalledTimes(1);
  });
});
```

---

## =
 Code Review Checklist

### **Before Submitting Code - MANDATORY CHECKS:**
- [ ] **Layout Structure**: Follows mandatory sidebar + header + tabs + main + footer pattern
- [ ] **Dark Mode**: All components support dark mode classes
- [ ] **Icons**: Only Lucide React icons used with correct sizes
- [ ] **Colors**: Semantic color system used throughout
- [ ] **Typography**: Consistent text sizing and weights
- [ ] **Spacing**: Standard Tailwind spacing classes used
- [ ] **Responsive**: Mobile-first responsive design implemented
- [ ] **TypeScript**: All props and interfaces properly typed
- [ ] **Performance**: React.memo, useMemo, useCallback used appropriately
- [ ] **Accessibility**: ARIA labels and keyboard navigation implemented
- [ ] **Testing**: Component tests written and passing
- [ ] **Animations**: Smooth transitions and hover effects implemented

---

## =� Development Workflow

### **Page Development Process:**
1. **Analyze Requirements**: Review BRD and functional requirements
2. **Design Components**: Plan component structure and data flow
3. **Implement Layout**: Start with mandatory layout structure
4. **Add Components**: Build using approved component patterns
5. **Style with Tailwind**: Apply consistent styling and dark mode
6. **Add Interactions**: Implement event handlers and state management
7. **Test Thoroughly**: Unit tests, accessibility, and responsiveness
8. **Code Review**: Ensure all patterns and standards are followed
9. **Integration**: Connect with GraphQL APIs
10. **Performance Optimization**: Apply memoization and lazy loading

### **Quality Gates:**
- **Design Review**: UI/UX approval required
- **Code Review**: Senior developer approval required
- **Testing**: 80%+ test coverage required
- **Accessibility**: WCAG 2.1 AA compliance required
- **Performance**: Core Web Vitals thresholds met

---

## <� Summary

This document establishes the **non-negotiable standards** for NEXUS frontend development. The `hrms_nexus_sample_page.tsx` file demonstrates all these patterns in action and serves as the **reference implementation**.

**Key Principles:**
1. **Consistency**: Every page follows the same layout and component patterns
2. **Quality**: Professional UI with smooth animations and dark mode support
3. **Performance**: Optimized React patterns with proper memoization
4. **Accessibility**: WCAG compliant with keyboard navigation and ARIA labels
5. **Maintainability**: Clean TypeScript code with comprehensive testing

**Non-Compliance = Code Rejection**
Any code that doesn't follow these patterns will be rejected during code review. The sample page is the gold standard that all development must match.

---

*This document is the **authoritative guide** for NEXUS frontend development. When in doubt, refer to the sample implementation and follow these established patterns.*