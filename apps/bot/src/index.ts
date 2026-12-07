import { parseConfig } from '@binarybot/core';
import { Bot } from './bot.js';

const config = parseConfig();
const bot = new Bot(config);

await bot.start();

process.on('SIGINT', async () => {
  console.log('Received SIGINT, stopping bot...');
  await bot.stop();
  const timeout = config.shutdownTimeoutMs;
  setTimeout(() => {
    console.log('Shutdown timeout reached, exiting forcefully.');
    process.exit(1);
  }, timeout);
});

process.on('SIGTERM', async () => {
  console.log('Received SIGTERM, stopping bot...');
  await bot.stop();
  const timeout = config.shutdownTimeoutMs;
  setTimeout(() => {
    console.log('Shutdown timeout reached, exiting forcefully.');
    process.exit(1);
  }, timeout);
});
