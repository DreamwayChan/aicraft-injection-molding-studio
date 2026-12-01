import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import tailwindcss from '@tailwindcss/vite'
import { viteSingleFile } from 'vite-plugin-singlefile'

export default defineConfig(({ mode }) => {
  const isPortable = mode === 'portable'
  return {
    // Relative asset paths so the exact same dist/ works at:
    //   - https://aicraft4injection.com/studio/
    //   - http://localhost:8080/ (Docker)
    //   - https://<user>.github.io/<repo>/ (GitHub Pages)
    //   - file:///.../AICraft-Studio-Portable.html (portable build)
    base: './',
    plugins: [
      vue(),
      tailwindcss(),
      ...(isPortable ? [viteSingleFile()] : []),
    ],
    build: {
      outDir: isPortable ? 'dist-portable' : 'dist',
      emptyOutDir: true,
      target: 'es2020',
    },
    server: {
      port: 5173,
      host: true,
    },
  }
})
