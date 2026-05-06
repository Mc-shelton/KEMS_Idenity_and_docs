import { inject, injectable } from "tsyringe"
import { IBaseHook, ITenK } from "../interface"
import appConfig from "../../config.ts"

@injectable()
class TenK implements ITenK {
    private readonly endpoint: string = appConfig.api.TEN_K_API
    private readonly authToken: string = appConfig.api.TEN_K_AUTH
    constructor(
        @inject("baseHooks") readonly baseHooks: IBaseHook,
    ) { }
    async getPusher(end: string, data?: { [key: string]: any }) {
        const d = {
            per_page: 25000
        }
        let res = await this.baseHooks.baseGetHook({ endpoint: this.endpoint + end, data: { ...d, ...data }, hd: { Cookie: appConfig.api.TEN_K_COOKIE } })
        return res
    } async postPusher(end: string, data?: { [key: string]: any }) {
        const d = {
            auth: this.authToken,
        }
        let res = await this.baseHooks.basePostHook({ endpoint: this.endpoint + end, data: { ...d, ...data }, hd: { Cookie: appConfig.api.TEN_K_COOKIE } })
        return res
    } async putPusher(end: string, data?: { [key: string]: any }) {
        const d = {
            auth: this.authToken,
        }
        let res = await this.baseHooks.basePutHook({ endpoint: this.endpoint + end, data: { ...d, ...data }, hd: { Cookie: appConfig.api.TEN_K_COOKIE } })
        return res
    }
    async delPusher(end: string, data?: { [key: string]: any }) {
        const d = {
            auth: this.authToken,
        }
        let res = await this.baseHooks.baseDelHook({ endpoint: this.endpoint + end, data: { ...d, ...data }, hd: { Cookie: appConfig.api.TEN_K_COOKIE } })
        return res
    }
}

export default TenK