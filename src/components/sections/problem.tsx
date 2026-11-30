import { SectionHeading } from "#components/section-heading";
import { SplitSection } from "#components/split-section";
import { revealVariants, revealViewport, staggerVariants } from "#lib/motion";
import { cardClassName } from "#lib/styles";
import { cn } from "#lib/utils";
import {
  CookieIcon,
  DatabaseIcon,
  type LucideIcon,
  RotateCcwIcon,
  TimerOffIcon,
} from "lucide-react";
import * as m from "motion/react-m";

/** What teams run into once the login button works, and what it costs them. */
const pains: { Icon: LucideIcon; title: string; consequence: string }[] = [
  {
    Icon: RotateCcwIcon,
    title: "Sessions lost on reload",
    consequence:
      "Users sign in again after every refresh, unless tokens go to localStorage, where any injected script can read them.",
  },
  {
    Icon: TimerOffIcon,
    title: "Logged out mid-task",
    consequence:
      "An expired session turns Submit into a redirect to the login page, and whatever the user typed is gone.",
  },
  {
    Icon: CookieIcon,
    title: "Silent sign-in blocked",
    consequence:
      "Browsers block third-party cookies, so restoring the session in an iframe fails when your provider is on another domain.",
  },
  {
    Icon: DatabaseIcon,
    title: "A backend just for auth",
    consequence:
      "The server-side route means a session store like Redis, plus login routes and middleware tied to your framework.",
  },
];

export function Problem() {
  return (
    <SplitSection
      textSide="start"
      text={
        <SectionHeading align="start" title="Sign-in is the easy part.">
          <p>
            Most OpenID Connect libraries stop once the user is redirected back. Token renewal,
            session restoration, idle logout, cross-tab sync and provider quirks are left to you.
          </p>
          <p>oidc-spa handles all of it, in the browser.</p>
        </SectionHeading>
      }
      visual={
        <m.ul
          variants={staggerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={revealViewport}
          className="grid gap-2.5 sm:grid-cols-2"
        >
          {pains.map(({ Icon, title, consequence }) => (
            <m.li
              key={title}
              variants={revealVariants}
              className={cn("flex flex-col gap-3 p-5", cardClassName)}
            >
              <Icon aria-hidden="true" className="size-5 text-brand" />
              <span className="mt-2 flex flex-col gap-1 text-pretty">
                <span className="text-card-title font-medium text-strong">{title}</span>
                <span className="text-sm text-default">{consequence}</span>
              </span>
            </m.li>
          ))}
        </m.ul>
      }
    />
  );
}
