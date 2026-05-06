import express, { NextFunction, Request, Response } from "express";
import { authLayer } from "../../services_layer/auth";
import { IRequest } from "../../types/service.interface";
import { redisHandler } from "../../redis";
import { TokenBlackList } from "@prisma/client";
import Logger from "../../startup/logger";
import appConfig from "../../config.ts";

const logger = new Logger("auth middleware")
const authenticate = async (req: IRequest, res: Response, next: NextFunction) => {
  const bearer = req.headers.authorization;
  const service = req.headers["x-api-service"];
  const auth_key = req.headers["x-api-key"];
  //unauthorized request

  try {

    if (bearer) {
      const token = bearer?.split("Bearer ")[1]?.trim();
      if (!token)
        return res.status(403).json({
          message: "invalide bearer token",
        });
      const { status, message, user } = await authLayer.verifyToken(token);
      if (status === false)
        return res.status(403).json({
          message,
        });

      req.user = user;

      let blackList = (await redisHandler.getter('BlackList')).data as unknown as TokenBlackList[]
      let l = blackList.filter((l) => l.key === bearer)
      if (l.length > 0) return res.status(403).json({ message: 'this user has been deleted' })
      next();
    } else if (auth_key && service) {

      if (auth_key === appConfig.app.API_KEY && service === "SignUp") {
        req.access = "TEMPUSER";
        return next();
      } else {
        return res.status(403).json({
          message: "invalid key or service",
        });
      }
    } else {
      req.access = 'GUEST'
      next()
    }

  } catch (err: any) {
    res.status(500).json({ message: 'internal server error, or wrong payload' })
    logger.genError(err.message)
  }
};

export default authenticate;
