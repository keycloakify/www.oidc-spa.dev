import { getExampleDeploymentUrl, type Example } from "#lib/examples";
import { getIframeLoginMessage, isExampleUrl } from "#lib/iframe-login";
import { useEffect, useRef, useState } from "react";
import { getIframeSrc, handleIframeMessage, iframeMessageOrigin } from "../../oidc";

export function ExampleFrame({ example }: { example: Example }) {
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const initialSrc = useRef<Promise<string> | null>(null);
  const [src, setSrc] = useState<string>();
  const [error, setError] = useState<string>();
  const deploymentUrl = getExampleDeploymentUrl(example.id);

  useEffect(() => {
    let active = true;
    let handlingMessage = false;

    function onMessage(event: MessageEvent<unknown>) {
      if (handlingMessage) return;
      const frameMessageData = getIframeLoginMessage(event, {
        iframeWindow: iframeRef.current?.contentWindow,
        loginOrigin: iframeMessageOrigin,
        deploymentUrl,
      });
      if (frameMessageData === undefined) return;

      handlingMessage = true;
      setError(undefined);
      void handleIframeMessage({ frameMessageData }).catch(() => {
        handlingMessage = false;
        if (active) setError("Unable to start sign-in. Please try again.");
      });
    }

    window.addEventListener("message", onMessage);

    // Reuse the promise when Strict Mode replays this effect: getIframeSrc consumes sessionStorage.
    initialSrc.current ??= (async () => {
      const restoredSrc = await getIframeSrc();
      if (restoredSrc !== undefined && isExampleUrl(restoredSrc, deploymentUrl)) {
        return restoredSrc;
      }
      return deploymentUrl;
    })();

    void initialSrc.current.then(
      (iframeSrc) => {
        if (active) setSrc(iframeSrc);
      },
      () => {
        if (active) setError("Unable to restore sign-in. Reload the page to try again.");
      },
    );

    return () => {
      active = false;
      window.removeEventListener("message", onMessage);
    };
  }, [deploymentUrl]);

  return (
    <>
      {error && (
        <p role="alert" className="px-4 py-3 text-sm text-destructive sm:px-5">
          {error}
        </p>
      )}
      {src === undefined ? (
        <output className="flex min-h-0 flex-1 items-center justify-center bg-black">
          <span className="text-sm text-muted-foreground">Preparing the example…</span>
        </output>
      ) : (
        <iframe
          ref={iframeRef}
          src={src}
          allow={`publickey-credentials-get ${iframeMessageOrigin}; publickey-credentials-create ${iframeMessageOrigin}`}
          title={`${example.displayName} live example`}
          className="block min-h-0 w-full flex-1 border-0 bg-black"
        />
      )}
    </>
  );
}
