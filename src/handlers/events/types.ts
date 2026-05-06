import { joinerDataType, udpateUserType } from "../../types/service.types"

interface IBlackListMethods {
    addBlackList(phone:string, token:string):void
}
interface IPingMethods{
    sendCampMail(data:joinerDataType):void
    updateByTenKDetailsMeth(user:udpateUserType):void
}
export {
    IBlackListMethods,
    IPingMethods
}