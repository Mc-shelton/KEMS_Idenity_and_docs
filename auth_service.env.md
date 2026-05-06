NODE_ENV='development'
DATABASE_URL="postgresql://<db_user>:<db_password>@localhost:5432/identity_service?schema=public"


PORT=3182
API_KEY="<api_key>"
FILE_PATH='assets/files'
HOST='api/v1'
BASE_URL='http://192.168.0.92:3122'
GATE_WAY_ENDPOINT='http://172.18.80.1:3121'
API_VERSION='v1'
SECRET='<jwt_secret>'

CRYPTO_SECRET='ONE'
SALT='SALT'
hashALGORITHM='sha-256'
encALGORITHM='aes'
IV='adsfghcvsfwrqtys'

MAIL_PORT=587
MAIL_HOST="smtp.google.com"
MAIL_USER="no-reply@example.com"
MAIL_PASS="<mail_app_password>"


TEMPLATE_SRC='src/services_layer/pings/templates/'
CLIENT_ID='<google_oauth_client_id>'
CLIENT_SECRET='<google_oauth_client_secret>'
SSO_REDIRECT='https://be.opencapital.com:3182/identity_service/auth'


TEN_K_API="https://api.rm.smartsheet.com/api/v1/"        
TEN_K_AUTH='<tenk_auth_token>'
TEN_K_COOKIE='<tenk_cookie>'
TKF_PGSZ=2500     

RABBITMQ_URI='amqp://kems:kems@rabbitmq:5672'
RABBITMQ_PREFETCH=5
RABBITMQ_RPC_TIMEOUT_MS=15000
