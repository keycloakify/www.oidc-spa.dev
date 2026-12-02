export const EXAMPLES = [
  {
    slug: "tanstack-start",
    title: "TanStack Start",
    logo: "TanStack Start",
    description: "React with server rendering, server functions, and API routes.",
  },
  {
    slug: "tanstack-start-prerendered",
    title: "TanStack Start · Prerendered",
    logo: "TanStack Start",
    description: "TanStack Start with pages prerendered at build time.",
  },
  {
    slug: "tanstack-router",
    title: "TanStack Router",
    logo: "Vite + React",
    description: "A Vite + React app with TanStack Router.",
  },
  {
    slug: "react-router-data",
    title: "React Router · Data",
    logo: "React Router Framework",
    description: "React Router in Data Mode, with Express and tRPC APIs.",
  },
  {
    slug: "react-router-declarative",
    title: "React Router · Declarative",
    logo: "React Router Framework",
    description: "A Vite + React app with React Router in Declarative Mode.",
  },
  {
    slug: "react-router-framework",
    title: "React Router · Framework",
    logo: "React Router Framework",
    description: "Use oidc-spa with React Router in Framework Mode.",
  },
  {
    slug: "react-router-framework-prerendered",
    title: "React Router · Prerendered",
    logo: "React Router Framework",
    description: "React Router Framework with pages prerendered at build time.",
  },
  {
    slug: "react-router-framework-integrated-api",
    title: "React Router · Integrated API",
    logo: "React Router Framework",
    description: "React Router Framework with an integrated API.",
  },
  {
    slug: "next",
    title: "Next.js",
    logo: "Next.js",
    description: "Get started with oidc-spa in a Next.js app.",
  },
  {
    slug: "angular",
    title: "Angular",
    logo: "Angular",
    description: "Get started with oidc-spa in an Angular app.",
  },
  {
    slug: "vue",
    title: "Vue",
    logo: "Vite + Vue",
    description: "Get started with oidc-spa in a Vite + Vue app.",
  },
  {
    slug: "nuxt",
    title: "Nuxt",
    logo: "Nuxt",
    description: "A Nuxt app configured for client-side rendering.",
  },
  {
    slug: "framework-agnostic",
    title: "Framework agnostic",
    logo: undefined,
    description: "Use oidc-spa directly, with no UI framework required.",
  },
] as const;

export type Example = (typeof EXAMPLES)[number];
export const DEFAULT_EXAMPLE = EXAMPLES[0];

export function getExample(slug: string) {
  return EXAMPLES.find((example) => example.slug === slug);
}

export function getExampleUrl(example: Example) {
  return `https://${example.slug}.oidc-spa.dev/`;
}
