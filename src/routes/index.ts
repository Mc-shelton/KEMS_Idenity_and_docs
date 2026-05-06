import  express, { NextFunction, Request, Response }  from "express"
import accountsRouter from "./accounts.routes"
import votersRouter from "./voters.routes"
const apiv1 = express.Router()

apiv1.use('/accounts',accountsRouter)
apiv1.use("/voters", votersRouter)

export default apiv1
