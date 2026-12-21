import { defineConfig } from 'vite'
import { fileURLToPath } from 'node:url'

// The site is plain static HTML/CSS/JS in `public/`.
// Vite copies that folder to `dist/` and the postbuild step copies the emitted
// `index.html` to the site root.
const __dirname = fileURLToPath(new URL('.', import.meta.url))

export default defineConfig({
  build: {
    rollupOptions: {
      input: {
        main: `${__dirname}/public/index.html`,
      },
    },
  },
})
