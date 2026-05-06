import config from "./config";

const appMap = () => {
  return {
    app: {
      NODE_ENV: config("NODE_ENV"),
      PORT: config("PORT"),
      API_KEY: config("API_KEY"),
      FILE_PATH: config("FILE_PATH"),
      HOST: "",
      BASE_URL: "",
      API_VERSION: config("API_VERSION"),
      GATE_WAY_ENDPOINT: config("GATE_WAY_ENDPOINT"),
      SECRET: config("CRYPTO_SECRET"),
      SALT: config("SALT"),
      CRYPTO_SECRET: config("CRYPTO_SECRET"),
      IV: config("IV"),
    },
    jwt: {
      SECRET: config("SECRET"),
    },
    crypto: {
      CRYPTO_SECRET: config("CRYPTO_SECRET"),
      SALT: config("SALT"),
      hashALGORITHM: config("hashALGORITHM"),
      encALGORITHM: config("encALGORITHM"),
    },
    mailer: {
      MAIL_PORT: config("MAIL_PORT"),
      MAIL_HOST: config("MAIL_HOST"),
      MAIL_USER: config("MAIL_USER"),
      MAIL_PASS: config("MAIL_PASS"),
      TEMPLATE_SRC: config("TEMPLATE_SRC"),
    },
    google: {
      CLIENT_SECRET: config("CLIENT_SECRET"),
      CLIENT_ID: config("CLIENT_ID"),
      SSO_REDIRECT: config("SSO_REDIRECT"),
    },
    api: {
      TEN_K_API: config("TEN_K_API"),
      TEN_K_AUTH: config("TEN_K_AUTH"),
      TEN_K_COOKIE: config("TEN_K_COOKIE"),
      TKF_PGSZ: config("TKF_PGSZ"),
    },
    rabbitmq: {
      URI: config("RABBITMQ_URI"),
      PREFETCH: Number(process.env.RABBITMQ_PREFETCH ?? "5"),
      RPC_TIMEOUT_MS: Number(process.env.RABBITMQ_RPC_TIMEOUT_MS ?? "15000"),
    },
    ssl: {
      KEY_PATH: config("SSL_KEY_PATH"),
      CERT_PATH: config("SSL_CERT_PATH"),
    },
  };
};

const appConfig = appMap();
export default appConfig;
