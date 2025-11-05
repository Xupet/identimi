import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    host: true, // Listen on all addresses, equivalent to --host
    port: 3000, // Specify a port
    open: true, // Attempt to open in browser automatically
    // strictPort: true, // If port is in use, exit instead of trying next available port
  },
});
