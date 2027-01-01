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
            // Listing plugins replaces SVGO's defaults, so they're named here. Among them, cleanupIds
            // removes unused ids, which would otherwise repeat in the page once per icon.
            {
              name: 'preset-default',
              params: {
                overrides: {
                  // The icons scale to their container through the viewBox.
                  removeViewBox: false,
                  convertColors: { currentColor: true },
                },
              },
            },
            // Keeps any id an icon does need unique to its file.
            'prefixIds',
          ],
        },
      },
      include: '**/*.svg',
    }),
  ],
});
