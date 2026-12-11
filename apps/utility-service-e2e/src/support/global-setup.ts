import { waitForPortOpen } from '@nx/node/utils';

/* eslint-disable */
var __TEARDOWN_MESSAGE__: string;

module.exports = async function () {
  console.log('\nSetting up...\n');

  const host =
    process.env.UTILITY_SERVICE_HOST ?? process.env.HOST ?? '127.0.0.1';
  const port = Number(
    process.env.UTILITY_SERVICE_PORT ?? process.env.PORT ?? 6003,
  );
  await waitForPortOpen(port, { host });

  globalThis.__TEARDOWN_MESSAGE__ = '\nTearing down...\n';
};
