import dotenv from 'dotenv';

dotenv.config();

export interface EnvConfig {
  nodeEnv: string;
  port: number;
  dbHost: string;
  dbPort: number;
  dbName: string;
  dbUser: string;
  dbPassword: string;
  corsOrigin: string;
}

export function getEnv(): EnvConfig {
  const port = Number(process.env.PORT || '5000');
  const dbPort = Number(process.env.DB_PORT || '3306');

  return {
    nodeEnv: process.env.NODE_ENV || 'development',
    port: Number.isFinite(port) && port > 0 ? port : 5000,
    dbHost: process.env.DB_HOST || 'localhost',
    dbPort: Number.isFinite(dbPort) && dbPort > 0 ? dbPort : 3306,
    dbName: process.env.DB_NAME || process.env.MYSQL_DATABASE || 'projectflow',
    dbUser: process.env.DB_USER || process.env.MYSQL_USER || 'projectflow_user',
    dbPassword: process.env.DB_PASSWORD || process.env.MYSQL_PASSWORD || 'projectflow_demo_pass',
    corsOrigin: process.env.CORS_ORIGIN || 'http://localhost:8080',
  };
}
