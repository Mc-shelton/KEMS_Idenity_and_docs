import axios from "axios";
import { hooksPayload, IBaseHook } from "../interface";

class BaseHooks implements IBaseHook {
    constructor() { }

    async baseGetHook(payload: hooksPayload) {
        try {
            const res = await axios.get(payload.endpoint, { params: payload.data, headers: payload.hd })
            return res.data
        } catch (err: any) {

        }
    }

    async basePostHook(payload: hooksPayload) {
        try {
            const res = await axios.post(payload.endpoint, payload.data, { headers: payload.hd })
            return res.data
        } catch (err: any) {
        }
    }

    async basePutHook(payload: hooksPayload) {
        try {
            const res = await axios.put(payload.endpoint, payload.data, { headers: payload.hd })
            return res.data
        } catch (err: any) {
        }
    }


    async baseDelHook(payload: hooksPayload) {
        try {
            const end = payload.endpoint + "?auth=" + payload.data.auth
            const res = await axios.delete(end)
            return res.data
        } catch (err: any) {
        }
    }

}

const baseHooks = new BaseHooks()

export default baseHooks