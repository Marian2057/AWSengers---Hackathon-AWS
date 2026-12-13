#!/usr/bin/env bash
# Crea el login del panel y un usuario de prueba. Uso:
#   bash scripts/deploy-cognito.sh email@ejemplo.com 'ClaveDePrueba123'
set -euo pipefail
REGION="us-east-2"; STACK="jia-auth"
EMAIL="${1:?Falta el email del usuario}"; CLAVE="${2:?Falta la clave (minimo 8, con minuscula y numero)}"

aws cloudformation deploy --region "$REGION" --stack-name "$STACK" \
  --template-file infra/cognito-panel.yaml --no-fail-on-empty-changeset

out() { aws cloudformation describe-stacks --region "$REGION" --stack-name "$STACK" \
  --query "Stacks[0].Outputs[?OutputKey=='$1'].OutputValue" --output text; }
POOL=$(out UserPoolId); CLIENT=$(out UserPoolClientId); ISSUER=$(out Issuer)

if ! aws cognito-idp admin-get-user --region "$REGION" --user-pool-id "$POOL" --username "$EMAIL" >/dev/null 2>&1; then
  aws cognito-idp admin-create-user --region "$REGION" --user-pool-id "$POOL" --username "$EMAIL" \
    --user-attributes Name=email,Value="$EMAIL" Name=email_verified,Value=true \
    --message-action SUPPRESS >/dev/null
fi
# Clave permanente: asi no pide cambiarla en el primer ingreso
aws cognito-idp admin-set-user-password --region "$REGION" --user-pool-id "$POOL" \
  --username "$EMAIL" --password "$CLAVE" --permanent

echo
echo "Listo. Agrega esto a frontend/.env.local:"
echo "VITE_COGNITO_REGION=$REGION"
echo "VITE_COGNITO_CLIENT_ID=$CLIENT"
echo
echo "Pasale al Integrante 1 (autorizador JWT de la API):"
echo "  issuer:   $ISSUER"
echo "  audience: $CLIENT"
