// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  srcDir: '.',
  compatibilityDate: '2025-01-01',
  devtools: { enabled: true },

  modules: ['@nuxt/ui', '@nuxt/eslint'],

  app: {
    head: {
      title: '账户管理系统',
      meta: [
        { charset: 'utf-8' },
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
        { name: 'description', content: '账户管理系统前端' }
      ]
    }
  },

  css: ['~/assets/css/main.css'],

  runtimeConfig: {
    public: {
      baseURL: process.env.NUXT_PUBLIC_BASE_URL || '/api'
    }
  },

  routeRules: {
    '/api/**': {
      proxy: `${process.env.ACCOUNT_BACKEND_TARGET || 'http://127.0.0.1:8088'}/api/**`
    }
  },

  ui: {
    fonts: false
  },

  icon: {
    // 本地打包图标并将图标接口放在 /__nuxt_icon，避免与 /api/** 后端代理冲突
    serverBundle: false,
    clientBundle: {
      scan: true,
      icons: [
        'lucide:plus',
        'lucide:trash-2',
        'lucide:pencil'
      ]
    },
    fallbackToApi: false,
    localApiEndpoint: '/__nuxt_icon'
  }
})
