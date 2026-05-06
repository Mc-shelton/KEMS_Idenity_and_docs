import { container } from "tsyringe";
import UserService from "./users.service";
import RolesService from "./roles.service";
import { appsRepository, rolesRepository, userRepository,  } from "../repositories";
import AppsService from "./apps.repo";

const userServiceContainer = container.register('userRepo', {useValue:userRepository})
const rolesServiceContainer = container.register('rolesRepo', {useValue:rolesRepository})
const appsServiceContainer = container.register('appsRepo', {useValue:appsRepository})

userServiceContainer.register('rolesRepo', {useValue:rolesRepository})

const userService = userServiceContainer.resolve(UserService)
const rolesService = rolesServiceContainer.resolve(RolesService)
const appsService = appsServiceContainer.resolve(AppsService)

export {
    userService,
    rolesService,
    appsService
}