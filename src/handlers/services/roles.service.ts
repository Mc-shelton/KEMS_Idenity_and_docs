import { AppAcls, Country, PrismaClient, Roles, User, UserRoles } from "@prisma/client";
import { inject, injectable } from "tsyringe";
import { cAppAccess, cAppAcls, cCountry, cPermissions, cRoles, cUserRole, IRolesRepo, IRolesService } from "../interface";
import IResourceExists from "../errors/resource";

@injectable()
class RolesService implements IRolesService {
    constructor(@inject("rolesRepo") private readonly rolesRepo: IRolesRepo) { }
    async createRole(role: cRoles, apps: string[], permissions: any[], edit: boolean): Promise<Roles> {
        const r = await this.rolesRepo.getRoleByName(role.name)
        if (r && !edit) throw new IResourceExists(role.name)
        let perm: any = {
            can_approve: false,
            can_delete: false,
            can_edit_profile: false,
            can_edit_settings: false,
            can_read: false,
            weight: 0
        }
        permissions.forEach((p: keyof cPermissions) => {
            perm[p] = true as never
        })

        let { id } = await this.rolesRepo.creatPermission(perm)
        role.acls_id = id
        const role_ = await this.rolesRepo.createRole(role);
        let appAcls: cAppAcls[] = []
        apps.forEach(a => {
            let ac: cAppAcls = {
                app_id: a,
                role_id: role_.id
            }
            appAcls.push(ac)
        })
        await this.rolesRepo.deleteApps(role_.id)
        await this.rolesRepo.createAppControles(appAcls)
        return role_
    }

    async getRoles(): Promise<Roles[]> {
        return await this.rolesRepo.getRoles()
    }
    async getRoleByName(role: string): Promise<Roles | null> {
        return await this.rolesRepo.getRoleByName(role)
    }
    async getRoleById(p: string): Promise<Roles | null> {
        return await this.rolesRepo.getRoleById(p)

    }
    async createCountry(country: cCountry, edit?: boolean): Promise<Country> {
        const c = await this.rolesRepo.getCountryById(country.office_id)
        if (c && !edit) throw new IResourceExists(c.office_id)
        return await this.rolesRepo.createCountry(country)
    }
    async getCountries(): Promise<Country[]> {
        return await this.rolesRepo.getCountries()
    }
    async updateUserRoles(roles: string[], rmRoles: string[], id: string): Promise<any> {
        const detachPromises = rmRoles.map(async (l: string) => {
            const ur = await this.rolesRepo.getUserRolesByRole(l, id)
            if(!ur)return
            return await this.rolesRepo.detachUserFromRole(ur.id)
        })
        await Promise.all(detachPromises)
        const pr = roles.map(async (l: any) => {
            const role = await this.rolesRepo.getRoleByName(l)
            if (!role) throw new IResourceExists(l)
            const ur: cUserRole = {
                role_id: role.id,
                user_id: id
            }
            let w_roles = role as any
            let pr = w_roles.AppAcls.map(async (v: AppAcls) => {
                const apa: cAppAccess = {
                    app_id: v.app_id,
                    user_id: id
                }
                try {
                    return await this.rolesRepo.attachAppToUser(apa)
                }
                catch (err) {

                }

            })
            await Promise.all(pr)
            await this.rolesRepo.attachUserToRole(ur)
        })

        await Promise.all(pr)
    }

    async updateUserCountry(user: string, country: string): Promise<User> {
        return await this.rolesRepo.updateUserCountry(user, country)
    }
}

export default RolesService