# 🚀 Deployment Guide

Complete guide for building and deploying WorkHub Frontend to production.

**Last Updated:** March 2026

---

## 📋 Table of Contents

1. [Build Process](#build-process)
2. [Environment Configuration](#environment-configuration)
3. [Deployment Steps](#deployment-steps)
4. [Performance Optimization](#performance-optimization)
5. [Monitoring](#monitoring)

---

## 🔨 Build Process

### Development Build

```bash
# Start development server
npm run dev

# With custom port
npm run dev -- --port 3001

# With host exposure
npm run dev -- --host
```

### Production Build

```bash
# Build for production
npm run build

# Output directory: dist/
# Build time: ~30-60 seconds
```

**Build output:**
```
dist/
├── index.html
├── assets/
│   ├── index-[hash].js    # Main bundle
│   ├── vendor-[hash].js   # Vendor chunks
│   └── [module]-[hash].js # Code-split chunks
└── [static assets]
```

### Preview Production Build

```bash
# Preview production build locally
npm run preview

# Opens on http://localhost:4173
```

### Build Scripts

**package.json scripts:**
```json
{
  "scripts": {
    "dev": "vite",
    "build": "tsc && vite build",
    "preview": "vite preview",
    "build:staging": "vite build --mode staging",
    "build:production": "vite build --mode production"
  }
}
```

---

## ⚙️ Environment Configuration

### Environment Files

Create environment-specific files:

```
.env.development    # Development (local)
.env.staging        # Staging environment
.env.production     # Production environment
```

### Development Environment

**.env.development:**
```env
# API Configuration
VITE_API_BASE_URL=http://localhost:5188
VITE_GRAPHQL_URL=http://localhost:5188/graphql
VITE_SIGNALR_HUB_URL=http://localhost:5188

# App Configuration
VITE_APP_NAME=WorkHub (Dev)
VITE_APP_VERSION=1.0.0

# Feature Flags
VITE_ENABLE_GRAPHQL=true
VITE_ENABLE_REALTIME=true
VITE_ENABLE_DEBUG=true

# Telemetry
VITE_TELEMETRY_URL=
VITE_TELEMETRY_ENABLED=false
```

### Staging Environment

**.env.staging:**
```env
# API Configuration
VITE_API_BASE_URL=https://api-staging.workhub.com
VITE_GRAPHQL_URL=https://api-staging.workhub.com/graphql
VITE_SIGNALR_HUB_URL=https://api-staging.workhub.com

# App Configuration
VITE_APP_NAME=WorkHub (Staging)
VITE_APP_VERSION=1.0.0

# Feature Flags
VITE_ENABLE_GRAPHQL=true
VITE_ENABLE_REALTIME=true
VITE_ENABLE_DEBUG=true

# Telemetry
VITE_TELEMETRY_URL=https://telemetry.workhub.com
VITE_TELEMETRY_ENABLED=true
```

### Production Environment

**.env.production:**
```env
# API Configuration
VITE_API_BASE_URL=https://api.workhub.com
VITE_GRAPHQL_URL=https://api.workhub.com/graphql
VITE_SIGNALR_HUB_URL=https://api.workhub.com

# App Configuration
VITE_APP_NAME=WorkHub
VITE_APP_VERSION=1.0.0

# Feature Flags
VITE_ENABLE_GRAPHQL=true
VITE_ENABLE_REALTIME=true
VITE_ENABLE_DEBUG=false

# Telemetry
VITE_TELEMETRY_URL=https://telemetry.workhub.com
VITE_TELEMETRY_ENABLED=true
```

### Environment Variables in Code

**Accessing environment variables:**
```typescript
// src/config/app.config.ts
export const APP_CONFIG = {
  API_BASE_URL: import.meta.env.VITE_API_BASE_URL,
  APP_NAME: import.meta.env.VITE_APP_NAME,
  APP_VERSION: import.meta.env.VITE_APP_VERSION,
  ENABLE_GRAPHQL: import.meta.env.VITE_ENABLE_GRAPHQL === 'true',
} as const;
```

### Security Notes

- ⚠️ Never commit `.env.production` to repository
- ⚠️ Never include sensitive keys (API keys, secrets)
- ✅ Use environment variables for configuration only
- ✅ Secrets should be on backend, not frontend

---

## 📦 Deployment Steps

### Prerequisites

- [ ] Node.js 18+ installed on deployment server
- [ ] Backend API deployed and accessible
- [ ] Environment variables configured
- [ ] SSL certificate (for HTTPS)
- [ ] CDN configured (optional but recommended)

### Option 1: Static Hosting (Recommended)

Deploy as static files to any static hosting service:

**Supported platforms:**
- Vercel
- Netlify
- AWS S3 + CloudFront
- Azure Static Web Apps
- GitHub Pages
- Cloudflare Pages

#### Deploy to Vercel

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel

# Production deployment
vercel --prod
```

**vercel.json:**
```json
{
  "buildCommand": "npm run build",
  "outputDirectory": "dist",
  "framework": "vite",
  "rewrites": [
    { "source": "/(.*)", "destination": "/index.html" }
  ]
}
```

#### Deploy to Netlify

```bash
# Install Netlify CLI
npm i -g netlify-cli

# Deploy
netlify deploy

# Production deployment
netlify deploy --prod
```

**netlify.toml:**
```toml
[build]
  command = "npm run build"
  publish = "dist"

[[redirects]]
  from = "/*"
  to = "/index.html"
  status = 200
```

#### Deploy to AWS S3 + CloudFront

```bash
# Build
npm run build

# Upload to S3
aws s3 sync dist/ s3://your-bucket-name --delete

# Invalidate CloudFront cache
aws cloudfront create-invalidation \
  --distribution-id YOUR_DISTRIBUTION_ID \
  --paths "/*"
```

### Option 2: Docker Container

**Dockerfile:**
```dockerfile
# Build stage
FROM node:18-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

# Production stage
FROM nginx:alpine
COPY --from=builder /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/nginx.conf
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

**nginx.conf:**
```nginx
server {
  listen 80;
  server_name _;
  root /usr/share/nginx/html;
  index index.html;

  location / {
    try_files $uri $uri/ /index.html;
  }

  location /api {
    proxy_pass http://backend:5188;
    proxy_http_version 1.1;
    proxy_set_header Upgrade $http_upgrade;
    proxy_set_header Connection 'upgrade';
    proxy_set_header Host $host;
    proxy_cache_bypass $http_upgrade;
  }
}
```

**Build and run:**
```bash
# Build image
docker build -t workhub-frontend .

# Run container
docker run -p 80:80 workhub-frontend
```

### Option 3: Traditional Web Server

**Build and deploy:**
```bash
# 1. Build
npm run build

# 2. Copy dist/ to web server
scp -r dist/* user@server:/var/www/workhub

# 3. Configure web server (nginx/apache)
# See nginx.conf example above
```

---

## ⚡ Performance Optimization

### 1. Code Splitting

**Already configured** in vite.config.ts:

```typescript
export default defineConfig({
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          vendor: ['react', 'react-dom', 'react-router-dom'],
          query: ['@tanstack/react-query'],
          ui: ['@/shared/components'],
        },
      },
    },
  },
});
```

### 2. Lazy Loading

**Use dynamic imports for routes:**
```typescript
const TasksPage = lazy(() => import('./modules/tasks/pages/TasksPage'));

// In router
{
  path: '/tasks',
  element: (
    <Suspense fallback={<PageLoader />}>
      <TasksPage />
    </Suspense>
  ),
}
```

### 3. Image Optimization

**Best practices:**
- Use WebP format when possible
- Implement lazy loading for images
- Use responsive images with `srcset`
- Compress images before deployment

```tsx
<img
  src="/images/photo.webp"
  alt="Description"
  loading="lazy"
  srcset="/images/photo-320w.webp 320w,
          /images/photo-640w.webp 640w,
          /images/photo-1280w.webp 1280w"
  sizes="(max-width: 320px) 280px,
         (max-width: 640px) 600px,
         1200px"
/>
```

### 4. Bundle Analysis

```bash
# Install bundle analyzer
npm i -D rollup-plugin-visualizer

# Build with analysis
npm run build -- --report

# Opens rollup visualizer
```

**Add to vite.config.ts:**
```typescript
import { visualizer } from 'rollup-plugin-visualizer';

export default defineConfig({
  plugins: [
    react(),
    visualizer({
      open: true,
      gzipSize: true,
      brotliSize: true,
    }),
  ],
});
```

### 5. Caching Strategy

**HTTP caching headers:**
```nginx
location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg|woff|woff2)$ {
  expires 1y;
  add_header Cache-Control "public, immutable";
}

location ~* \.html$ {
  expires -1;
  add_header Cache-Control "no-cache";
}
```

### 6. CDN Configuration

**Use CDN for static assets:**
- Distribute geographically
- Reduce latency
- Improve load times

**Popular CDNs:**
- CloudFlare
- AWS CloudFront
- Fastly
- Azure CDN

### 7. Compression

**Enable Gzip/Brotli compression:**

```nginx
gzip on;
gzip_vary on;
gzip_min_length 1024;
gzip_types
  text/plain
  text/css
  text/xml
  text/javascript
  application/javascript
  application/json;

# Brotli (if available)
brotli on;
brotli_comp_level 6;
brotli_types text/plain text/css application/javascript;
```

### 8. React Query Configuration

**Optimize cache settings:**
```typescript
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000, // 5 minutes
      cacheTime: 10 * 60 * 1000, // 10 minutes
      refetchOnWindowFocus: false,
      retry: 1,
    },
  },
});
```

---

## 📊 Monitoring

### Performance Monitoring

**Metrics to track:**
- First Contentful Paint (FCP)
- Largest Contentful Paint (LCP)
- Time to Interactive (TTI)
- Total Blocking Time (TBT)
- Cumulative Layout Shift (CLS)

**Tools:**
- Google Lighthouse
- WebPageTest
- Chrome DevTools Performance tab

### Error Monitoring

**Implement error tracking:**
```typescript
// src/core/utils/telemetry.ts
export const trackError = (error: Error, context?: string) => {
  if (import.meta.env.PROD) {
    // Send to error tracking service
    // e.g., Sentry, LogRocket, etc.
    console.error('[Error Tracking]', context, error);
  }
};
```

### Analytics

**Track user behavior:**
- Page views
- User actions
- Conversion rates
- User flows

**Popular tools:**
- Google Analytics
- Mixpanel
- Amplitude
- PostHog

---

## ✅ Pre-Deployment Checklist

Before deploying to production:

- [ ] All tests passing
- [ ] No TypeScript errors
- [ ] No linter warnings
- [ ] Environment variables configured
- [ ] API endpoints correct
- [ ] SSL certificate valid
- [ ] Error tracking configured
- [ ] Analytics configured
- [ ] Performance tested
- [ ] Security headers configured
- [ ] CORS configured on backend
- [ ] Compression enabled
- [ ] CDN configured
- [ ] Backup strategy in place
- [ ] Rollback plan documented

---

## 🔄 Continuous Deployment

### GitHub Actions Example

**.github/workflows/deploy.yml:**
```yaml
name: Deploy to Production

on:
  push:
    branches: [main]

jobs:
  deploy:
    runs-on: ubuntu-latest
    
    steps:
      - uses: actions/checkout@v3
      
      - name: Setup Node.js
        uses: actions/setup-node@v3
        with:
          node-version: '18'
          
      - name: Install dependencies
        run: npm ci
        
      - name: Run tests
        run: npm test
        
      - name: Build
        run: npm run build
        env:
          VITE_API_BASE_URL: ${{ secrets.API_BASE_URL }}
          
      - name: Deploy to Vercel
        uses: amondnet/vercel-action@v20
        with:
          vercel-token: ${{ secrets.VERCEL_TOKEN }}
          vercel-org-id: ${{ secrets.VERCEL_ORG_ID }}
          vercel-project-id: ${{ secrets.VERCEL_PROJECT_ID }}
```

---

## 🆘 Troubleshooting

### Build Fails

**Common causes:**
- TypeScript errors
- Missing dependencies
- Out of memory

**Solutions:**
```bash
# Clear cache
rm -rf node_modules dist .vite
npm install

# Increase memory
NODE_OPTIONS=--max_old_space_size=4096 npm run build
```

### White Screen After Deployment

**Causes:**
- Incorrect base path
- Missing assets
- JavaScript errors

**Solutions:**
- Check browser console for errors
- Verify API endpoint configuration
- Check network tab for 404s

### API Connection Issues

**Causes:**
- Incorrect API URL
- CORS issues
- SSL certificate problems

**Solutions:**
- Verify `VITE_API_BASE_URL`
- Check CORS configuration on backend
- Ensure API is accessible from client

---

## 📚 Further Reading

- [Vite Build Guide](https://vitejs.dev/guide/build.html)
- [Performance Best Practices](DEVELOPMENT_GUIDE.md#performance)
- [Architecture Overview](ARCHITECTURE.md)
