// Pruebas unitarias de configuración por entorno y modo DEBUG (H2.2).
import { afterEach, describe, expect, it, vi } from 'vitest';
import { isDebugEnabled, loadConfig } from '../../src/shared/config.ts';
import { logger } from '../../src/shared/logger.ts';

const originalDebug = process.env.DEBUG;
const originalNodeEnv = process.env.NODE_ENV;

afterEach(() => {
  process.env.DEBUG = originalDebug;
  process.env.NODE_ENV = originalNodeEnv;
  vi.restoreAllMocks();
});

describe('Configuración por entorno y modo DEBUG (H2.2)', () => {
  it('activa debug solo en desarrollo cuando DEBUG=true', () => {
    expect(isDebugEnabled({ DEBUG: 'true', NODE_ENV: 'development' })).toBe(true);
    expect(isDebugEnabled({ DEBUG: 'false', NODE_ENV: 'development' })).toBe(false);
    expect(isDebugEnabled({ DEBUG: 'true', NODE_ENV: 'production' })).toBe(false);
  });

  it('loadConfig lee variables y desactiva debug en producción', () => {
    const config = loadConfig({
      PORT: '4000',
      DATABASE_URL: 'postgres://app:app@localhost:5433/app',
      DEBUG: 'true',
      NODE_ENV: 'production',
    });

    expect(config).toEqual({
      port: 4000,
      databaseUrl: 'postgres://app:app@localhost:5433/app',
      debug: false,
      isProduction: true,
    });
  });

  it('logger.debug no imprime nada en producción aunque DEBUG=true', () => {
    const spy = vi.spyOn(console, 'log').mockImplementation(() => {});
    process.env.DEBUG = 'true';
    process.env.NODE_ENV = 'production';

    logger.debug('mensaje secreto de depuración');
    expect(spy).not.toHaveBeenCalled();

    process.env.NODE_ENV = 'development';
    logger.debug('mensaje visible en desarrollo');
    expect(spy).toHaveBeenCalledTimes(1);
  });
});
