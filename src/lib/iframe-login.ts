import type { handleIframeMessage } from "../oidc";

type FrameMessageData = Parameters<typeof handleIframeMessage>[0]["frameMessageData"];

function isIframeLoginMessage(data: unknown): data is FrameMessageData {
  if (typeof data !== "object" || data === null) return false;
  return (
    "redirect_uri" in data &&
    typeof data.redirect_uri === "string" &&
    data.redirect_uri.length > 0 &&
    "state" in data &&
    typeof data.state === "string" &&
    data.state.length > 0 &&
    "idp_hint" in data &&
    typeof data.idp_hint === "string" &&
    data.idp_hint.length > 0
  );
}

export function getIframeLoginMessage(
  event: Pick<MessageEvent<unknown>, "source" | "origin" | "data">,
  params: { iframeWindow: Window | null | undefined; loginOrigin: string; deploymentUrl: string },
): FrameMessageData | undefined {
  if (
    !params.iframeWindow ||
    event.source !== params.iframeWindow ||
    event.origin !== params.loginOrigin ||
    !isIframeLoginMessage(event.data) ||
    !isExampleUrl(event.data.redirect_uri, params.deploymentUrl)
  ) {
    return undefined;
  }
  return event.data;
}

/** A callback must return to the selected deployment, including its original path and query. */
export function isExampleUrl(value: string, deploymentUrl: string) {
  try {
    const url = new URL(value);
    return (
      url.origin === new URL(deploymentUrl).origin && url.username === "" && url.password === ""
    );
  } catch {
    return false;
  }
}
