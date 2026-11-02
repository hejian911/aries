const nxPreset = require('@nx/jest/preset').default;

module.exports = {
  ...nxPreset,
  transformIgnorePatterns: [
    'node_modules/.pnpm/(?!(?:@nestjs\\+(?:testing|common|core|microservices))@)',
    'node_modules/(?!.pnpm|@nestjs/(?:testing|common|core|microservices))',
  ],
};
