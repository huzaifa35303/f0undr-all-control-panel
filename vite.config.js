import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import handler from './api/admin.js'

function install(server) {
  server.middlewares.use('/api/admin', handler)
}

export default defineConfig(({ mode }) => {
  Object.assign(process.env, loadEnv(mode, process.cwd(), 'ADMIN_'))
  return {
    plugins: [react(), { name: 'admin-api', configureServer: install, configurePreviewServer: install }],
    server: { port: 5175, host: '127.0.0.1', fs: { deny: ['.env', '.env.*', '*.{crt,pem}', '**/.git/**', '**/blocklist.json', '**/*.sqlite*'] } }
  }
})
