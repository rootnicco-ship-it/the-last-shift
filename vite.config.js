import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// The "base" must match your GitHub repository name so that
// GitHub Pages can find the game's files at:
//   https://YOUR-USERNAME.github.io/the-last-shift/
// If you rename the repository, change this value to match.
export default defineConfig({
  plugins: [react()],
  base: '/the-last-shift/',
});
