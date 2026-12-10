import { oidcSpa } from "oidc-spa/client";
import { assert } from "tsafe";
import {
  restoreExampleScrollPosition,
  saveExampleScrollPosition,
} from "#lib/example-scroll-position";

const issuerUri = "https://phasetwo.oidc-spa.dev/realms/demo-realm";
const clientId = "www.oidc-spa.dev";

if (typeof window !== "undefined") {
  const getIsFeatureEnabled = (params: {
    feature: "auto logout" | "proactive token renewal";
    issuerUri: string;
    clientId: string;
  }): boolean => {
    if (params.issuerUri !== issuerUri || params.clientId !== clientId) {
      return true;
    }

    switch (params.feature) {
      case "auto logout":
      case "proactive token renewal":
        return false;
      default:
        return true;
    }
  };

  Object.assign(window, {
    "__oidc-spa_getIsFeatureEnabled": getIsFeatureEnabled,
  });
}

export const iframeMessageOrigin = new URL(issuerUri).origin;

const { getOidc } = oidcSpa
  .withUser(() => null)
  .withRuntimeConfigs({
    mode: "real",
    issuerUri,
    clientId,
    debugLogs: true,
    sessionRestorationMethod: "iframe",
  })
  .createUtils();

const SESSION_STORAGE_KEY = "iframe-src";

export async function handleIframeMessage(params: {
  frameMessageData: {
    redirect_uri: string;
    state: string;
    idp_hint: string;
  };
}): Promise<never> {
  const returnToUrl = window.location.href;
  saveExampleScrollPosition();
  const oidc = await getOidc();

  const { frameMessageData } = params;

  const url = new URL(frameMessageData.redirect_uri);

  url.searchParams.set("state", frameMessageData.state);
  url.searchParams.set("error", "login_required");
  url.searchParams.set("iss", oidc.issuerUri);

  sessionStorage.setItem(SESSION_STORAGE_KEY, url.href);

  const authorizationParams = {
    kc_idp_hint: frameMessageData.idp_hint,
  };

  if (oidc.isUserLoggedIn) {
    await oidc.startAuthorization({
      authorizationParams,
      returnToUrl,
    });
  } else {
    await oidc.login({
      doesCurrentHrefEnforceLogin: false,
      authorizationParams,
      returnToUrl,
    });
  }

  assert(false);
}

export async function getIframeSrc() {
  const url = sessionStorage.getItem(SESSION_STORAGE_KEY);
  if (url !== null) {
    sessionStorage.removeItem(SESSION_STORAGE_KEY);
    // Complete the flow
    await getOidc();
    restoreExampleScrollPosition();
  }
  return url ?? undefined;
}
