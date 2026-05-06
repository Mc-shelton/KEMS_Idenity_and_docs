import IEvents from ".";
import redisStartUpTask from "../../redis/startup";
import Logger from "../../startup/logger";
import { startUpRepository } from "../repositories";
import { IBlackListMethods } from "./types";

const black_list_event = new IEvents();
const logger = new Logger('black list events')
class BlackListMethods implements IBlackListMethods {
 async addBlackList(phone: string, token: string) {
    try{
    await startUpRepository.addBlackList(phone, token);
    redisStartUpTask();
    logger.genLog('updated blacklist successfuly')
    }catch(err){
        logger.genError('failed at updating blacklist')
    }
  }
}

const blackListMethods = new BlackListMethods()


black_list_event.on('add_to_list',(p, t)=>{
    blackListMethods.addBlackList(p,t)
})
black_list_event.on('error', (e)=>{
    logger.genError('an error occured at balcklist event', e)
})
export default black_list_event