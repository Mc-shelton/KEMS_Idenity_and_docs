import "reflect-metadata"
import appConfig from "./src/config.ts";
const PORT = appConfig.app.PORT;
import express from 'express'
import Logger from "./src/startup/logger";
import { registerServer } from "./src/startup/registerip";
import { prismaSetup } from "./src/startup/db";
import { routerSetup } from "./src/startup/router";
import https from 'https'
import http from 'http'
import fs from 'fs'
import ssl_path from "./ssl";
import { bootstrapRabbitMQ, closeRabbitMQ } from "./src/rabbitmq/bootstrap";

const app = express();
const logger = new Logger('index')

const sslKey = fs.readFileSync(ssl_path.key, 'utf8')
const sslCrt = fs.readFileSync(ssl_path.cert, 'utf8')

const SSL_ENABLED = appConfig.app.NODE_ENV === 'production' && Boolean(sslKey && sslCrt)
console.log('SSL Enabled : ', SSL_ENABLED)
routerSetup(app)
logger.unCought()

const server = SSL_ENABLED ? https.createServer({
  key: sslKey,
  cert: sslCrt
}, app) : http.createServer(app);

server.listen(PORT, async () => {
  prismaSetup()
  await bootstrapRabbitMQ().catch((error: Error) => {
    logger.genError('failed to bootstrap rabbitmq', error.message, 'ERROR', 'SERVER');
  });
  registerServer()
  logger.genLog('app listening on port', PORT, 'SERVER', 'LOG')
  logger.genLog("Environment Variables", appConfig.app.NODE_ENV, 'SERVER', 'LOG')
});

const shutdown = async (signal: string) => {
  logger.genLog(`received ${signal}, shutting down services`, '', 'SERVER', 'LOG');
  await closeRabbitMQ().catch((error: Error) => {
    logger.genError('failed to close rabbitmq cleanly', error.message, 'ERROR', 'SERVER');
  });
  server.close(() => {
    logger.genLog('http server closed', '', 'SERVER', 'LOG');
    process.exit(0);
  });
};

process.on('SIGINT', () => {
  shutdown('SIGINT');
});

process.on('SIGTERM', () => {
  shutdown('SIGTERM');
});
