import { killPort } from '@nx/node/utils';

module.exports = async function () {
  const port = Number(
    process.env.UTILITY_SERVICE_PORT ?? process.env.PORT ?? 6003,
  );
  await killPort(port);
  console.log(globalThis.__TEARDOWN_MESSAGE__);
};
