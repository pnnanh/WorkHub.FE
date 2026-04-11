# 📚 Reference Guide

Quick reference for common issues, frequently asked questions, and terminology.

**Last Updated:** March 2026

---

## 📋 Table of Contents

1. Troubleshooting
2. FAQ
3. Glossary
4. Keyboard Shortcuts
5. Command Reference

---

## 🔧 Troubleshooting

### Installation Issues

#### npm install fails

### Error

```text
npm ERR! code ERESOLVE
npm ERR! ERESOLVE unable to resolve dependency tree
```

### Solution

```bash
# Clear npm cache
npm cache clean --force

# Delete node_modules and package-lock.json
rm -rf node_modules package-lock.json

# Reinstall
npm install
```

#### Port already in use

### Error (2)

```text
Port 5173 is already in use
```

### Solution (2)

```bash
# Option 1: Kill process using port
# Windows
netstat -ano | findstr :5173
taskkill /PID <PID> /F

# Option 2: Use different port
npm run dev -- --port 3001
```

#### Module not found

### Error (3)

```text
Cannot find module '@/shared/components/Button'
```

### Solution (3)

- Check import path is correct
- Verify `tsconfig.json` has correct path aliases:

```json
{
  "compilerOptions": {
    "paths": {
      "@/*": ["./src/*"]
    }
  }
}
```

- Restart dev server

### Development Server Issues

#### White screen / blank page

### Causes

- JavaScript errors
- Missing environment variables
- API connection issues

### Solutions

1. **Check browser console:**
   - Open DevTools (F12)
   - Look for error messages

2. **Verify environment variables:**

   ```bash
   # Check .env.development exists
   cat .env.development
   ```

3. **Check API connection:**

   ```typescript
   // Test API endpoint
   fetch('http://localhost:5188/api/health')
     .then(res => res.json())
     .then(console.log)
     .catch(console.error)
   ```

#### Hot reload not working

### Solutions (2)

```bash
# 1. Restart dev server
# Ctrl+C to stop, then:
npm run dev

# 2. Clear Vite cache
rm -rf node_modules/.vite
npm run dev

# 3. Check file watcher limits (Linux)
echo fs.inotify.max_user_watches=524288 | sudo tee -a /etc/sysctl.conf
sudo sysctl -p
```

#### Slow dev server startup

### Causes (2)

- Large node_modules
- Many files in project
- Antivirus scanning

### Solutions (3)

```bash
# Add exclusions to antivirus for:
# - node_modules/
# - .vite/
# - dist/

# Use Vite optimization
# vite.config.ts
export default defineConfig({
  optimizeDeps: {
    include: ['react', 'react-dom', 'react-router-dom'],
  },
});
```

### Build Issues

#### Build fails with TypeScript errors

### Solution (4)

```bash
# Check specific errors
npm run type-check

# Fix errors, then rebuild
npm run build
```

#### Out of memory during build

### Error (4)

```text
FATAL ERROR: Ineffective mark-compacts near heap limit
```

### Solution (5)

```bash
# Increase Node.js memory
set NODE_OPTIONS=--max_old_space_size=4096
npm run build
```

#### Build succeeds but app doesn't work

### Causes (3)

- Wrong API endpoints
- Missing environment variables
- CORS issues

### Solutions (4)

1. Check `.env.production`
2. Verify API is accessible
3. Check browser console for errors

### API Issues

#### 401 Unauthorized errors

### Causes (4)

- Token expired
- Invalid token
- No token

### Solutions (5)

```typescript
// Access token is in-memory only (tokenStore), not persisted to localStorage.
// Check refresh token/user persistence keys instead:
console.log(localStorage.getItem('workhub_refresh_token'));
console.log(localStorage.getItem('workhub_user'));

// Test token validity
const response = await fetch('/api/auth/verify', {
  headers: {
    'Authorization': `Bearer ${token}`
  }
});
```

#### CORS errors

### Error (5)

```text
Access to fetch at 'http://localhost:5188' from origin 
'http://localhost:5173' has been blocked by CORS policy
```

### Solution (6)

- Backend must allow frontend origin
- Check backend CORS configuration:

```csharp
// Backend (C#)
app.UseCors(policy => policy
  .WithOrigins("http://localhost:5173")
  .AllowAnyMethod()
  .AllowAnyHeader()
  .AllowCredentials()
);
```

#### Network request failed

### Causes (5)

