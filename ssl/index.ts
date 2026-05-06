import appConfig from "../src/config.ts"

const ssl_path = {
    key: appConfig.ssl.KEY_PATH ,
    cert: appConfig.ssl.CERT_PATH
}

export default ssl_path