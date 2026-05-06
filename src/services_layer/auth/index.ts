import { container } from "tsyringe";
import authLayer from "./auth";
import { redisHandler } from "../../redis";
import OtpHandler from "./otp";

const otpContainer = container.register("redisHandler", {
  useValue: redisHandler,
});
const otpHandler = otpContainer.resolve(OtpHandler);
export { authLayer, otpHandler,  };
