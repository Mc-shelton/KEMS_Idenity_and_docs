import express, { Request, Response } from "express";
import { userService } from "../services";
import { IObject, cuser, errorEnums, statusEnums } from "../types";
import Logger from "../../startup/logger";
import { otpSchema, phoneSchema, userSchema } from "../../validators/joi";
import { redisHandler } from "../../redis";
import { authLayer, otpHandler } from "../../services_layer/auth";
import randomiz from "../../services_layer/utils/randomiz";
import { User } from "@prisma/client";
import { startUpRepository } from "../repositories";
import black_list_event from "../events/blackList.sub";
import { customErrorChecker } from "../errors";
import fs from "fs";
import { fileHandler } from "../../services_layer/files";
import { IRequest } from "../../types/service.interface";
import { PrismaClientKnownRequestError } from "@prisma/client/runtime/library";
import { number } from "joi";
import { iQuery } from "../../types/service.types";
import { userUpdate } from "../interface";
import { acl_weights } from "../middlewares/actl_weights";
import baseHooks from "../../services_layer/base/base";
import { randomUUID } from "crypto";
import { IDENTITY_EVENTS, publishIdentityEvent } from "../../rabbitmq/publishers/identity.events";

const logger = new Logger("accounts controller");
const accountsController = express.Router();

//send otp
const sendOtp = async (req: IRequest, res: Response) => {
  const actor = req.user
  const { email } = req.query;
  if (!email)
    return res.status(400).json({ message: errorEnums.FIELDS });
  // const { error } = phoneSchema.validate(email);
  // if (error)
  //   return res
  //     .status(400)
  //     .json({ message: "kindly provide a valid email number" });
  //send otp
  try {
    const otp = Math.floor(
      100000 + Math.random() * 900000
    ) as unknown as string;
    const resp = await otpHandler.sendOtp({ key: email as string, otp });
    if (resp.status === true) {
      const correlationId =
        (req.headers["x-correlation-id"] as string | undefined) ??
        (req.headers["x-request-id"] as string | undefined) ??
        randomUUID();

      void publishIdentityEvent(
        IDENTITY_EVENTS.OTP_REQUESTED,
        {
          email: email as string,
          actorId: actor?.id ?? "guest",
        },
        correlationId,
      ).catch((error: Error) => {
        logger.genError("failed to publish otp requested event", error.message);
      });

      res.status(200).json({
        message: resp.message,
      });
    } else {
      res.status(500).json({
        message: resp.message,
      });
    }
  } catch (err) {
    return res.status(500).json({
      message: "internal server error, try again later",
    });
  }
};

//create a user
const createUser = async (req: IRequest, res: Response) => {
  const { roles, password, email, firstName, lastName, country } = req.body;
  if (!email || !firstName || !roles || !lastName || !country)
    return res
      .status(400)
      .json({ message: errorEnums.FIELDS });

  const user: cuser = {
    email,
    firstName,
    idName: `${firstName} ${lastName}`,
    lastName,
    password,
    country
  };
  try {
    let newUser = await userService.createUser(user, 'c1e8961a-0ac2-4b2b-bb81-b81645c44ed0', roles);

    // if(newUser.status === 'TRUE' || newUser.status === 'TRUTHY')
    let userdata = newUser.data as User;
    const correlationId =
      (req.headers["x-correlation-id"] as string | undefined) ??
      (req.headers["x-request-id"] as string | undefined) ??
      randomUUID();

    void publishIdentityEvent(
      IDENTITY_EVENTS.USER_CREATED,
      {
        id: userdata?.id,
        email: userdata?.email ?? email,
        firstName: userdata?.firstName ?? firstName,
        lastName: userdata?.lastName ?? lastName,
        country,
        roles,
      },
      correlationId,
    ).catch((error: Error) => {
      logger.genError("failed to publish user created event", error.message);
    });

    res.status(200).json({
      message: 'user updated',
    });
  } catch (err: any) {
    const error = customErrorChecker(err);
    //delete file
    if (error) return res.status(400).json({ message: err.message });
    res.status(500).json({ error: errorEnums["SERVER"] });
    logger.genError(err.message);
  }
};

//delete a user
const deleteUser = async (req: IRequest, res: Response) => {
  const actor = req.user
  const { phone, otp } = req.body;
  let token = req.headers.authorization;
  if (!phone || !otp || !actor)
    return res
      .status(400)
      .json({ message: "you must provide both the phone and the otp" });
  const { error } = otpSchema.validate(otp);

  if (error)
    return res.status(400).json({
      message: "invalid otp",
    });
  //validate otp
  try {
    const resp = await otpHandler.verifyOtp({ key: phone, otp });
    if (resp.status === false)
      return res.status(400).json({ message: "invalid otp" });
    const id = await userService.deleteUser(phone, actor.id);
    otpHandler.deleteOtp(phone);
    if (token) {
      black_list_event.emit("add_to_list", phone, token);
    }

    const correlationId =
      (req.headers["x-correlation-id"] as string | undefined) ??
      (req.headers["x-request-id"] as string | undefined) ??
      randomUUID();

    void publishIdentityEvent(
      IDENTITY_EVENTS.USER_DELETED,
      {
        phone,
        deletedBy: actor.id,
      },
      correlationId,
    ).catch((error: Error) => {
      logger.genError("failed to publish user deleted event", error.message);
    });

    res.status(200).json({
      message: "account successfuly deleted",
      data: {
        id,
      },
    });
  } catch (err) {
    res.status(500).json({
      message: errorEnums.SERVER,
    });
  }
};

