import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const apiTarget = env.VITE_API_URL
    ? env.VITE_API_URL.replace('/api', '')
    : 'http://localhost:5000'

  return {
    plugins: [react()],
    server: {
      port: 3000,
      strictPort: false,
      host: true,
      proxy: {
        '/api': {
          target: apiTarget,
          changeOrigin: true,
          secure: false,
          rewrite: (path) => path,
        },
        '/uploads': {
          target: apiTarget,
          changeOrigin: true,
          secure: false,
        },
        '/socket.io': {
          target: apiTarget,
          ws: true,
          changeOrigin: true,
          secure: false,
        },
      },
    },
    build: {
      outDir: 'dist',
      sourcemap: false,
      chunkSizeWarningLimit: 2000,
      rollupOptions: {
        output: {
          manualChunks: {
            'react-vendor': ['react', 'react-dom', 'react-router-dom'],
            'flow':         ['reactflow'],
            'ui':           ['lucide-react', 'react-hot-toast'],
            'http':         ['axios', 'socket.io-client'],
          },
        },
      },
    },
    resolve: {
      alias: {},
    },
    optimizeDeps: {
      include: ['react', 'react-dom', 'react-router-dom', 'axios', 'reactflow', 'lucide-react'],
    },
  }
})
