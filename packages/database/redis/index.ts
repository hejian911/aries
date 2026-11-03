import Redis from 'ioredis';

const redis = new Redis(
  process.env.REDIS_DATABASE_URI ||
    process.env.REDIS_URL ||
    'redis://127.0.0.1:6379',
  {
    lazyConnect: true,
  },
);

export default redis;
