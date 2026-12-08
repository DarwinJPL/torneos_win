// Registro mínimo (historia H2.2).
// `debug` solo escribe en desarrollo cuando DEBUG=true; en producción (NODE_ENV=production)
// se suprime siempre para no exponer detalles internos ni llenar los logs.
import { isDebugEnabled } from './config.ts';

function stamp(): string {
  return new Date().toISOString();
}

export const logger = {
  info(message: string): void {
    console.log(`${stamp()} INFO  ${message}`);
  },
  error(message: string, error?: unknown): void {
    console.error(`${stamp()} ERROR ${message}`, error ?? '');
  },
  debug(message: string): void {
    if (isDebugEnabled()) {
      console.log(`${stamp()} DEBUG ${message}`);
    }
  },
};
