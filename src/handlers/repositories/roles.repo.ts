import { Acls, AppAccess, AppAcls, Country, PrismaClient, Roles, User, UserRoles } from "@prisma/client";
import { inject, injectable } from "tsyringe";
import { cAppAccess, cAppAcls, cCountry, cRoles, cUserRole, IRolesRepo } from "../interface";

@injectable()
class RolesRepository implements IRolesRepo {
    constructor(@inject("prisma") private readonly prisma: PrismaClient) { }
    async createRole(role: cRoles): Promise<Roles> {
        const role_ = await this.prisma.roles.upsert({
            where: {
                name: role.name
            },
            create: {
                ...role
            }, update: {
                acls_id: role.acls_id
            }
        });
        return role_;
    }
    async deleteApps(role: string): Promise<any> {
        return await this.prisma.appAcls.deleteMany({
            where: {
                role_id: role
            }
        })
    }
    async getRoles(): Promise<Roles[]> {
        return await this.prisma.roles.findMany({
            include: {
                Acls: true,
                AppAcls: {
                    include: {
                        App: true
                    }
                }
            }
        })
    }
    async createAppControles(p: cAppAcls[]): Promise<any> {
        return await this.prisma.appAcls.createMany({
            data: p
        })
    }

    async creatPermission(p: Acls): Promise<Acls> {
        return await this.prisma.acls.create({
            data: p
        })
    }
    async getRoleByName(role: string): Promise<Roles | null> {

        return await this.prisma.roles.findUnique({
            where: {
                name: role,

            }, include: {
                AppAcls: true,
                Acls: true
            },
        })
    }

    async getRoleById(p: string): Promise<Roles | null> {
        return await this.prisma.roles.findUnique({
            where: {
                id: p,

            }, include: {
                Acls: true
            },
        })
    }
    async attachUserToRole(p: cUserRole): Promise<UserRoles> {
        return await this.prisma.userRoles.create({
            data: p
        })
    }
    async attachAppToUser(p: cAppAccess): Promise<AppAccess> {
        return await this.prisma.appAccess.create({
            data: p
        })
    }

    async createCountry(country: cCountry): Promise<Country> {
        const c = await this.prisma.country.upsert({
            where: {
                office_id: country.office_id
            },
            create: {
                ...country
            },
            update: {
                name: country.name,
                currency: country.currency,
                parent: country.parent && country.parent,
                office_id: country.office_id
            }
        });
        return c;
    }

    async getCountries(): Promise<Country[]> {
        return await this.prisma.country.findMany({
            include: {
                Users: true
            }
        })
    }
    async getCountryById(id: string): Promise<Country | null> {
        return await this.prisma.country.findUnique({
            where: {
                office_id: id
            }
        })
    }
    async detachUserFromRole(id: string): Promise<UserRoles> {
        return await this.prisma.userRoles.delete({
            where: {
                id
            }
        })
    }
    async detatchAppFromUser(app_id: string, user_id: string): Promise<AppAccess> {
        return await this.prisma.appAccess.delete({
            where: {
                user_id_app_id: {
                    app_id,
                    user_id
                }
            }
        })
    }
    async updateUserCountry(user: string, country: string): Promise<User> {
        return await this.prisma.user.update({
            where: {
                id: user
            },
            data: {
                country: country
            }
        })
    }
    async getUserRolesByApp(id: string): Promise<UserRoles[]> {
        return await this.prisma.userRoles.findMany({
            where: {
                Role: {
                    AppAcls: {
                        some: {
                            app_id: id
                        }
                    }
                }
            }
        })
    }
    async deleteUserRole(id: string): Promise<UserRoles> {
        return await this.prisma.userRoles.delete({
            where: {
                id
            }
        })
    }
    async getUserRolesByRole(name: string, user_id: string): Promise<UserRoles | null> {
        return await this.prisma.userRoles.findFirst({
            where: {
                user_id,
                Role: {
                    name
                }
            }
        })
    }
}

export default RolesRepository