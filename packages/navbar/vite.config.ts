import react from '@vitejs/plugin-react-swc';
import { libInjectCss } from 'vite-plugin-lib-inject-css';
import sassDts from 'vite-plugin-sass-dts';
import { packageConfig } from '../../vite.package';

export default packageConfig(import.meta.dirname, { plugins: [react(), sassDts(), libInjectCss()] });
