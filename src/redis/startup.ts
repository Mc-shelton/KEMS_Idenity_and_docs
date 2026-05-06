import { redisHandler } from "."
import { startUpRepository } from "../handlers/repositories"

const redisStartUpTask = async()=>{
    let blackList = await startUpRepository.getBlackList()
    if(blackList){
    redisHandler.setter({key:'BlackList', data:blackList})
    }
    
}

export default redisStartUpTask