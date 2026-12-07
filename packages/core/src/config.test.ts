import { describe, expect, expectTypeOf, it } from 'vitest';
import { z } from 'zod';
import {
  configSchema,
  parseConfig,
  type AppConfig,
  type LogLevel,
  type NodeEnv,
} from './config.js';

describe('config', () => {
  it('defines the supported log levels', () => {
    expectTypeOf<LogLevel>().toEqualTypeOf<
      'FATAL' | 'ERROR' | 'WARN' | 'INFO' | 'DEBUG' | 'TRACE' | 'SILENT'
    >();
  });

  it('defines the application config shape', () => {
    expectTypeOf<AppConfig>().toEqualTypeOf<{
      readonly discordToken: string;
      readonly discordGuildId: string;
      readonly logLevel: LogLevel;
      readonly nodeEnv: NodeEnv;
      readonly shutdownTimeoutMs: number;
    }>();
  });

  it('keeps the schema output in sync with the config type', () => {
    expectTypeOf<
      Readonly<z.infer<typeof configSchema>>
    >().toEqualTypeOf<AppConfig>();
  });

  it('defaults the log level to INFO', () => {
    const config = configSchema.parse({
      discordToken: 'test-token',
      discordGuildId: 'test-guild',
    });

    expect(config).toEqual({
      discordToken: 'test-token',
      discordGuildId: 'test-guild',
      logLevel: 'INFO',
      nodeEnv: 'development',
      shutdownTimeoutMs: 5000,
    });
  });

  it('rejects an unsupported node environment', () => {
    expect(() =>
      configSchema.parse({
        discordToken: 'test-token',
        discordGuildId: 'test-guild',
        nodeEnv: 'staging',
      })
    ).toThrow();
  });

  it('rejects missing or empty credentials', () => {
    expect(() =>
      configSchema.parse({ discordGuildId: 'test-guild' })
    ).toThrow();
    expect(() => configSchema.parse({ discordToken: 'test-token' })).toThrow();
    expect(() =>
      configSchema.parse({ discordToken: '', discordGuildId: 'test-guild' })
    ).toThrow();
  });

  it('rejects an unsupported log level', () => {
    expect(() =>
      configSchema.parse({
        discordToken: 'test-token',
        discordGuildId: 'test-guild',
        logLevel: 'VERBOSE',
      })
    ).toThrow();
  });

  it('defaults the shutdown timeout to 5000ms', () => {
    const config = configSchema.parse({
      discordToken: 'test-token',
      discordGuildId: 'test-guild',
    });

    expect(config).toEqual({
      discordToken: 'test-token',
      discordGuildId: 'test-guild',
      logLevel: 'INFO',
      nodeEnv: 'development',
      shutdownTimeoutMs: 5000,
    });
  });
});

describe('parseConfig', () => {
  it('maps environment variables onto the application config', () => {
    expect(
      parseConfig({
        DISCORD_TOKEN: 'test-token',
        DISCORD_GUILD_ID: 'test-guild',
        LOG_LEVEL: 'DEBUG',
        NODE_ENV: 'production',
        SHUTDOWN_TIMEOUT_MS: '10000',
      })
    ).toEqual({
      discordToken: 'test-token',
      discordGuildId: 'test-guild',
      logLevel: 'DEBUG',
      nodeEnv: 'production',
      shutdownTimeoutMs: 10000,
    });
  });

  it('defaults the log level when LOG_LEVEL is not set', () => {
    expect(
      parseConfig({
        DISCORD_TOKEN: 'test-token',
        DISCORD_GUILD_ID: 'test-guild',
      })
    ).toEqual({
      discordToken: 'test-token',
      discordGuildId: 'test-guild',
      logLevel: 'INFO',
      nodeEnv: 'development',
      shutdownTimeoutMs: 5000,
    });
  });

  it('rejects missing credentials', () => {
    expect(() => parseConfig({})).toThrow();
  });
});