- API server not running
- Wrong API URL
- Firewall blocking

### Solutions (6)

```bash
# 1. Verify API is running
curl http://localhost:5188/api/health

# 2. Check API_BASE_URL in .env
VITE_API_BASE_URL=http://localhost:5188

# 3. Check firewall/antivirus settings
```

### React Query Issues

#### Infinite refetch loop

### Cause

- Query key changes on every render

### Solution (7)

```typescript
// ❌ Bad - new object on every render
useQuery({ queryKey: ['tasks', { status: 'active' }] })

// ✅ Good - stable object reference
const filters = useMemo(() => ({ status: 'active' }), []);
useQuery({ queryKey: ['tasks', filters] })
```

#### Data not updating after mutation

### Cause (2)

- Cache not invalidated

### Solution (8)

```typescript
const mutation = useMutation({
  mutationFn: updateTask,
  onSuccess: () => {
    // Invalidate queries
    queryClient.invalidateQueries({ queryKey: ['tasks'] });
  },
});
```

### State Management Issues

#### Zustand store not updating

### Cause (3)

- Not using set() correctly

### Solution (9)

```typescript
// ✅ Correct
set((state) => ({ count: state.count + 1 }))

// ❌ Wrong - mutating state directly
set((state) => { state.count++; return state; })
```

### Testing Issues

#### Tests fail with "not wrapped in act(...)"

### Solution (10)

```typescript
// Use waitFor for async operations
import { waitFor } from '@testing-library/react';

await waitFor(() => {
  expect(screen.getByText('Loading...')).not.toBeInTheDocument();
});
```

#### Mock not working

### Solution (11)

```typescript
// Mock before importing component
vi.mock('./api/tasks', () => ({
  getTasks: vi.fn().mockResolvedValue([])
}));

import { TaskList } from './TaskList';
```

---

## ❓ FAQ

### General

**Q: What is WorkHub?**  
A: WorkHub is a comprehensive workplace collaboration platform with task management, team communication, file sharing, and calendar features.

**Q: What tech stack does WorkHub use?**  
A: React 18, TypeScript, TanStack Query, Zustand, Tailwind CSS, Vite.

**Q: Where is the backend repository?**  
A: Backend is separate repository using .NET 8, Entity Framework Core, PostgreSQL, GraphQL.

### Development

