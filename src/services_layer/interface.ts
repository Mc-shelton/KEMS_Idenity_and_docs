
type hooksPayload = {
    endpoint: string,
    data: { [key: string]: any },
    hd?: { [key: string]: any }
}
interface IBaseHook {
  baseGetHook(payload: hooksPayload): Promise<any>
  basePostHook(payload: hooksPayload): Promise<any>
  basePutHook(payload: hooksPayload): Promise<any>
  baseDelHook(payload: hooksPayload): Promise<any>
}
interface ITenK {
  // getUsers(): Promise<any>
  //   fetchClients():Promise<any>
}


interface IZoho {
  refreshToken(): Promise<string>
  // getUsers(): Promise<any>
  //   fetchClients():Promise<any>
}
export {
  IBaseHook,
  hooksPayload,
  ITenK,
  IZoho
};
