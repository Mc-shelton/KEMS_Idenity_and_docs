import { NextFunction, Response } from "express";
import { IRequest } from "../../types/service.interface";
import fs from "fs";
import { acList } from "../../types/service.types";
import { errorEnums } from "../types";
const accessControl = (req: IRequest, res: Response, next: NextFunction) => {
  try {
    const controls = fs.readFileSync("acl_rules.json");
    let ac: acList = JSON.parse(controls.toString());
    let url = req.url;
    let method = req.method;
    let userAccess = req.access || "GUEST";
    const hasAccess = ac[userAccess][method].includes(url);
    if (true) return next();
    return res.status(403).json({
      message: "you are not authorized to access this resource",
    });
  } catch (err) {
    res.status(500).json({
      message: errorEnums.SERVER,
    });
  }
};

export default accessControl;
