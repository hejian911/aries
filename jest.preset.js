const nxPreset = require('@nx/jest/preset').default;
const { join } = require('path');

module.exports = {
  ...nxPreset,
  moduleNameMapper: {
    '^@aries/error-handler$': join(
      __dirname,
      'packages/error-handler/index.ts',
    ),
    '^@aries/database$': join(
      __dirname,
      'packages/database/prisma/index.ts',
    ),
    '^@aries/redis$': join(
      __dirname,
      'packages/database/redis/index.ts',
    ),
    '^(\\.{1,2}/.*)\\.js$': '$1',
  },
  transformIgnorePatterns: [
    'node_modules/.pnpm/(?!(?:@nestjs\\+(?:testing|common|core|microservices|swagger|mapped-types))@)',
    'node_modules/(?!.pnpm|@nestjs/(?:testing|common|core|microservices|swagger|mapped-types))',
  ],
};
