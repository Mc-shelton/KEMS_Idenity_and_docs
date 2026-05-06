import fs from 'fs'
import {  joinerDataType, otpData } from '../../../types/service.types'
import appConfig from '../../../config.ts'
import Handlebars from 'handlebars'

const tempPath = appConfig.mailer.TEMPLATE_SRC
const joinerPath = `${tempPath}joiner_.hbs`
const otpPath = tempPath + 'otp.hbs'

const joinerTemplateSource = fs.readFileSync(joinerPath,'utf8')
const otpTemplateSource = fs.readFileSync(otpPath,'utf8')

const joinerTemplate = Handlebars.compile(joinerTemplateSource)
const otpTemplate = Handlebars.compile(otpTemplateSource)


const joinerHtml = (joinData:joinerDataType)=>{
    return joinerTemplate({...joinData})
}

const otpHtml = (otpData:otpData)=>{
    return otpTemplate({...otpData})
}

export {
    joinerHtml,
    otpHtml
}