**Q: How do I add a new module?**  
A: Follow [Module Architecture Guide](ARCHITECTURE.md#module-architecture) to create proper structure with api/, components/, hooks/, pages/, types/.

**Q: How do I add a new API endpoint?**  
A:

1. Add to `src/modules/[module]/api/[module].api.ts`
2. Create TypeScript types
3. Use in React Query hook
4. Invalidate cache after mutations

**Q: Should I use REST or GraphQL?**  
A: Use REST for CRUD operations, GraphQL for complex queries with related data. See [API Integration](DEVELOPMENT_GUIDE.md#api-integration).

**Q: How do I handle authentication?**  
A: Use `useAuth()` from core auth context. Access token is stored in memory (`tokenStore`), refresh token in localStorage for session restore. See [Auth Module](modules/01_AUTH.md).

**Q: How do I add real-time features?**  
A: Use SignalR via `@/core/api/signalr.config.ts`. Subscribe to events in components. See [Real-time Guide](DEVELOPMENT_GUIDE.md#real-time).

**Q: How do I add translations?**  
A: Add to `public/locales/[lang]/[namespace].json`, use `t('key')` in components. See [i18n Guide](DEVELOPMENT_GUIDE.md#i18n).

**Q: How do I style components?**  
A: Use Tailwind CSS utility classes. For custom styles, use CSS modules or styled-components. See [Component Guide](COMPONENT_LIBRARY.md).

**Q: How do I add a new route?**  
A: Add to `src/config/routes.config.ts` and `src/router/index.tsx`. Use `<PrivateRoute>` for protected routes.

**Q: How do I handle forms?**  
A: Use React Hook Form with Zod validation. See [Form Handling](DEVELOPMENT_GUIDE.md#forms).

**Q: How do I test components?**  
A: Use Vitest + React Testing Library. See [Testing Guide](DEVELOPMENT_GUIDE.md#testing).

### Deployment

**Q: How do I deploy to production?**  
A: `npm run build` then deploy `dist/` folder to static hosting. See [Deployment Guide](DEPLOYMENT.md).

**Q: What environment variables do I need?**  
A: See [Environment Configuration](DEPLOYMENT.md#environment-configuration). Minimum: `VITE_API_BASE_URL`.

**Q: Can I deploy to Vercel/Netlify?**  
A: Yes! Both support Vite projects out of the box. See [Static Hosting](DEPLOYMENT.md#option-1-static-hosting).

**Q: How do I enable HTTPS?**  
A: Configure SSL certificate on your hosting provider or use reverse proxy (nginx) with Let's Encrypt.

**Q: How do I optimize performance?**  
A: See [Performance Optimization](DEPLOYMENT.md#performance-optimization) for code splitting, lazy loading, caching strategies.

### Troubleshooting

**Q: Why is my component not re-rendering?**  
A: Check if state is being updated correctly. Use React DevTools to inspect state changes.

**Q: Why are my API calls failing?**  
A: Check:

1. API server is running
2. Correct API URL in .env
3. CORS configured on backend
4. Valid auth token

**Q: How do I debug React Query?**  
A: Use React Query DevTools:

```typescript
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';

<QueryClientProvider client={queryClient}>
  <App />
  <ReactQueryDevtools initialIsOpen={false} />
</QueryClientProvider>
```

**Q: My changes aren't showing up. What do I do?**  
A:

1. Hard refresh browser (Ctrl+Shift+R)
2. Clear Vite cache (`rm -rf node_modules/.vite`)
3. Restart dev server

---

## 📖 Glossary

### General Terms

**SPA (Single Page Application)**  
Web application that loads a single HTML page and dynamically updates content without page reloads.

**SSR (Server-Side Rendering)**  
Rendering React components on the server instead of client.

**CSR (Client-Side Rendering)**  
Rendering React components in the browser.

**PWA (Progressive Web App)**  
Web app that works offline and can be installed on devices.

### React Terms

**Component**  
Reusable piece of UI. Can be function or class component.

**Hook**  
Function that lets you use React features (useState, useEffect, etc.).

**Props**  
Data passed from parent to child component. Immutable.

**State**  
Mutable data managed within component.

**Context**  
Way to pass data through component tree without props drilling.

**Ref**  
Reference to DOM element or value that persists across renders.

**Effect**  
Side effect that runs after render (useEffect).

**Memoization**  
Caching computed values to avoid recalculation (useMemo).

**Reconciliation**  
Process React uses to update DOM efficiently.

**Virtual DOM**  
In-memory representation of actual DOM for efficient updates.

### State Management

**Store**  
Centralized state container. We use Zustand.

**Action**  
Function that updates store state.

**Selector**  
Function that extracts specific data from store.

**Middleware**  
Function that intercepts actions before they reach store.

**Immer**  
Library for immutable state updates using mutable syntax.

### Data Fetching

**React Query**  
Data fetching and caching library (@tanstack/react-query).

**Query**  
Read operation that fetches data from API.

**Mutation**  
Write operation that modifies data on server.

**Cache**  
Stored query results for faster access.

**Invalidation**  
Marking cached data as stale to trigger refetch.

**Optimistic Update**  
Updating UI before server confirms change.

**Stale Time**  
Duration before cached data is considered outdated.

**Cache Time**  
Duration before unused data is garbage collected.

### TypeScript

**Interface**  
TypeScript contract defining object shape.

**Type**  
Alias for any TypeScript type.

**Generic**  
Reusable type with type parameters: `Array<T>`.

**Union Type**  
Type that can be one of several types: `string | number`.

**Type Guard**  
Function that narrows type: `typeof x === 'string'`.

**Enum**  
Set of named constants.

**Utility Types**  
Built-in TypeScript helpers: `Partial<T>`, `Pick<T, K>`, `Omit<T, K>`.

### Build Tools

**Vite**  
Fast build tool and dev server for modern web apps.

**Bundle**  
Combined output of all modules into single/few files.

**Code Splitting**  
Breaking bundle into smaller chunks loaded on demand.

**Tree Shaking**  
Removing unused code from bundle.

**Hot Module Replacement (HMR)**  
Updating modules without full page reload.

**Source Map**  
Mapping between compiled and source code for debugging.

### API

**REST**  
Architectural style using HTTP methods (GET, POST, PUT, DELETE).

**GraphQL**  
Query language for APIs with flexible data fetching.

**Endpoint**  
URL where API can be accessed.

**CORS (Cross-Origin Resource Sharing)**  
Security mechanism controlling cross-origin HTTP requests.

**JWT (JSON Web Token)**  
Secure way to transmit information between parties.

**Webhook**  
HTTP callback triggered by event.

**Rate Limiting**  
Restricting number of API requests per time period.

### Real-time

**WebSocket**  
Two-way communication channel over single TCP connection.

**SignalR**  
Library for real-time web functionality (.NET).

**Server-Sent Events (SSE)**  
Server pushes updates to client over HTTP.

**Polling**  
Client repeatedly requests updates from server.

**Long Polling**  
Server holds request open until data available.

### Testing

**Unit Test**  
Test of single function/component in isolation.

**Integration Test**  
Test of multiple components working together.

**E2E Test**  
Test of entire application from user perspective.

**Mock**  
Fake implementation of dependency for testing.

**Spy**  
Function that records how it was called.

**Stub**  
Replacement function with predetermined behavior.

**Fixture**  
Test data used across multiple tests.

**Coverage**  
Percentage of code executed by tests.

### CSS

**Tailwind CSS**  
Utility-first CSS framework.

**Utility Class**  
Single-purpose class: `flex`, `text-center`, `bg-blue-500`.

**Responsive Design**  
Design that adapts to different screen sizes.

**Mobile-First**  
Designing for mobile, then scaling up.

**CSS Module**  
CSS file scoped to single component.

---

## ⌨️ Keyboard Shortcuts

### VS Code

| Shortcut | Action |
| ---------- | -------- |
| `Ctrl+P` | Quick Open file |
| `Ctrl+Shift+P` | Command Palette |
| `Ctrl+B` | Toggle Sidebar |
| `Ctrl+`` | Toggle Terminal |
| `Ctrl+/` | Toggle Comment |
| `Ctrl+D` | Select Next Occurrence |
| `Alt+Up/Down` | Move Line Up/Down |
| `Shift+Alt+Up/Down` | Copy Line Up/Down |
| `Ctrl+Shift+K` | Delete Line |
| `Ctrl+F` | Find |
| `Ctrl+H` | Replace |

### Browser DevTools

| Shortcut | Action |
| ---------- | -------- |
| `F12` | Open DevTools |
| `Ctrl+Shift+C` | Inspect Element |
| `Ctrl+Shift+J` | Console |
| `Ctrl+R` | Reload |
| `Ctrl+Shift+R` | Hard Reload |
| `Ctrl+Shift+Delete` | Clear Cache |

---

## 🛠️ Command Reference

### NPM Scripts

```bash
# Development
npm run dev              # Start dev server
npm run dev -- --port 3001  # Custom port

# Build
npm run build            # Production build
npm run preview          # Preview build

# Quality Checks
npm run lint             # Run ESLint
npm run lint:fix         # Fix lint issues
npm run type-check       # TypeScript check
npm run format           # Format with Prettier
npm test                 # Run tests
npm run test:ui          # Test UI
npm run test:coverage    # Test coverage

# Utilities
npm run clean            # Clean build artifacts
npm run deps:check       # Check dependencies
```

### Git Commands

```bash
# Branch
git checkout -b feature/name    # Create branch
git checkout develop            # Switch branch
git branch -d feature/name      # Delete branch

# Commit
git add .                       # Stage all
git commit -m "message"         # Commit
git commit --amend              # Amend last commit

# Sync
git pull origin develop         # Pull changes
git push origin feature/name    # Push branch
git rebase develop              # Rebase on develop

# Undo
git reset HEAD~1                # Undo last commit
git checkout -- file.tsx        # Discard changes
git stash                       # Stash changes
git stash pop                   # Apply stashed changes
```

### Docker Commands

```bash
# Build
docker build -t workhub-fe .

# Run
docker run -p 80:80 workhub-fe

# Cleanup
docker system prune -a          # Remove unused images
```

---

## 📞 Getting Help

### Still stuck

1. 📖 Check [Documentation](README.md)
2. 🔍 Search existing issues on GitHub
3. 💬 Ask in team chat
4. 📧 Email: <dev@workhub.com>

---

## 📚 Related Documents

- [Getting Started](GETTING_STARTED.md)
- [Architecture](ARCHITECTURE.md)
- [Development Guide](DEVELOPMENT_GUIDE.md)
- [Deployment](DEPLOYMENT.md)
- [Contributing](CONTRIBUTING.md)
- [Component Library](COMPONENT_LIBRARY.md)
