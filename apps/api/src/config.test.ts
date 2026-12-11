import { describe, expect, it } from 'vitest';
import { loadConfig } from './config.js';

describe('loadConfig', () => {
  it('utilise des valeurs par défaut raisonnables', () => {
    expect(loadConfig({})).toEqual({
      host: '0.0.0.0',
      port: 3000,
      dataDir: './data',
      webDir: undefined,
      version: '0.0.0-dev',
      logLevel: 'info',
    });
  });

  it("lit la configuration depuis l'environnement", () => {
    const config = loadConfig({ PORT: '8080', DATA_DIR: '/data', APP_VERSION: '1.0.0' });

    expect(config).toMatchObject({ port: 8080, dataDir: '/data', version: '1.0.0' });
  });

  it('refuse un port invalide', () => {
    expect(() => loadConfig({ PORT: 'abc' })).toThrow(/PORT invalide/);
  });
});
