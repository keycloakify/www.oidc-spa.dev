import { Eyebrow } from "#components/eyebrow";
import { TechLogo } from "#components/tech-logos";
import { Button } from "#components/ui/button";
import { Card, CardDescription, CardFooter, CardHeader, CardTitle } from "#components/ui/card";
import { EXAMPLES_URL } from "#constants";
import { seo } from "#lib/seo";
import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/examples")({
  head: () => ({
    meta: seo({
      title: "Examples | oidc-spa",
      description:
        "Explore oidc-spa examples for React, Vue, Angular, Next.js, TanStack Start, and more.",
      path: "/examples",
    }),
  }),
  component: Examples,
});

const examples = [
  {
    title: "React + TanStack Router",
    logo: "Vite + React",
    folder: "tanstack-router",
    description: "A Vite + React app with TanStack Router.",
  },
  {
    title: "React + React Router",
    logo: "React Router Framework",
    folder: "react-router-data",
    description: "A Vite + React app using React Router in Data Mode.",
  },
  {
    title: "Vue",
    logo: "Vite + Vue",
    folder: "vue",
    description: "Get started with oidc-spa in a Vite + Vue app.",
  },
  {
    title: "Angular",
    logo: "Angular",
    folder: "angular",
    description: "Get started with oidc-spa in an Angular app.",
  },
  {
    title: "TanStack Start",
    logo: "TanStack Start",
    folder: "tanstack-start",
    description: "A full-stack React app with TanStack Start.",
    demo: "https://tanstack-start.oidc-spa.dev/",
  },
  {
    title: "Next.js",
    logo: "Next.js",
    folder: "next",
    description: "Get started with oidc-spa in a Next.js app.",
    demo: "https://next.oidc-spa.dev/",
  },
  {
    title: "Nuxt",
    logo: "Nuxt",
    folder: "nuxt",
    description: "A Nuxt app configured for client-side rendering.",
  },
  {
    title: "React Router Framework",
    logo: "React Router Framework",
    folder: "react-router-framework",
    description: "Use oidc-spa with React Router in Framework Mode.",
  },
  {
    title: "Framework agnostic",
    logo: "Vite + Other UI Framework",
    folder: "framework-agnostic",
    description: "Use oidc-spa directly, with no UI framework required.",
  },
];

function Examples() {
  return (
    <section className="wrapper px-5 py-14 sm:px-10 sm:py-24 md:tick-left md:tick-right">
      <div className="mx-auto flex max-w-3xl flex-col items-center gap-4 text-center">
        <Eyebrow>Build with oidc-spa</Eyebrow>
        <h1 className="text-4xl font-medium tracking-tight sm:text-6xl">Examples</h1>
        <p className="max-w-2xl text-pretty text-muted-foreground sm:text-lg">
          Find a starting point for your stack. Explore the source code, run an example locally, or
          try a live demo.
        </p>
      </div>

      <div className="mx-auto mt-12 grid max-w-6xl gap-5 sm:mt-16 sm:grid-cols-2 lg:grid-cols-3">
        {examples.map(({ title, logo, folder, description, demo }) => (
          <Card key={folder}>
            <CardHeader>
              <CardTitle>
                <h2 className="flex items-center gap-2">
                  <TechLogo name={logo} />
                  {title}
                </h2>
              </CardTitle>
              <CardDescription>{description}</CardDescription>
            </CardHeader>
            <CardFooter className="mt-auto flex-wrap gap-2">
              <Button
                variant="outline"
                nativeButton={false}
                render={
                  <a href={`${EXAMPLES_URL}/${folder}`} target="_blank" rel="noopener noreferrer" />
                }
              >
                Source code<span className="sr-only"> for {title} (opens in a new tab)</span>
              </Button>
              {demo && (
                <Button
                  nativeButton={false}
                  render={<a href={demo} target="_blank" rel="noopener noreferrer" />}
                >
                  Live demo<span className="sr-only"> for {title} (opens in a new tab)</span>
                </Button>
              )}
            </CardFooter>
          </Card>
        ))}
      </div>
    </section>
  );
}
