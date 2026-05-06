import { injectable, inject, injectAll } from "tsyringe";
import { IuserInterface, userUpdate } from "../interface";
import { cRole, cuser, gUser, genRes } from "../types";
import { $Enums, PrismaClient, RegisterLogs, User, UserRoles } from "@prisma/client";

@injectable()
class UserRepository implements IuserInterface {
  constructor(@inject("prisma") private readonly prisma: PrismaClient) { }
  async createUser(user: cuser, actor: string): Promise<User> {
    const createUser = await this.prisma.user.upsert({
      where: {
        email: user.email,
        status: 'ACTIVE'
      },
      create: {
        email: user.email,
        firstName: user.firstName,
        idName: user.idName,
        lastName: user.lastName,
        password: user.password,
        country: user.country,
        phone: ''
      },
      update: {
        firstName: user.firstName,
        lastName: user.lastName,
        country: user.country
      }
    });
    return createUser;
  }
  async getApprovers(): Promise<User[]> {
    return await this.prisma.user.findMany({
      where:{
        UserRoles:{
          some:{
            Role:{
              Acls:{
                can_approve:true
              },
              AppAcls:{
                some:{
                  App:{
                    nav_path:'el_service'
                  }
                }
              }
            }
          }
        }
      }
    })
  }
  async getFirstApprover(): Promise<User | null> {
    return await this.prisma.user.findFirst({
      where:{
        UserRoles:{
          some:{
            Role:{
              type:'APPROVER'
            }
          }
        }
      }
    })
  }
  async getUserByName(user: string): Promise<User | null> {
    return this.prisma.user.findUnique({
      where: {
        idName: user
      },
      include: {
        UserRoles: {
          include: {
            Role: true
          }
        },
        AppAccess: {
          include: {
            App: true
          }
        }

      }
    })
  }

  async updateUserImage(id: string, image: string):Promise<User> {
    return await this.prisma.user.update({
      where: {
        id
      },
      data: {
        url_image: image

      }, include: {
        UserRoles: {
          include: {
            Role: true
          }
        },
        AppAccess: {
          include: {
            App: true
          }
        }

      }
    })
  }

  async getUser(user: gUser): Promise<User | null> {
    const theUser = this.prisma.user.findFirst({
      where: {
        AND: [
          { email: { equals: user.email } },
          { phone: { equals: user.phone } },
        ],

      }, include: {
        UserRoles: {
          include: {
            Role: true
          }
        },
        AppAccess: {
          include: {
            App: true
          }
        }
      }
    });
    return theUser;
  }


  async getFinanceUsers(): Promise<User[]> {
    return this.prisma.user.findMany({
      where: {
        status:"ACTIVE",
        UserRoles: {
          some: {
            Role: {
              type: {
                in: ['ADMIN', 'APPROVER']
              },
              AppAcls: {
                some: {
                  App: {
                    nav_path: 'pj_service'
                  }
                }
              }
            }
          }
        }
      }
    })
  }

  async searchUser(user?: userUpdate): Promise<User[]> {
    if (!user) return await this.prisma.user.findMany({
      include: {
        AppAccess: {
          include: {
            App: true
          }
        },
        UserRoles: {
          include: {
            Role: true
          }
        }
      }
    })
    if (!user?.firstName && !user?.status && !user?.email && !user?.status && !user?.lastName) return await this.prisma.user.findMany({
      include: {
        AppAccess: {
          include: {
            App: true
          }
        },
        UserRoles: {
          include: {
            Role: true
          }
        }
      }
    })
    if (user.status == 'true') { user.status = true } else {
      user.status = false
    }
    return await this.prisma.user.findMany({
      where: {
        OR: [
          { email: { equals: user.email as string } },
          { firstName: { equals: user.firstName as string } },
          { lastName: { equals: user.lastName as string } },
          // { status: { equals: user.active as boolean } },
          // { role: { equals: user.role as string } },
        ]
      }
    })

  }
  async getUserById(id: string): Promise<User | null> {
    return await this.prisma.user.findUnique({
      where: {
        id,
      },
      include: {
        UserRoles: {
          include: {
            Role: true
          }
        },
        AppAccess: {
          include: {
            App: true
          }
        }
      }
    });
  }
  async deleteUser(email: string, actor: string): Promise<any> {
    const delUser = await this.prisma.user.delete({
      where: {
        email,
      },
    });
    return delUser.id;
  }
  async getRoles(): Promise<UserRoles[]> {
    return await this.prisma.userRoles.findMany({
      include: {
        // Users: true
      }
    })
  }
  async createRole(role: cRole): Promise<UserRoles> {

    return await this.prisma.userRoles.create({
      data: {
        role_id: 'roleid',
        user_id: 'userid'
      }

    })
  }
  async trick(user: string): Promise<User | null> {
    return await this.prisma.user.findUnique({
      where: {
        id: user
      }
    })
  }

  async getRoleById(role: string): Promise<UserRoles | null> {
    return await this.prisma.userRoles.findUnique({
      where: {
        id: role
      }
    })

  }
  async updateUser(user: User, actor: string): Promise<User> {
    this.prisma.registerLogs.create({
      data: {
        user: user.id,
        action: 'UPDATED',
        createdBy: actor,
        updatedBy: actor
      }
    })
    return await this.prisma.user.update({
      where: {
        id: user.id
      },
      data: user
    })

  }
  async signInUser(email: string, password: string): Promise<User | null> {
    this.prisma.user.update({
      where: {
        email
      },
      data: {
        lastLogin: new Date()

      }
    })
    return await this.prisma.user.findUnique({
      where: {
        email,
        password
      },
      include: {
        AppAccess: {
          include: {
            App: true
          }
        }
      }
    })

  }
  async createPassword(id: string, password: string): Promise<User> {
    return await this.prisma.user.update({
      where: {
        id
      },
      data: {
        password,
        status: 'ACTIVE'
      }
    })

  }
  async lockAccount(id: string): Promise<User | null> {
    return await this.prisma.user.update({
      where: {
        id
      },
      data: {
        status: 'ACTIVE'
      }
    })

  }
  async registerLogs(id: string): Promise<RegisterLogs> {
    return await this.prisma.registerLogs.create({
      data: {
        action: 'UPDATED',
        updatedBy: '',
        user: '',
        createdBy: ''
      }
    })
  }

  async filterUser(user?: userUpdate): Promise<User[]> {

    if (!user) return await this.prisma.user.findMany(
      {
        include: {
          UserRoles: {
            include: {
              Role: true
            }
          },
          AppAccess: {
            include: {
              App: true
            }
          }

        }
      }
    )


    if (user.status == 'true') { user.status = true } else {
      user.status = 'ACTIVE'
    }
    return await this.prisma.user.findMany({
      where: user as User,
      include: {
        UserRoles: {
          include: {
            Role: true
          }
        },
        AppAccess: {
          include: {
            App: true
          }
        }

      }
    })
  }

}
export default UserRepository;
