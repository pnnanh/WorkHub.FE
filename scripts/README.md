# 🛠️ Development Scripts

Utility scripts for WorkHub Frontend development and maintenance.

---

## 📜 Available Scripts

### `check-deps.ps1`
**Purpose:** Check npm dependencies for compatibility issues and vulnerabilities

**Usage:**
```powershell
.\scripts\check-deps.ps1
```

**What it does:**
- Checks for outdated packages
- Identifies security vulnerabilities
- Reports dependency conflicts
- Suggests updates

**When to use:**
- Before updating dependencies
- During security audits
- When troubleshooting build issues

---

### `clean-install.ps1`
**Purpose:** Perform a clean installation of all dependencies

**Usage:**
```powershell
.\scripts\clean-install.ps1
```

**What it does:**
- Deletes `node_modules/` folder
- Deletes `package-lock.json`
- Runs fresh `npm install`
- Clears npm cache

**When to use:**
- After pulling major changes
- When experiencing dependency issues
- After switching branches
- When package-lock.json has conflicts

**Equivalent to:**
```bash
rm -rf node_modules package-lock.json
npm cache clean --force
npm install
```

---

### `generate-structure-tree.ps1`
**Purpose:** Generate visual tree of project structure for documentation

**Usage:**
```powershell
# Display in console
.\scripts\generate-structure-tree.ps1

# Save to file
.\scripts\generate-structure-tree.ps1 > structure-output.txt
```

**What it does:**
- Creates visual tree diagram of project folders
- Excludes node_modules, .git, dist, .vite
- Shows up to 3-4 levels deep
- Useful for updating PROJECT_STRUCTURE.md

**When to use:**
- When updating documentation
- After adding new modules/folders
- For onboarding presentations
- To visualize project organization

**Output example:**
```
WorkHub.FE/
├── docs/
│   ├── INDEX.md
│   └── modules/
├── src/
│   ├── modules/
│   ├── core/
│   └── shared/
└── ...
```

---

## 🚀 Quick Reference

| Task | Script | Command |
|------|--------|---------|
| Check for outdated packages | check-deps.ps1 | `.\scripts\check-deps.ps1` |
| Clean install dependencies | clean-install.ps1 | `.\scripts\clean-install.ps1` |
| Generate structure tree | generate-structure-tree.ps1 | `.\scripts\generate-structure-tree.ps1` |

---

## 📝 Creating New Scripts

When creating new utility scripts:

1. **Use PowerShell (.ps1)** for Windows compatibility
2. **Add clear comments** explaining purpose
3. **Include usage examples** at the top of the file
4. **Update this README** with documentation
5. **Test thoroughly** before committing

**Script template:**
```powershell
# Script Purpose
# Usage: .\script-name.ps1 [options]
# Example: .\script-name.ps1 --verbose

Write-Host "Starting script..." -ForegroundColor Cyan

# Script logic here

Write-Host "✅ Script complete!" -ForegroundColor Green
```

---

## 🔒 Best Practices

- ✅ Test scripts on clean environment before sharing
- ✅ Handle errors gracefully with try-catch
- ✅ Use colored output for better readability
- ✅ Provide progress feedback for long operations
- ✅ Document all parameters and options
- ❌ Don't commit scripts that modify production systems
- ❌ Don't include hardcoded secrets or tokens
- ❌ Don't assume specific file paths (make configurable)

---

## 📞 Questions?

If you have questions about scripts or need a new utility script:
- Open an issue on GitHub
- Ask in team chat
- Contact: dev@workhub.com

---

**See also:** [Development Guide](../docs/DEVELOPMENT_GUIDE.md) | [Project Structure](../docs/PROJECT_STRUCTURE.md)



