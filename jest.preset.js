const nxPreset = require('@nx/jest/preset').default;
const { join } = require('path');

module.exports = {
  ...nxPreset,
  moduleNameMapper: {
    '^@aries/error-handler$': join(
      __dirname,
      'packages/error-handler/index.ts',
    ),
    '^(\\.{1,2}/.*)\\.js$': '$1',
  },
  transformIgnorePatterns: [
    'node_modules/.pnpm/(?!(?:@nestjs\\+(?:testing|common|core|microservices))@)',
    'node_modules/(?!.pnpm|@nestjs/(?:testing|common|core|microservices))',
  ],
};
