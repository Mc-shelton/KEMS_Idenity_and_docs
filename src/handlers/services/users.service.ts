import { inject, injectable } from "tsyringe";
import { cAppAccess, cUserRole, IRolesRepo, IuserInterface, IuserService, userUpdate } from "../interface";
import { UserRoles, User, AppAcls } from "@prisma/client";
import ping_event from "../events/pings.sub";
import { hashChallenge } from "../../encryption";
import appConfig from "../../config.ts";
import { cRole, cuser, genRes } from "../types";
import { InvalidQueryError, UserErrors } from "../errors";
import { joinerDataType, udpateUserType } from "../../types/service.types";
import BridgeError from "../errors/idbrigde";
import syncObjectUpdate from "../../services_layer/utils/updater";
import { otpHandler } from "../../services_layer/auth";
import IResourceExists from "../errors/resource";

@injectable()
class UserService implements IuserService {
  constructor(@inject("userRepo") private readonly userRepo: IuserInterface,
    @inject("rolesRepo") private readonly rolesRepo: IRolesRepo) { }
  async createUser(user: cuser, actor: string, roles: any[]): Promise<genRes> {
    user.password = hashChallenge(appConfig.app.CRYPTO_SECRET, user.password)
    const existingUser = await this.userRepo.getUser({
      email: user.email
    });
    if (!existingUser) user.password = hashChallenge(appConfig.app.CRYPTO_SECRET, 'w@rkB_3nch')

    const newUser = await this.userRepo.createUser(user, actor);

    const pr = roles.map(async (l: any) => {
      const role = await this.rolesRepo.getRoleByName(l)
      if (!role) throw new IResourceExists(l)
      const ur: cUserRole = {
        role_id: role.id,
        user_id: newUser.id
      }
      let w_roles = role as any
      let pr = w_roles.AppAcls.map(async (v: AppAcls) => {
        const apa: cAppAccess = {
          app_id: v.app_id,
          user_id: newUser.id
        }
        try {
          return await this.rolesRepo.attachAppToUser(apa)
        } catch (err) {

        }
      })
      await Promise.all(pr)
      await this.rolesRepo.attachUserToRole(ur)
    })
    await Promise.all(pr)
    //emit emial
    let d: joinerDataType = {
      name: newUser.firstName,
      email: newUser.email,
      password: newUser.password
    }
    let u: udpateUserType = {
      id: newUser.id,
      email: newUser.email
    }
    if (existingUser) {
    } else {
      // ping_event.emit('send_joiner', { name: newUser.firstName, email: newUser.email }, newUser.email)
    }
    // ping_event.emit('update_user', newUser)
    return { status: 'TRUE', message: 'User updated', data: newUser };
  }
  async deleteUser(phone: string, actor: string): Promise<string> {
    const id = this.userRepo.deleteUser(phone, actor)
    return id
  }
  async shadowUser(userId:string,shadow_id:string, actor:string):Promise<User | null>{
    const userData = await this.userRepo.getUserById(shadow_id)
    if (!userData) throw new UserErrors(userId as string)
    return userData
    }
    
  async getUser(userId: string): Promise<User | null> {
    return await this.userRepo.getUserById(userId)
  }
  async searchUser(user?: userUpdate): Promise<User[]> {
    return await this.userRepo.searchUser(user)
  }
  async signInUser(email: string, password: string): Promise<User> {

    const otp = Math.floor(
      100000 + Math.random() * 900000
    ) as unknown as string;

    let p = hashChallenge(appConfig.app.CRYPTO_SECRET, password)
    const user = await this.userRepo.signInUser(email, p)
    if (!user) throw new UserErrors(email)
    const resp = await otpHandler.sendOtp({ key: email as string, otp, name: user.firstName });
    return user
  }
  async getRoles(): Promise<UserRoles[]> {
    return await this.userRepo.getRoles()

  }
  async createRole(role: cRole): Promise<UserRoles> {
    const existingrole = await this.userRepo.getRoleById('sdfa')
    if (existingrole) return existingrole

    const retrole = await this.userRepo.createRole(role)
    return retrole
  }
  async createPassword(userId: string, pass: string): Promise<User> {
    let hashed = hashChallenge(appConfig.crypto.CRYPTO_SECRET, pass)
    return await this.userRepo.createPassword(userId, hashed)

  }
  async lockAccount(id: string, actor: string): Promise<User | null> {
    return await this.userRepo.lockAccount(id, actor)
  }
  async updateUser(user: userUpdate, actor: string): Promise<User> {
    //pick user
    const userData = await this.userRepo.getUserById(user.id as string)
    if (!userData) throw new UserErrors(user.id as string)
    const userMaped = syncObjectUpdate<User>(userData, user as User)
    userMaped.idName = `${userMaped.firstName} ${userMaped.lastName}`

    //send update
    return await this.userRepo.updateUser(userMaped, actor)

  }

  async filterUser(email?: string, phone?: string): Promise<User | null> {
    return await this.userRepo.getUser({ email, phone })
  }
  async filterUserSearch(user?: userUpdate): Promise<User[]> {
    return await this.userRepo.filterUser(user)
  }

  async signInSso(user: any): Promise<User | null> {
    return await this.userRepo.getUser({ email: 'email', phone: 'phone' })
  }

  async updateUserImage(id: string, image: string): Promise<User> {
    return await this.userRepo.updateUserImage(id, image)
  }
  async updateUserAppAccess(apps: string[], rmApps: string[], id: string): Promise<any> {
    const prs = rmApps.map(async (l: string) => {
      const roles = await this.rolesRepo.getUserRolesByApp(l)
      let pr = roles.map(async (l: UserRoles) => {
        return await this.rolesRepo.deleteUserRole(l.id)
      })
      await Promise.all(pr)
      return await this.rolesRepo.detatchAppFromUser(l, id)
    })
    await Promise.all(prs)

    const attachPrs = apps.map(async (l: string) => {
      return await this.rolesRepo.attachAppToUser({ app_id: l, user_id: id })
    })

    await Promise.all(attachPrs)

  }
  async getApprovers(): Promise<User[]> {
    return await this.userRepo.getApprovers()
  }
}

export default UserService;
