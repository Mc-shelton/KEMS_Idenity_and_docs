import express, { Request, Response } from "express";
import { accountsController, appsController, rolesController } from "../handlers/controllers";
import { userRepository } from "../handlers/repositories";
const accountsRouter = express.Router();

accountsRouter.get("/otp", accountsController.sendOtp);
accountsRouter.get("/otp/verify", accountsController.verifyOtp);
accountsRouter.post("/user", accountsController.createUser);
accountsRouter.post("/delete", accountsController.deleteUser);
accountsRouter.get("/user", accountsController.signInUser)
accountsRouter.get("/user/filter", accountsController.filterUserSearch)
accountsRouter.get("/user:id", accountsController.getUser)
accountsRouter.put("/user/password", accountsController.updatePassword)
accountsRouter.put("/user", accountsController.updateUser)
accountsRouter.get("/user/search", accountsController.searchUser)
accountsRouter.get("/trick", async (req: Request, res: Response) => {
    const user = await userRepository.trick(req.query.name as string)
    return res.json({ message: 'true', data: user })
})
accountsRouter.get("/otp", accountsController.sendOtp);

//roles
accountsRouter.get("/roles", rolesController.getRoles)
accountsRouter.get('/roles/id', rolesController.getRoleById)
accountsRouter.post('/roles', rolesController.createRole)
accountsRouter.put('/roles/user', rolesController.updateUserRoles)


//profiles
accountsRouter.post("/profiles", accountsController.deleteUser);
accountsRouter.post("/update", accountsController.deleteUser);
accountsRouter.get("/permissions", rolesController.getPermissions);


//countries
accountsRouter.get('/countries', rolesController.getCountries)
accountsRouter.post('/countries', rolesController.createCountry)
accountsRouter.put('/countries/user', rolesController.updateUserCountry)


//apps
accountsRouter.get('/apps', appsController.getApps)
accountsRouter.post('/apps', appsController.createApp)
accountsRouter.put('/apps/user', rolesController.updateUserApps)

//approvers
accountsRouter.get('/users/approvers', accountsController.getApprovers)
accountsRouter.get('/users/leaves', accountsController.getPendingLeaves)
accountsRouter.get("/users/leave_balances", accountsController.getUserLeaveBalances)

// shadow
accountsRouter.get('/users/shadow', accountsController.shadowUserRequest)

export default accountsRouter;
