import { defineConfig } from 'vite';
import { resolve } from 'path';
import { minify } from 'terser';

export default defineConfig({
  build: {
    lib: {
      entry: resolve(__dirname, 'src/rus-license-plate.js'),
      name: 'RusLicensePlate',
      fileName: 'rus-license-plate',
      formats: ['es']
    },
    outDir: 'dist',
    // Vite skips its built-in Terser step for ES modules in library mode.
    minify: false,
    rollupOptions: {
      output: {
        plugins: [{
          name: 'minify-es-module',
          async renderChunk(code) {
            const result = await minify(code, {
              module: true,
              compress: true,
              mangle: true,
              format: { comments: false },
            });
            return { code: result.code, map: null };
          },
        }],
      },
    },
  },
});
