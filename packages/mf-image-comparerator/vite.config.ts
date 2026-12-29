import react from '@vitejs/plugin-react';
import sass from 'sass';
import { packageConfig } from '../../vite.package';

export default packageConfig(import.meta.dirname, {
  plugins: [react()],
  css: { preprocessorOptions: { scss: { implementation: sass } } },
});
