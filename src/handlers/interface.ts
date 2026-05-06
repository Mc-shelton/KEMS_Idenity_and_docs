import {
  UserRoles,
  TokenBlackList,
  User,
  RegisterLogs,
  Roles,
  Acls,
  AppAcls,
  Country,
  Apps,
  AppAccess,
} from "@prisma/client";
import {
  cRole,
  cuser,
  gUser,
  genRes,
  libSelector,
  paperSelector,
} from "./types";
import { filePaths } from "../types/service.types";
import { boolean } from "joi";

interface IuserInterface {
  createUser(user: cuser, actor: string): Promise<User>;
  getUser(user: gUser): Promise<User | null>;
  getRoles(): Promise<UserRoles[]>
  getRoleById(name: string): Promise<UserRoles | null>
  createRole(crole: cRole): Promise<UserRoles>
  deleteUser(phone: string, actor: string): Promise<string>;
  getUserById(id: string): Promise<User | null>;
  updateUser(user: User, actor: string): Promise<User>
  signInUser(email: string, password: string): Promise<User | null>
  createPassword(id: string, password: string): Promise<User>
  lockAccount(id: string, actor: string): Promise<User | null>
  registerLogs(id: string): Promise<RegisterLogs>
  searchUser(user?: userUpdate): Promise<User[]>
  filterUser(user?: userUpdate): Promise<User[]>
  trick(user: string): Promise<User | null>
  getUserByName(user: string): Promise<User | null>
  getFinanceUsers(): Promise<User[]>
  updateUserImage(id:string, image:string):Promise<User>
  getApprovers(): Promise<User[]>
  getFirstApprover(): Promise<User | null>
}

interface IuserInterfaceD {
  getUsers(): Promise<User[]>
  getUser(user: string): Promise<User | null>;
  deleteUser(email: string): Promise<string>;
  getUserById(id: string): Promise<User | null>;
  createPassword(id: string, password: string): Promise<User>
  
}

type userUpdate = {
  [key in keyof User]?: string | number | boolean | Date
}
interface IuserService {
  createUser(user: cuser, actor: string, roles?: any[],): Promise<genRes>;
  deleteUser(phone: string, actor: string): Promise<string>;
  getRoles(): Promise<UserRoles[]>
  createRole(crole: cRole): Promise<UserRoles>
  searchUser(user?: userUpdate): Promise<User[]>
  filterUser(email?: string, phone?: string): Promise<User | null>
  getUser(userId: string): Promise<User | null>
  createPassword(userId: string, pass: string): Promise<User>
  signInUser(email: string, password: string,): Promise<User>
  updateUser(user: userUpdate, actor: string): Promise<User>
  lockAccount(id: string, actor: string): Promise<User | null>
  filterUserSearch(user?: userUpdate): Promise<User[]>
  signInSso(user: any): Promise<User | null>
  updateUserImage(id:string, image:string):Promise<User>
  updateUserAppAccess(apps:string[], rmApps:string[], id:string):Promise<any>
  getApprovers(): Promise<User[]>
  shadowUser(userId:string,shadow_id:string, actor:string):Promise<User | null>
}

interface IuserServiceD {
  getUsers(): Promise<User[]>
  deleteUser(email: string): Promise<string>;
  getUser(userId: string): Promise<User | null>
  getApprovers(): Promise<User[]>
  createPassword(userId: string, pass: string): Promise<User>
}

interface IstartUp {
  getBlackList(): Promise<TokenBlackList[] | null>;
  addBlackList(phone: string, token: string): void;
}
interface IFileHandler {
  filePersistor(tempName: string, file: string, filePath: filePaths): string | null
  deleteFile(name: string): void
}

interface cRoles extends Omit<Roles, 'id'> { }
interface cUserRole extends Omit<UserRoles, 'id'> { }
interface cPermissions extends Omit<Acls, 'id'> { }
interface cAppAcls extends Omit<AppAcls, 'id'> { }
interface cCountry extends Omit<Country, 'id'> { }
interface cApps extends Omit<Apps, 'id'> { }
interface cAppAccess extends Omit<AppAccess, 'id'> { }

interface IBaseRoles {
  createRole(role: cRoles, apps?: string[], permissions?: any[], edit?: boolean): Promise<Roles>
  getRoles(): Promise<Roles[]>
  getRoleByName(role: string): Promise<Roles | null>
  getRoleById(p: string): Promise<Roles | null>
  createCountry(country: cCountry, edit?: boolean): Promise<Country>
  getCountries(): Promise<Country[]>
  updateUserCountry(user:string, country:string):Promise<User>

}

interface IBaseApps {
  createApp(p: cApps): Promise<Apps>
  getApps(): Promise<Apps[]>

}
interface IRolesService extends IBaseRoles {
  updateUserRoles(roles:string[],rmRoles:string[], id:string):Promise<any>
 }

interface IRolesRepo extends IBaseRoles {
  creatPermission(p: cPermissions): Promise<Acls>
  attachUserToRole(p: cUserRole): Promise<UserRoles>
  createAppControles(p: cAppAcls[]): Promise<any>
  getCountryById(id: string): Promise<Country | null>
  deleteApps(role: string): Promise<any>
  attachAppToUser(p: cAppAccess): Promise<AppAccess>
  detatchAppFromUser(app_id:string, user_id:string): Promise<AppAccess>
  detachUserFromRole(id:string): Promise<UserRoles>
  getUserRolesByApp(id:string):Promise<UserRoles[]>
  getUserRolesByRole(name:string, user_id:string):Promise<UserRoles | null>
  deleteUserRole(id:string):Promise<UserRoles>
}

export {
  IuserInterface,
  cCountry,
  IBaseApps,
  cApps,
  IRolesService,
  IuserService,
  IRolesRepo,
  cAppAcls,
  IFileHandler,
  IstartUp,
  userUpdate,
  IuserInterfaceD,
  cPermissions,
  cAppAccess,
  cUserRole,
  cRoles,
  IuserServiceD
};
