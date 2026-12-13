// Login del panel con Amazon Cognito, sin librerias extra (llama directo a la API de Cognito).
// Si VITE_COGNITO_CLIENT_ID esta vacio, el panel queda abierto (modo desarrollo), igual que api.js con los mocks.
const REGION = import.meta.env.VITE_COGNITO_REGION || "us-east-2";
const CLIENT_ID = import.meta.env.VITE_COGNITO_CLIENT_ID || "";
const CLAVE_STORAGE = "jia-sesion";

export const loginActivo = Boolean(CLIENT_ID);

async function cognito(accion, cuerpo) {
  const r = await fetch(`https://cognito-idp.${REGION}.amazonaws.com/`, {
    method: "POST",
    headers: {
      "Content-Type": "application/x-amz-json-1.1",
      "X-Amz-Target": `AWSCognitoIdentityProviderService.${accion}`,
    },
    body: JSON.stringify(cuerpo),
  });
  const datos = await r.json();
  if (!r.ok) {
    const tipo = (datos.__type || "").split("#").pop();
    if (tipo === "NotAuthorizedException" || tipo === "UserNotFoundException")
      throw new Error("Email o clave incorrectos.");
    throw new Error(datos.message || "No se pudo iniciar sesion.");
  }
  return datos;
}

function guardar(res, refreshAnterior) {
  const sesion = {
    idToken: res.IdToken,
    refreshToken: res.RefreshToken || refreshAnterior,
    vence: Date.now() + (res.ExpiresIn - 60) * 1000,
  };
  sessionStorage.setItem(CLAVE_STORAGE, JSON.stringify(sesion));
  return sesion;
}

export async function iniciarSesion(email, clave) {
  const datos = await cognito("InitiateAuth", {
    AuthFlow: "USER_PASSWORD_AUTH",
    ClientId: CLIENT_ID,
    AuthParameters: { USERNAME: email.trim(), PASSWORD: clave },
  });
  if (!datos.AuthenticationResult)
    throw new Error("El usuario necesita cambiar la clave. Pedile al Integrante 3 que la resetee.");
  return guardar(datos.AuthenticationResult);
}

export function cerrarSesion() {
  sessionStorage.removeItem(CLAVE_STORAGE);
}

// Devuelve el token para mandar en "Authorization", renovandolo si vencio. null si no hay sesion.
export async function obtenerToken() {
  if (!loginActivo) return null;
  const sesion = JSON.parse(sessionStorage.getItem(CLAVE_STORAGE) || "null");
  if (!sesion) return null;
  if (Date.now() < sesion.vence) return sesion.idToken;
  try {
    const datos = await cognito("InitiateAuth", {
      AuthFlow: "REFRESH_TOKEN_AUTH",
      ClientId: CLIENT_ID,
      AuthParameters: { REFRESH_TOKEN: sesion.refreshToken },
    });
    return guardar(datos.AuthenticationResult, sesion.refreshToken).idToken;
  } catch {
    cerrarSesion();
    return null;
  }
}

export function haySesion() {
  return !loginActivo || Boolean(sessionStorage.getItem(CLAVE_STORAGE));
}
