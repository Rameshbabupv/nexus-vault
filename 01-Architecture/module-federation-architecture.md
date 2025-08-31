---
tags: architecture, module-federation, micro-frontend
created: 2025-08-27
updated: 2025-08-27
---

# Module Federation Architecture

## 🏗️ Overview

Nexus HRMS uses **Vite Module Federation** to create a scalable micro-frontend architecture where each module can be developed, deployed, and maintained independently.

## 🎯 Architecture Principles

### Core Concepts
- **Shell Application**: Orchestrates navigation and module loading
- **Remote Modules**: Independent applications exposing components
- **Shared Dependencies**: React, ReactDOM, Material-UI shared across modules
- **Build Coordination**: Automated build processes for federation files

### Benefits Achieved
- ✅ **Independent Development**: Teams work on separate modules
- ✅ **Independent Deployment**: Modules can be updated without affecting others
- ✅ **Shared Resources**: Common libraries loaded once
- ✅ **Scalable Architecture**: Easy to add new modules

---

## 🚀 Current Architecture

```mermaid
graph TB
    Shell[Shell App :3000] --> Employee[Employee Module :3001]
    Shell --> Masters[Masters Module :3002]
    Shell --> Future1[Payroll Module :3003]
    Shell --> Future2[Reports Module :3004]
    
    subgraph Shared Dependencies
        React[React 18.3.1]
        MUI[Material-UI 5.18.0]
        Router[React Router]
    end
    
    Shell -.->|shares| React
    Employee -.->|shares| React
    Masters -.->|shares| React
```

## 📦 Module Configuration

### Shell Application (Port 3000)

**Location**: `/vite.config.ts`

```typescript
export default defineConfig({
  plugins: [
    react(),
    federation({
      name: 'shell',
      remotes: {
        employeeModule: 'http://localhost:3001/assets/remoteEntry.js',
        mastersModule: 'http://localhost:3002/assets/remoteEntry.js'
      },
      shared: {
        react: {
          singleton: true,
          strictVersion: true,
          requiredVersion: '18.3.1',
          eager: true
        },
        'react-dom': {
          singleton: true,
          strictVersion: true,
          requiredVersion: '18.3.1',
          eager: true
        },
        '@mui/material': {
          singleton: true,
          requiredVersion: '^5.18.0'
        }
      }
    })
  ]
})
```

### Employee Module (Port 3001)

**Location**: `/modules/employee-module/vite.config.ts`

```typescript
export default defineConfig({
  plugins: [
    react(),
    federation({
      name: 'employee_module',
      filename: 'remoteEntry.js',
      exposes: {
        './Employee': './src/EmployeeApp'
      },
      shared: {
        react: {
          singleton: true,
          strictVersion: true,
          requiredVersion: '18.3.1',
          eager: true
        },
        'react-dom': {
          singleton: true,
          strictVersion: true,
          requiredVersion: '18.3.1',
          eager: true
        },
        '@mui/material': {
          singleton: true,
          requiredVersion: '^5.18.0'
        }
      }
    })
  ]
})
```

### Masters Module (Port 3002)

**Location**: `/modules/masters-module/vite.config.ts`

```typescript
export default defineConfig({
  plugins: [
    react(),
    federation({
      name: 'masters_module',
      filename: 'remoteEntry.js',
      exposes: {
        './CompanyMaster': './src/components/CompanyMaster/ReactContextVersion'
      },
      shared: {
        react: {
          singleton: true,
          strictVersion: true,
          requiredVersion: '18.3.1',
          eager: true
        },
        'react-dom': {
          singleton: true,
          strictVersion: true,
          requiredVersion: '18.3.1',
          eager: true
        },
        '@mui/material': {
          singleton: true,
          requiredVersion: '^5.18.0'
        }
      }
    })
  ]
})
```

---

## 🛠️ State Management Standard

### ✅ Approved Pattern: React Context API

**Decision Date**: August 14, 2025  
**Rationale**: Module Federation + Zustand incompatibility resolved

```typescript
// Standardized Context Pattern
interface ModuleContextType {
  // Core state
  data: any[]
  loading: boolean
  error: string | null
  
  // UI state
  currentView: string
  selectedItem: any | null
  
  // Actions
  setData: (data: any[]) => void
  setLoading: (loading: boolean) => void
  setError: (error: string | null) => void
  setCurrentView: (view: string) => void
  setSelectedItem: (item: any) => void
}

const ModuleProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [data, setData] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [currentView, setCurrentView] = useState('list')
  const [selectedItem, setSelectedItem] = useState(null)

  const value = {
    data, loading, error, currentView, selectedItem,
    setData, setLoading, setError, setCurrentView, setSelectedItem
  }

  return <ModuleContext.Provider value={value}>{children}</ModuleContext.Provider>
}
```

### 🚫 Deprecated Patterns
- **useState Only**: Limited scalability
- **Zustand**: Module Federation React hooks conflicts

---

## 🔧 Development Workflow

### Server Management Scripts

**Location**: Project root

