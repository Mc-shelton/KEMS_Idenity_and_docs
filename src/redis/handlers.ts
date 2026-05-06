import { inject, injectable } from "tsyringe";
import { Redis } from "ioredis";
import { IRedisHandler, getResponse, redisPayload, redisRes } from "./types";
@injectable()
class RedisHandler implements IRedisHandler {
  constructor(@inject("redis") readonly redis: Redis) {}
  async setter(payload: redisPayload): Promise<redisRes> {
    const { key, data } = payload;
    const stringifiedData = JSON.stringify(data);
    try {
      const res = await this.redis.set(key, stringifiedData);

      if (!res)
        return {
          status: false,
        };
      return {
        status: true,
        string: res,
      };
    } catch (err) {
      return {
        status: false,
      };
    }
  }
  async getter(key: string): Promise<getResponse> {
    try{
    const res = await this.redis.get(key);
    if (!res) return { status: false, key, data: "null" };
    const data = JSON.parse(res);
    return {
      status: true,
      data,
      key,
    };
  }catch(err){
    return {
      status:false,
      data:'',
      key
    }
  }
  }
  async deleter(key: string): Promise<void> {
    this.redis.del(key)
  }
}

export default RedisHandler;
