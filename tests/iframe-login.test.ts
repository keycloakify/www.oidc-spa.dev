import assert from "node:assert/strict";
import test from "node:test";
import { getIframeLoginMessage, isExampleUrl } from "../src/lib/iframe-login.ts";

const iframeWindow = {} as Window;
const loginOrigin = "https://phasetwo.oidc-spa.dev";
const deploymentUrl = "https://angular.oidc-spa.dev/";
const params = { iframeWindow, loginOrigin, deploymentUrl };
const data = {
  redirect_uri: "https://angular.oidc-spa.dev/account?return_to=%2Ftodos#profile",
  state: "original-oidc-state",
  idp_hint: "github",
};
const event = { source: iframeWindow, origin: loginOrigin, data };

test("accepts a login request from Keycloak in the active iframe, preserving its deep link", () => {
  assert.equal(getIframeLoginMessage(event, params), data);
});

test("ignores messages from other windows, other origins, or an unmounted iframe", () => {
  assert.equal(getIframeLoginMessage({ ...event, source: {} as Window }, params), undefined);
  assert.equal(getIframeLoginMessage({ ...event, source: null }, params), undefined);
  assert.equal(
    getIframeLoginMessage({ ...event, origin: deploymentUrl.slice(0, -1) }, params),
    undefined,
  );
  assert.equal(
    getIframeLoginMessage({ ...event, origin: "https://attacker.example" }, params),
    undefined,
  );
  assert.equal(getIframeLoginMessage(event, { ...params, iframeWindow: null }), undefined);
});

test("rejects malformed or unrelated messages without starting authentication", () => {
  for (const invalid of [
    null,
    "hello",
    [],
    {},
    { ...data, state: "" },
    { ...data, state: 42 },
    { ...data, idp_hint: null },
    { ...data, redirect_uri: undefined },
  ]) {
    assert.equal(getIframeLoginMessage({ ...event, data: invalid }, params), undefined);
  }
});

test("rejects callback URLs outside the selected deployment", () => {
  for (const redirect_uri of [
    "https://attacker.example/",
    "https://angular.oidc-spa.dev.attacker.example/",
    "https://tanstack-start.oidc-spa.dev/",
    "http://angular.oidc-spa.dev/",
    "https://angular.oidc-spa.dev:444/",
    "https://user:password@angular.oidc-spa.dev/",
    "javascript:alert(1)",
    "//angular.oidc-spa.dev/",
    "/account",
  ]) {
    assert.equal(
      getIframeLoginMessage({ ...event, data: { ...data, redirect_uri } }, params),
      undefined,
    );
    assert.equal(isExampleUrl(redirect_uri, deploymentUrl), false);
  }
});
