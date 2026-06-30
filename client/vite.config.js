import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import cesium from 'vite-plugin-cesium'
import { resolve } from 'path'

export default defineConfig({
  // 注册插件：Vue 语法支持 + Cesium 静态资源自动拷贝处理
  plugins: [vue(), cesium()],
  
  resolve: {
    alias: {
      // 配置 @ 别名指向 src 目录，简化导入路径
      '@': resolve(__dirname, 'src')
    }
  },

  server: {
    port: 5173,
    open: true, // 启动成功后自动打开浏览器
    proxy: {
      // 预留后端接口代理配置，后续对接后端服务时使用
      '/api': {
        target: 'http://localhost:3000',
        changeOrigin: true
      }
    }
  },

  // 显式指定需要预构建的依赖，彻底消除黄色警告
  optimizeDeps: {
    include: [
      'vue',
      'vue-router',
      'axios',
      'element-plus',
      'ol',
      'cesium'
    ]
  },

  build: {
    rollupOptions: {
      // 显式指定构建入口
      input: resolve(__dirname, 'index.html'),
      output: {
        // 将 Cesium 单独拆包，优化构建体积与加载速度
        manualChunks: {
          cesium: ['cesium']
        }
      }
    }
  }
})