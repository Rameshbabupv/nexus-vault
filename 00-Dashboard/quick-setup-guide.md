---
tags: setup, getting-started, git, development
created: 2025-08-27
priority: high
---

# Quick Setup Guide - Get Running in 10 Minutes ⚡

## 🚀 Prerequisites
- Node.js 18+ installed
- Git installed
- Obsidian installed (optional)

## 📥 1. Clone Repository
```bash
git clone git@github.com:Rameshbabupv/nexus-frontend.git
cd nexus-frontend
```

## 📦 2. Install Dependencies
```bash
# Install root dependencies
npm install

# Install employee module dependencies
cd modules/employee-module
npm install

# Install masters module dependencies  
cd ../masters-module
npm install

# Return to root
cd ../..
```

## 🚀 3. Start All Applications
```bash
# One command to start everything
./start-all.sh
```

**Applications will be available at:**
- **Shell**: http://localhost:3000
- **Employee Module**: http://localhost:3001  
- **Masters Module**: http://localhost:3002

## ✅ 4. Verify Setup
1. Open http://localhost:3000
2. Click "Employee" - should load without errors
3. Click "Administration → Company Master" - should show company form
4. Check browser console - no errors

## 🧠 5. Open Obsidian Vault (Optional)
1. Open Obsidian
2. File → Open folder as vault
3. Select `nexus-frontend/obsidian-vault`
4. Start with [[README]] for project overview

## 🛑 Common Issues

### Ports Already in Use
```bash
# Check what's using the ports
lsof -ti:3000 -ti:3001 -ti:3002

# Kill processes if needed  
./stop-all.sh
```

### Module Federation Errors
```bash
# Clean and rebuild everything
npm run clean
./start-all.sh
```

### Dependencies Issues
```bash
# Clear all node_modules and reinstall
rm -rf node_modules modules/*/node_modules
npm install
cd modules/employee-module && npm install
cd ../masters-module && npm install
```

## 📞 Need Help?
- **Check**: [[Project Status]] for current known issues
- **Ask**: Team lead or in project channels
- **Debug**: Check browser console for specific errors

---

**Setup Time**: ~5-10 minutes  
**Next Step**: Read [[README]] for project overview