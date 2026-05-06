import { Redis } from "ioredis";
import { startUpRepository } from "../handlers/repositories";
import appConfig from "../config.ts";
console.log('.env for redis :::: ', appConfig.app.NODE_ENV)
const redisClient = appConfig.app.NODE_ENV == 'production' ? new Redis({
    host:"redis",
    port:6379
}): new Redis()
// const redisClient =  new Redis()

//get token blacklist

export default redisClient
