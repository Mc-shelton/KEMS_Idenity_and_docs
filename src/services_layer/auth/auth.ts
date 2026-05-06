import { User } from "@prisma/client";
import jwt  from "jsonwebtoken";
import { IauthLayer } from "../../types/service.interface";
import {  jwtReturn } from "../../types/service.types";
import { userService } from "../../handlers/services";
import { UserErrors } from "../../handlers/errors";
import appConfig from "../../config.ts";
import { userRepository } from "../../handlers/repositories";
import updateByTenkDetails from "../web_actions/update_user";

class AuthLayer implements IauthLayer {
    
    private readonly key:string
    constructor(
    ){
        this.key = appConfig.jwt.SECRET
    }
    signToken(p: Omit<User, 'password'>): string {
        const token = jwt.sign(p,this.key, {expiresIn:'7d'})
        return token
    }
    async verifyToken(t: string): Promise<jwtReturn> {
        let jReturn:jwtReturn ={
            status:false
        };
        try{
            const verify = jwt.verify(t, this.key) as User
            const user = await userService.getUser(verify.id)
            if(!user)throw new UserErrors(verify.id)
            jReturn ={
                status:true,
                user
            }
            
        }catch(err){
            //@ts-ignorex
            jReturn={status: false, message:err.message}

        }
        return jReturn
    }
     
    async decodeToken(t: string): Promise<jwtReturn> {
        let jReturn:jwtReturn ={
            status:false
        };
        try{
            const verify = jwt.decode(t) as any
            const us = await userRepository.getUserByName(verify.name)
            if(!us)throw new UserErrors(verify.name)
            const user = await updateByTenkDetails(us)

            jReturn ={
                status:true,
                user
            }
            
        }catch(err){
            //@ts-ignorex
            jReturn={status: false, message:err.message}

        }
        return jReturn
    }
    
}
const authLayer = new AuthLayer()
export default authLayer