const verifyOtp = async (req: Request, res: Response) => {
  const { email, otp } = req.query as IObject;
  if (!email || !otp)
    return res.status(400).json({ message: errorEnums.FIELDS });
  try {
    const verOtp = await otpHandler.verifyOtp({ key: email, otp: otp });
    const user = await userService.filterUser(email) as Omit<User, 'password'>
    let token = authLayer.signToken(user);
    if (verOtp.status === false)
      return res.status(400).json({ message: verOtp.message });
    otpHandler.deleteOtp(email);

    const correlationId =
      (req.headers["x-correlation-id"] as string | undefined) ??
      (req.headers["x-request-id"] as string | undefined) ??
      randomUUID();

    void publishIdentityEvent(
      IDENTITY_EVENTS.OTP_VERIFIED,
      {
        email,
        userId: user?.id ?? "unknown",
      },
      correlationId,
    ).catch((error: Error) => {
      logger.genError("failed to publish otp verified event", error.message);
    });

    res.status(200).json({ message: verOtp.message, token });
  } catch (error: any) {
    const err = customErrorChecker(error);
    if (err) return res.status(400).json({ message: error.message });
    res.status(500).json({ message: errorEnums.SERVER });
    logger.genError(error.message);
  }
};

const shadowUserRequest = async (req: IRequest, res: Response) => {
  const { shadowed_id } = req.query as IObject;
  const user = req.user as any
  if(!user) return res.status(403).json({ message: errorEnums.PROFILE })
  if(user.UserRoles.filter((r: any) => r.Role.type === 'ADMIN').length < 1)return res.status(403).json({message: errorEnums.PROFILE}) 
  if (!shadowed_id)
    return res.status(400).json({ message: errorEnums.FIELDS });
  try {
    const shadowed_user = await userService.shadowUser(user.id, shadowed_id, user.id) as Omit<User, 'password'>
    let token = authLayer.signToken(shadowed_user);
    res.status(200).json({ message: 'shadow approved', token });
  } catch (error: any) {
    const err = customErrorChecker(error);
    if (err) return res.status(400).json({ message: error.message });
    res.status(500).json({ message: errorEnums.SERVER });
    logger.genError(error.message);
  }
};

const getRoles = async (req: Request, res: Response) => {
  try {
    const roles = await userService.getRoles();
    res.status(200).json({ message: 'roles data', data: roles });
  } catch (error: any) {
    const err = customErrorChecker(error);
    if (err) return res.status(400).json({ message: error.message });
    res.status(500).json({ message: errorEnums.SERVER });
    logger.genError(error.message);
  }
};


const createRoles = async (req: IRequest, res: Response) => {
  const { name } = req.body
  if (!name) return res.status(400).json({ message: errorEnums.FIELDS })
  try {
    const roles = await userService.createRole({ role_id: name, user_id: name });
    res.status(200).json({ message: 'roles created', data: roles });
  } catch (error: any) {
    const err = customErrorChecker(error);
    if (err) return res.status(400).json({ message: error.message });
    res.status(500).json({ message: errorEnums.SERVER });
    logger.genError(error.message);
  }
};

const signInUser = async (req: Request, res: Response) => {
  const { email, password } = req.query as iQuery
  if (!email || !password) return res.status(400).json({ message: errorEnums.FIELDS })
  try {
    const user = await userService.signInUser(email, password) as Omit<User, 'password'>;

    const correlationId =
      (req.headers["x-correlation-id"] as string | undefined) ??
      (req.headers["x-request-id"] as string | undefined) ??
      randomUUID();

    void publishIdentityEvent(
      IDENTITY_EVENTS.LOGIN_REQUESTED,
      {
        email,
        userId: user?.id ?? "unknown",
      },
      correlationId,
    ).catch((error: Error) => {
      logger.genError("failed to publish login requested event", error.message);
    });

    res.status(200).json({ message: 'user valid. otp shared on email' });
  } catch (error: any) {
    const err = customErrorChecker(error);
    if (err) return res.status(400).json({ message: error.message });
    res.status(500).json({ message: errorEnums.SERVER });
    logger.genError(error.message);
  }
};
const updateUser = async (req: IRequest, res: Response) => {
  const actor = req.user

  if (!req.body || !actor) return res.status(400).json({ message: errorEnums.FIELDS })
  try {
    const user = await userService.updateUser(req.body, actor?.id);

    res.status(200).json({ message: 'user updated', data: user });
  } catch (error: any) {
    const err = customErrorChecker(error);
    if (err) return res.status(400).json({ message: error.message });
    res.status(500).json({ message: errorEnums.SERVER });
    logger.genError(error.message);
  }
};

