import { oidcSpa } from "oidc-spa/client";
import { assert } from "tsafe";

const issuerUri = "https://phasetwo.oidc-spa.dev/realms/demo-realm";

export const iframeMessageOrigin = new URL(issuerUri).origin;


const { getOidc } = oidcSpa
  .withUser(() => null)
  .withRuntimeConfigs({
    mode: "real",
    issuerUri,
    clientId: "www.oidc-spa.dev",
    debugLogs: true,
    idleSessionLifetimeInSeconds: 3600,
    sessionRestorationMethod: "iframe"
  })
  .createUtils();

export async function handleIframeMessage(params: {
  frameMessageData: {
    redirect_uri: string;
    state: string;
    idp_hint: string;
  };
}): Promise<never> {

  alert("handle iframe message");

  const returnToUrl = window.location.href;
  const oidc = await getOidc();

  const { frameMessageData } = params;

  const url = new URL(frameMessageData.redirect_uri);

  url.searchParams.set("state", frameMessageData.state);
  url.searchParams.set("error", "login_required");
  url.searchParams.set("iss", oidc.issuerUri);

  sessionStorage.setItem("iframe-src", url.href);

  const authorizationParams = {
    idp_hint: frameMessageData.idp_hint,
  };

  if (oidc.isUserLoggedIn) {
    alert("start authorization");
    await oidc.startAuthorization({
      authorizationParams,
      returnToUrl,
    });
  } else {
    alert("login");
    await oidc.login({
      doesCurrentHrefEnforceLogin: false,
      authorizationParams,
      returnToUrl,
    });
  }

  assert(false);
}

export async function getIframeSrc() {
  const url = sessionStorage.getItem("iframe-src");
  if (url !== null) {
    sessionStorage.removeItem("iframe-src");
    // Complete the flow
    await getOidc();
  }
  return url ?? undefined;
}
