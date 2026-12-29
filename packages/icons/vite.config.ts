import svgr from 'vite-plugin-svgr';
import { packageConfig } from '../../vite.package';

export default packageConfig(import.meta.dirname, {
  plugins: [
    svgr({
      svgrOptions: {
        plugins: ['@svgr/plugin-svgo', '@svgr/plugin-jsx'],
        svgoConfig: {
          floatPrecision: 2,
          plugins: [
            {
              name: 'convertColors',
              params: {
                currentColor: true,
              },
            },
          ],
        },
      },
      include: '**/*.svg',
    }),
  ],
});
