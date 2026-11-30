import { ExternalLink } from "#components/external-link";
import { SectionHeading } from "#components/section-heading";
import { SplitSection } from "#components/split-section";
import { DISCORD_URL, docs } from "#constants";
import { PlusIcon } from "lucide-react";

/** Objections the docs already answer, in the order people raise them. */
const questions: { question: string; answer: React.ReactNode }[] = [
  {
    question: "Is it safe to handle tokens in the browser?",
    answer: (
      <>
        Browser-side OpenID Connect used to be weaker because tokens live in the browser. oidc-spa
        keeps them in memory only, always uses PKCE, and adds opt-in defenses that run before any
        other script: runtime freeze, DPoP and token substitution. Like with session cookies, a
        strict Content Security Policy is still recommended against XSS.{" "}
        <ExternalLink href={docs("/security-features/overview")}>
          Read the security overview
        </ExternalLink>
        .
      </>
    ),
  },
  {
    question: "Why is there no client secret?",
    answer: (
      <>
        A secret shipped to the browser isn&rsquo;t secret. Your app is a public client, and PKCE
        proves that the app finishing the sign-in is the one that started it.{" "}
        <ExternalLink href={docs("/resources/why-no-client-secret")}>Learn why</ExternalLink>.
      </>
    ),
  },
  {
    question: "Do I need a backend for authentication?",
    answer:
      "No. Your frontend talks to your provider directly, and the provider's own session keeps users signed in. Your API stays stateless: it only validates the access token it receives, with no session store.",
  },
  {
    question: "Does it work with Next.js, Nuxt or other SSR frameworks?",
    answer:
      "It works, but authentication happens in the browser, so authenticated pages render on the client. oidc-spa fits apps that are client-first: Vite SPAs, TanStack Start, Angular, or Nuxt and React Router with SSR turned off. If most of your app renders on the server, a server-side library is a better fit.",
  },
  {
    question: "Which providers are supported?",
    answer: (
      <>
        Keycloak, Auth0, Microsoft Entra ID, Google, and any provider that supports public clients
        with PKCE. Some providers, like Clerk, WorkOS and Dex, don&rsquo;t fully support public
        clients yet.{" "}
        <ExternalLink href={docs("/providers-configuration/provider-configuration")}>
          See the provider guides
        </ExternalLink>
        .
      </>
    ),
  },
  {
    question: "How big is it?",
    answer: (
      <>
        About 33 KB minified and gzipped, plus about 4 KB for the React or Angular adapter. It
        isn&rsquo;t the smallest OIDC client, because it does more than sign users in.{" "}
        <ExternalLink href={docs("/resources/bundle-size")}>See the comparison</ExternalLink>.
      </>
    ),
  },
  {
    question: "Is version 11 stable?",
    answer:
      "Version 11 is a release candidate, published under the next tag on npm. The latest stable release is version 10.",
  },
  {
    question: "How much does it cost?",
    answer:
      "Nothing. oidc-spa is open source under the MIT license, free for commercial projects, with no paid tier.",
  },
];

export function Faq() {
  return (
    <SplitSection
      textSide="start"
      text={
        <>
          <SectionHeading align="start" title="Questions, answered.">
            <p>
              The short version of what the docs cover in depth. Something missing? Ask us on
              Discord, we&rsquo;re happy to help.
            </p>
          </SectionHeading>
          <ExternalLink href={DISCORD_URL} className="self-start">
            Join the Discord
          </ExternalLink>
        </>
      }
      visual={
        <div className="flex flex-col divide-y border-y">
          {questions.map(({ question, answer }) => (
            <details key={question} className="group">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 rounded-control py-4 text-card-title font-medium text-strong outline-none focus-visible:ring-3 focus-visible:ring-ring/50 [&::-webkit-details-marker]:hidden">
                {question}
                <PlusIcon
                  aria-hidden="true"
                  className="size-3.5 shrink-0 text-subtle transition-transform duration-150 ease-out group-open:rotate-45"
                />
              </summary>
              <p className="pb-5 text-sm text-pretty text-default">{answer}</p>
            </details>
          ))}
        </div>
      }
    />
  );
}
