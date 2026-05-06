import { injectable, inject } from "tsyringe";
import { IstartUp, IuserInterface } from "../interface";
import { cuser, gUser, genRes } from "../types";
import { $Enums, PrismaClient, TokenBlackList, User } from "@prisma/client";
import Logger from "../../startup/logger";

const logger = new Logger("startup repository");
@injectable()
class StartUpRepository implements IstartUp {
  constructor(@inject("prisma") private readonly prisma: PrismaClient) {}
  async addBlackList(email: string, token: string) {
    try {
      await this.prisma.tokenBlackList.create({
        data: {
          owner:email,
          key:token,
        },
      });
    } catch (err) {
      logger.genError("failed to update blacklist", token, "ERROR", "DATABASE");
    }
  }
  async getBlackList(): Promise<TokenBlackList[] | null> {
    try {
      return await this.prisma.tokenBlackList.findMany();
    } catch (err) {
      logger.genError(
        "failed getting blacklist",
        "no-token",
        "ERROR",
        "DATABASE"
      );
      return null;
    }
  }
}

export default StartUpRepository;
