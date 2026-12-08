// Configuración por entorno (H2.2 · Unidad 1).
// Equivale a la "compilación condicional" (#ifdef DEBUG) en C: el mismo código cambia
// su comportamiento según las variables de entorno, sin editar ni recompilar el fuente.

export type Config = {
  port: number;
  databaseUrl: string;
  debug: boolean;
  isProduction: boolean;
};

export function isDebugEnabled(env: NodeJS.ProcessEnv = process.env): boolean {
  return env.DEBUG === 'true' && env.NODE_ENV !== 'production';
}

function required(name: string, env: NodeJS.ProcessEnv): string {
  const value = env[name];
  if (!value) {
    throw new Error(`Falta la variable de entorno ${name}. Copia .env.example a .env y revisa sus valores.`);
  }
  return value;
}

export function loadConfig(env: NodeJS.ProcessEnv = process.env): Config {
  const isProduction = env.NODE_ENV === 'production';
  return {
    port: Number(env.PORT ?? 3000),
    databaseUrl: required('DATABASE_URL', env),
    debug: isDebugEnabled(env),
    isProduction,
  };
}
