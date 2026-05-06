import { User, UserRoles} from '@prisma/client'

interface cuser extends Omit<User, 'id' | 'phone' | 'url_image' | 'status' | 'lastLogin' | 'createdAt'>{}
interface cRole extends Omit<UserRoles, 'createdAt'| 'updatedAt' |'id' >{}
type IObject = {[key:string]:string}

type gUser = {
    email?:string,
    phone?:string
}
type genRes = {
    status:'TRUE'|'FALSE' | 'TRUTHY'
    message?:string,
    data?:{[key:string ]:string | null | boolean | number | Date }
}
const statusEnums = {
    TRUTHY:200,
    TRUE:201,
    FALSE:404
}
const errorEnums = {
    SERVER:'internal server error. try again later',
    FIELDS:'you must provid all the fields',
    PROFILE:"you must have a profile to perform this action"

}
type libSelector = 'ALL' | 'BYNAME'
type paperSelector = "ALL" | 'BYTYPE' | 'BYSUBJECT' | 'BYLIB'

export {
    genRes,
    paperSelector,
    IObject,
    libSelector,
    cuser,
    statusEnums,
    errorEnums,
    gUser,
    cRole,
}