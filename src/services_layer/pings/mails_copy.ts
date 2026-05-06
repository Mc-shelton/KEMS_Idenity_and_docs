import nodemailer, { SendMailOptions } from 'nodemailer'
import { joinerHtml } from './templates'

import Logger from '../../startup/logger'
import { joinerDataType } from '../../types/service.types'
import appConfig from '../../config.ts'
const logger = new Logger('mail service layer')
const transporter = nodemailer.createTransport({
    service: 'Gmail',
    host: 'smtp.google.com',
    port: 587,
    secure: false,
    auth: {
        user: appConfig.mailer.MAIL_USER,
        pass: appConfig.mailer.MAIL_PASS
    }
})

const mail = async ({ subject, data }: { subject: string, data: joinerDataType }) => {

    const mailOptions: SendMailOptions = {
        from: 'OCA Tech <' + appConfig.mailer.MAIL_USER + '>',
        to: data.email,
        subject: 'Welcome To OCA eHub',
        html: joinerHtml(data),
    }

    transporter.sendMail(mailOptions, (err, info) => {
        if (err) return logger.genError('error sending mail', err.message)
    })

}

export default mail
export {
    transporter
}