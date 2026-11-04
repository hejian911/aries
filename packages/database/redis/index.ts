import Redis from 'ioredis';

const redisHost = process.env.REDIS_HOST || '127.0.0.1';
const redisPort = Number(process.env.REDIS_PORT) || 6379;
const redisPassword = process.env.REDIS_PASSWORD;
const redisUsername = process.env.REDIS_USERNAME;
const redisDatabase = Number(process.env.REDIS_DATABASE) || 0;

const redis = new Redis(
  process.env.REDIS_DATABASE_URI ||
    process.env.REDIS_URL ||
    `redis://${redisHost}:${redisPort}`,
  {
    password: redisPassword,
    username: redisUsername,
    db: redisDatabase,
    lazyConnect: true,
  },
);

export default redis;
