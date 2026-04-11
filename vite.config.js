import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import { visualizer } from 'rollup-plugin-visualizer';
import { VitePWA } from 'vite-plugin-pwa';
// https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
    const env = loadEnv(mode, process.cwd(), '');
    const devProxyTarget = env.VITE_DEV_PROXY_TARGET || 'http://localhost:5000';
    return {
        plugins: [
            react(),
            VitePWA({
                registerType: 'autoUpdate',
                injectRegister: null,
                includeAssets: ['favicon.ico', 'robots.txt', 'apple-touch-icon.png'],
                manifest: {
                    name: 'WorkHub',
                    short_name: 'WorkHub',
                    description: 'Company management and collaboration platform',
                    theme_color: '#ffffff',
                    icons: [
                        {
                            src: 'pwa-192x192.png',
                            sizes: '192x192',
                            type: 'image/png'
                        },
                        {
                            src: 'pwa-512x512.png',
                            sizes: '512x512',
                            type: 'image/png'
                        }
                    ]
                },
                workbox: {
                    globPatterns: ['**/*.{js,css,html,ico,png,svg}'],
                    runtimeCaching: [
                        {
                            urlPattern: /^https:\/\/api\..*/i,
                            handler: 'NetworkFirst',
                            options: {
                                cacheName: 'api-cache',
                                expiration: {
                                    maxEntries: 100,
                                    maxAgeSeconds: 60 * 60 // 1 hour
                                },
                                cacheableResponse: {
                                    statuses: [0, 200]
                                }
                            }
                        }
                    ]
                }
            }),
            visualizer({
                filename: './dist/stats.html',
                open: false,
                gzipSize: true,
                brotliSize: true,
            })
        ],
        resolve: {
            alias: {
                '@': path.resolve(__dirname, './src'),
                '@/components': path.resolve(__dirname, './src/shared/components'),
                '@/modules': path.resolve(__dirname, './src/modules'),
                '@/core': path.resolve(__dirname, './src/core'),
                '@/assets': path.resolve(__dirname, './src/assets'),
            },
        },
        server: {
            port: 3000,
            open: true,
            proxy: {
                '/api': {
                    target: devProxyTarget,
                    changeOrigin: true,
                    secure: false,
                    rewrite: (path) => path,
                },
                '/hubs': {
                    target: devProxyTarget,
                    changeOrigin: true,
                    secure: false,
                    ws: true,
                },
            },
        },
        build: {
            rollupOptions: {
                output: {
                    manualChunks(id) {
                        if (id.includes('node_modules')) {
                            // Core React runtime — loaded immediately
                            if (id.includes('react-router'))
                                return 'react-vendor';
                            if (id.includes('react-dom') || id.includes('/react/'))
                                return 'react-vendor';
                            // Data fetching
                            if (id.includes('@tanstack/react-query'))
                                return 'query-vendor';
                            // GraphQL / Apollo — lazy, large
                            if (id.includes('@apollo/client') || id.includes('graphql'))
                                return 'apollo-vendor';
                            // Forms & validation
                            if (id.includes('react-hook-form') || id.includes('@hookform') || id.includes('zod')) {
                                return 'form-vendor';
                            }
                            // Icon libraries — can be very large, isolate so they don't inflate other chunks
                            if (id.includes('react-icons'))
                                return 'icons-vendor';
                            if (id.includes('lucide-react'))
                                return 'icons-vendor';
                            // Misc UI helpers
                            if (id.includes('react-hot-toast') || id.includes('date-fns'))
                                return 'ui-vendor';
                            // Real-time transport
                            if (id.includes('@microsoft/signalr'))
                                return 'signalr';
                            // HTTP client
                            if (id.includes('axios'))
                                return 'http-vendor';
                        }
                    },
                },
            },
            chunkSizeWarningLimit: 1000,
            sourcemap: false,
        },
        optimizeDeps: {
            include: [
                'react',
                'react-dom',
                'react-router-dom',
                '@tanstack/react-query',
                'axios',
                'zustand',
            ],
        },
    };
});
