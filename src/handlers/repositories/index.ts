import { container } from "tsyringe";
import { prismaClient } from "../../prisma";
import UserRepository from "./users.repo";
import RolesRepository from "./roles.repo";
import StartUpRepository from "./startup.repo";
import AppsRepository from "./apps.repo";

const prismaContainer = container.register('prisma', {useValue:prismaClient})

const userRepository = prismaContainer.resolve(UserRepository)
const rolesRepository = prismaContainer.resolve(RolesRepository)
const startUpRepository = prismaContainer.resolve(StartUpRepository)
const appsRepository = prismaContainer.resolve(AppsRepository)

export {
    userRepository,
    startUpRepository,
    appsRepository,
    rolesRepository,
}