#### `start-all.sh`
```bash
#!/bin/bash
echo "🚀 Starting all Nexus HRMS applications..."

# Build and start employee module
cd modules/employee-module
npm run build
npm run preview &
EMPLOYEE_PID=$!

# Build and start masters module  
cd ../masters-module
npm run build
npm run preview &
MASTERS_PID=$!

# Build and start shell
cd ../..
npm run build
npm run preview &
SHELL_PID=$!

echo "✅ All applications started:"
echo "   Shell: http://localhost:3000"
echo "   Employee: http://localhost:3001"
echo "   Masters: http://localhost:3002"
```

#### `stop-all.sh`
```bash
#!/bin/bash
echo "🛑 Stopping all Nexus HRMS applications..."
pkill -f "vite preview"
echo "✅ All applications stopped"
```

#### `status.sh`
```bash
#!/bin/bash
echo "📊 Nexus HRMS Application Status:"
lsof -ti:3000 && echo "✅ Shell (3000): Running" || echo "❌ Shell (3000): Stopped"
lsof -ti:3001 && echo "✅ Employee (3001): Running" || echo "❌ Employee (3001): Stopped"
lsof -ti:3002 && echo "✅ Masters (3002): Running" || echo "❌ Masters (3002): Stopped"
```

### Development Best Practices

1. **Always run in preview mode**: Required for Module Federation files
2. **Build before preview**: Ensures latest federation artifacts
3. **Coordinate startups**: Use `start-all.sh` for proper sequencing
4. **Port consistency**: Never change assigned ports

---

## 🧪 Testing Strategy

### Federation Testing Scripts

**Location**: `/test-federation-standardization.sh`

```bash
#!/bin/bash
echo "🧪 Testing Module Federation Standardization..."

echo "📦 Test 1: Verifying shell configuration..."
if grep -q "strictVersion.*true" vite.config.ts; then
    echo "✅ Test 1.1 PASS: strictVersion enabled in shell"
else
    echo "❌ Test 1.1 FAIL: strictVersion not enabled in shell"
fi

echo "📦 Test 2: Verifying employee module configuration..."
if grep -q "strictVersion.*true" modules/employee-module/vite.config.ts; then
    echo "✅ Test 2.1 PASS: strictVersion enabled in employee module"
else
    echo "❌ Test 2.1 FAIL: strictVersion not enabled in employee module"
fi

echo "📦 Test 3: Verifying masters module configuration..."
if grep -q "strictVersion.*true" modules/masters-module/vite.config.ts; then
    echo "✅ Test 3.1 PASS: strictVersion enabled in masters module"
else
    echo "❌ Test 3.1 FAIL: strictVersion not enabled in masters module"
fi

echo "🔄 Test 4: Verifying shared dependency versions..."
# Additional version consistency checks...
```

### Integration Testing Approach

1. **Unit Tests**: Individual module functionality
2. **Integration Tests**: Cross-module communication
3. **Federation Tests**: Module loading and sharing
4. **Performance Tests**: Loading times and memory usage

---

## 🚧 Known Issues & Solutions

### ✅ Resolved Issues

#### React Hooks Error (Aug 14, 2025)
**Problem**: "Cannot read properties of null (reading 'useRef')"  
**Root Cause**: Zustand's `useSyncExternalStoreWithSelector` + Module Federation conflict  
**Solution**: Migrated to React Context API  
**Status**: ✅ Completely resolved

#### Version Mismatches (Aug 27, 2025)
**Problem**: Inconsistent React/Material-UI versions across modules  
**Solution**: Standardized `strictVersion: true` + exact version matching  
**Status**: ✅ Resolved with testing framework

### 🔍 Monitoring Areas

1. **Bundle Size**: Monitor shared dependency impact
2. **Loading Performance**: Track module initialization times
3. **Memory Usage**: Watch for duplicate dependencies
4. **Error Boundaries**: Ensure graceful module failure handling

---

## 🎯 Future Enhancements

### Planned Improvements

1. **Dynamic Module Loading**: On-demand module initialization
2. **Module Versioning**: Support for gradual module updates  
3. **Error Recovery**: Advanced error boundary strategies
4. **Performance Monitoring**: Real-time federation metrics

### Scalability Considerations

- **Module Splitting**: Break large modules into smaller chunks
- **Lazy Loading**: Implement route-based code splitting
- **Caching Strategy**: Optimize shared dependency caching
- **CDN Integration**: Serve federation files from CDN

---

## 📖 References

### Key Files
- [[React Context API Standard]]
- [[Server Management Scripts]]
- [[Backend Integration Spec]]
- [[Development Setup Guide]]

### External Resources
- [Vite Module Federation Plugin](https://github.com/originjs/vite-plugin-federation)
- [Module Federation Concepts](https://webpack.js.org/concepts/module-federation/)
- [React 18 + Module Federation Best Practices](https://dev.to/react-federation)

---

*Architecture documented by: Technical Lead*  
*Last reviewed: 2025-08-27*  
*Next review: Monthly or on major changes*