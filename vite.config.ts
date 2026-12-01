import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { readFile } from 'node:fs/promises'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), {
    name: 'first-screen-in-development',
    apply: 'serve',
    transformIndexHtml: {
      order: 'pre',
      async handler(html, context) {
        if (!context.server) return html
        const { default: FirstScreen } = await context.server.ssrLoadModule('/src/FirstScreen.tsx')
        const markup = renderToStaticMarkup(createElement(FirstScreen)).replace(/<link\b[^>]*rel="preload"[^>]*\/>/g, '')
        const styles = (await Promise.all(['index.css', 'FirstScreen.css', 'MobileHero.css'].map(name => readFile(new URL(`./src/${name}`, import.meta.url), 'utf8')))).join('\n').replaceAll("url('/fonts/", `url('${context.server.config.base}fonts/`)
        return html.replace('<!--first-screen-->', markup).replace('</head>', `<style id="first-screen-styles">${styles}</style></head>`)
      },
    },
  }],
  base: '/lemon-day/',
  build: { manifest: true },
})
