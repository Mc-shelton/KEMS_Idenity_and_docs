interface IRedisHandler {
  setter(
    payload: redisPayload
  ): Promise<redisRes>;
  getter(key:string):Promise<getResponse>
  deleter(key:string):Promise<void>
}

type redisRes = {
  status: boolean;
  string?: string;
  data?: { [key: string]: string | number | boolean };
};

interface redisPayload  {
    key:string,
    data:string | { [key: string]: string | number | boolean } | any[]
}

interface getResponse extends redisPayload{
    status:boolean
}
export {
    IRedisHandler, 
    redisRes,
    redisPayload,
    getResponse
}
