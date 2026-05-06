import { User } from "@prisma/client"

type jwtReturn ={
        status:boolean
        message?:string
        user?:User
    }
type otpSetter ={
    key:string,
    otp:string,
    name?:string
}

type otpData = {
    name?:string,
    otp:string
}
type otpRes = {
    status:boolean,
    message:string
}
type filePaths = 'projects' | 'profiles' | 'roles'
type acList = {
    [key:string]:{[key:string]:string[]}
}
type sessionRes ={
    session?:string,
    message:string,
    existingSession:boolean
}
type joinerDataType ={
    name:string
    email:string
    password:string
}
type udpateUserType = {
    id:string,
    email:string
}
type iQuery = {[key:string]:any}

export {
    udpateUserType,
    joinerDataType,
    jwtReturn,
    otpRes,
    otpSetter,
    sessionRes,
    iQuery,
    filePaths,
    acList,
    otpData
}