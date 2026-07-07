import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'

// Vite 前端构建配置（Tauri 模式下，前端只是一个普通网页）
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, 'src')
    }
  },
  // 开发服务器配置
  server: {
    port: 5173,
    strictPort: true
  },
  // 生产构建输出到 dist 目录（Tauri 会从这里读取）
  build: {
    outDir: 'dist',
    // Tauri 需要基于文件路径的访问方式
    assetsDir: 'assets'
  }
})
