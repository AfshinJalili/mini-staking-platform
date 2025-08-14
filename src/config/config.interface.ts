export interface AppConfig {
  database: {
    url: string;
  };
  jwt: {
    secret: string;
  };
  admin: {
    email: string;
    password: string;
  };
  app: {
    port: number;
    nodeEnv: string;
  };
}
