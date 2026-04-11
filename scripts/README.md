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

### `scaffold-module.ps1`
**Purpose:** Scaffold a new feature module with the full standard WorkHub FE architecture

**Usage:**
```powershell
.\scripts\scaffold-module.ps1 -name <module-name>
```

**Parameters:**
- `-name` — Module name in kebab-case (e.g., `invoices`, `time-tracking`)

**What it generates** under `src/modules/<name>/`:
- `types/<name>.types.ts` — Domain interfaces + query params type
- `types/index.ts` — Barrel
- `api/<name>.api.ts` — CRUD API functions (get list, get by id, create, update, delete)
- `api/queryKeys.ts` — Query key factory (`<name>Keys`)
- `api/index.ts` — Barrel
- `hooks/use<Name>s.ts` — List query hook
- `hooks/use<Name>.ts` — Detail query hook
- `hooks/use<Name>Mutations.ts` — Create/update/delete mutation hooks
- `hooks/index.ts` — Barrel
- `validators/<name>.validators.ts` — Zod create/update schemas
- `components/<Name>List.tsx` — List component stub
- `components/index.ts` — Barrel
- `pages/<Name>Page.tsx` — Page component stub
- `pages/index.ts` — Barrel
- `hooks/__tests__/use<Name>s.test.ts` — Hook test stub
- `index.ts` — Public module barrel

**Examples:**
```powershell
.\scripts\scaffold-module.ps1 -name invoices
.\scripts\scaffold-module.ps1 -name time-tracking
```

**When to use:**
- Starting a brand new feature module
- Ensuring consistent structure across all modules

---

## 🚀 Quick Reference

| Task | Script | Command |
|------|--------|---------|
| Check for outdated packages | check-deps.ps1 | `.\scripts\check-deps.ps1` |
| Clean install dependencies | clean-install.ps1 | `.\scripts\clean-install.ps1` |
| Scaffold a new feature module | scaffold-module.ps1 | `.\scripts\scaffold-module.ps1 -name <name>` |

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



