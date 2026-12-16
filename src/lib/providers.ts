/** IAM platforms confirmed to work with oidc-spa. */
export const PROVIDERS = ["Keycloak", "Auth0", "Microsoft Entra ID"] as const;

export type Provider = (typeof PROVIDERS)[number];
