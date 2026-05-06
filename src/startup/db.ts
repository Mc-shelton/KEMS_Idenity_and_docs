import { prismaClient } from "../prisma"
import { redisClient } from "../redis"
import redisStartUpTask from "../redis/startup"
import Logger from "./logger"

const logger = new Logger('db setup')
const prismaSetup = async ()=>{
    prismaClient.$connect().then(()=>{
        logger.genLog('connnected to db')
    }).catch(()=>{
        throw new Error('failed to connect to db')
    })
    redisClient.on('ready',async ()=>{
        logger.genLog('connected to redis server')
        await redisStartUpTask()
        
    })
    redisClient.on('error',()=>{
        logger.genError('could not connect to redis server')
    })
}

export {
    prismaSetup
}