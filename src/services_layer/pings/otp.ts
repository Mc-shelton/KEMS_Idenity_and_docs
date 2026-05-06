import { SendMailOptions } from "nodemailer"
import { otpHtml } from "./templates"
import { otpData } from "../../types/service.types"
import { transporter } from "./mails"
import Logger from "../../startup/logger"
import { EmailError } from "../../handlers/errors"
import appConfig from "../../config.ts"

const logger = new Logger('send mail otp')
const mailOtp = async (data: otpData, email: string) => {
    const mailOptions: SendMailOptions = {
        from: 'OCA Tech <' + appConfig.mailer.MAIL_USER + '>',
        to: email,
        subject: 'eHub Notifications - Your OTP',
        html: otpHtml(data),
    }

    transporter.sendMail(mailOptions, (err, info) => {
        if (err) {
            logger.genError('error sending mail', err.message)
            throw new EmailError()
        }
    })
}
const messageOtp = () => {
    //message otp to phone
}

export {
    mailOtp,
    messageOtp
}