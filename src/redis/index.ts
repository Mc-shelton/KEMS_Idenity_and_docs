import { container } from "tsyringe";
import redisClient from "./setup";
import RedisHandler from "./handlers";

const redisContainer = container.register('redis', {useValue:redisClient})

const redisHandler = redisContainer.resolve(RedisHandler) 

export {
    redisHandler,
    redisClient
}