const searchUser = async (req: IRequest, res: Response) => {
  try {
    const user = await userService.searchUser(req.query);
    res.status(200).json({ message: 'users', filters: req.query, data: user });
  } catch (error: any) {
    const err = customErrorChecker(error);
    if (err) return res.status(400).json({ message: error.message });
    res.status(500).json({ message: errorEnums.SERVER });
    logger.genError(error.message);
  }
};


const updatePassword = async (req: IRequest, res: Response) => {
  const actor = req.user
  const { password } = req.body
  if (!password || !actor) return res.status(400).json({ message: errorEnums.FIELDS })
  try {
    const user = await userService.createPassword(actor.id, password);

    res.status(200).json({ message: 'password updated', data: user });
  } catch (error: any) {
    const err = customErrorChecker(error);
    if (err) return res.status(400).json({ message: error.message });
    res.status(500).json({ message: errorEnums.SERVER });
    logger.genError(error.message);
  }
};

const lockAccount = async (req: IRequest, res: Response) => {
  const actor = req.user
  const { userId } = req.body
  if (!userId || !actor) return res.status(400).json({ message: errorEnums.FIELDS })
  try {
    const user = await userService.lockAccount(userId, actor.id);

    res.status(200).json({ message: 'account locked', data: user });
  } catch (error: any) {
    const err = customErrorChecker(error);
    if (err) return res.status(400).json({ message: error.message });
    res.status(500).json({ message: errorEnums.SERVER });
    logger.genError(error.message);
  }
};

const getUser = async (req: IRequest, res: Response) => {
  const userId = req.query.id
  if (!userId) return res.status(400).json({ message: errorEnums.FIELDS })
  try {
    const user = await userService.getUser(userId as string);

    res.status(200).json({ message: 'user found', data: user });
  } catch (error: any) {
    const err = customErrorChecker(error);
    if (err) return res.status(400).json({ message: error.message });
    res.status(500).json({ message: errorEnums.SERVER });
    logger.genError(error.message);
  }
};

const filterUserSearch = async (req: IRequest, res: Response) => {
  const user = req.query
  const actor = req.user
  if (!user) return res.status(400).json({ message: errorEnums.FIELDS })
  try {
    const user = await userService.filterUserSearch(req.query as { [key: string]: any } as userUpdate);
    res.status(200).json({ message: 'user filter', data: { ...req.query, data: user } });
  } catch (error: any) {
    const err = customErrorChecker(error);
    if (err) return res.status(400).json({ message: error.message });
    res.status(500).json({ message: errorEnums.SERVER });
    logger.genError(error.message);
  }
};

const getPermissions = async (req: Request, res: Response) => {
  return res.status(200).json({
    message: 'permissions',
    data: Object.entries(acl_weights).map(([key, value]) => ({ key, value }))
  })

}

const getApprovers = async (req: Request, res: Response) => {
  try {
    let users = await userService.getApprovers()
    res.status(200).json({
      message: 'approvers',
      data: users
    })
  } catch (err: any) {
    const error = customErrorChecker(err);
    if (error) return res.status(400).json({ message: err.message })
    res.status(500).json({ error: errorEnums['SERVER'] })
    logger.genError(err.message)
  }
}

const getPendingLeaves = async (req: Request, res: Response) => {
  try {
    const etlUrl = "http://be.uat.opencapital.com:3143/etl_service/zoho/leaves"
    let service_res = await baseHooks.baseGetHook({
      endpoint: etlUrl,
      data: {},
      hd:{
      'x-origin-key': 'saas_zoho',
      'x-api-secret':'key3leph@nt',
      "x-api-key":'78a89b3546274e297c21f5dfbeea4fdf6e7cccde9b9287772613ec800fb10d5769243925addf3e8',
    },
    })
    res.status(200).json(service_res)
  } catch (err: any) {
    const error = customErrorChecker(err);
    if (error) return res.status(400).json({ message: err.message })
    res.status(500).json({ error: errorEnums['SERVER'] })
    logger.genError(err.message)
  }
}

const getUserLeaveBalances = async (req: Request, res: Response) => {
  try {
    const etlUrl = "http://be.uat.opencapital.com:3143/etl_service/zoho/leave_balances"
    let service_res = await baseHooks.baseGetHook({
      endpoint: etlUrl,
      data: {},
      hd:{
      'x-origin-key': 'saas_zoho',
      'x-api-secret':'key3leph@nt',
      "x-api-key":'78a89b3546274e297c21f5dfbeea4fdf6e7cccde9b9287772613ec800fb10d5769243925addf3e8',
    },
    })
    res.status(200).json(service_res)
  } catch (err: any) {
    const error = customErrorChecker(err);
    if (error) return res.status(400).json({ message: err.message })
    res.status(500).json({ error: errorEnums['SERVER'] })
    logger.genError(err.message)
  }
}


export { shadowUserRequest, getRoles, sendOtp,getPendingLeaves, getPermissions,getApprovers,getUserLeaveBalances, filterUserSearch, searchUser, getUser, lockAccount, updatePassword, signInUser, createRoles, createUser, deleteUser, verifyOtp, updateUser, };
