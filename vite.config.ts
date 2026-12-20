import { defineConfig } from 'vite'
import path from 'path'

// The site is plain static HTML/CSS/JS in `public/`.
// Vite copies that folder to `dist/` and the postbuild step copies the emitted
// `index.html` to the site root.
export default defineConfig({
  build: {
    rollupOptions: {
      input: {
        main: path.join(import.meta.dirname, 'public/index.html'),
      },
    },
  },
})
