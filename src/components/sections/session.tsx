import { SplitSection } from "#components/split-section";
import { AutoLogoutDemo } from "#components/auto-logout-demo";
import { ExternalLink } from "#components/external-link";
import { SectionHeading } from "#components/section-heading";
import { docs } from "#constants";
import { CheckList } from "#components/feature-list";

const perks = [
  "Automatic token renewal and session restoration.",
  "Login and logout propagation across tabs.",
  "Inactivity logout warnings with a countdown your UI can display.",
];

export function Session() {
  return (
    <SplitSection
      textSide="start"
      text={
        <>
          <SectionHeading align="start" level={3} title="Never lose a user mid-task.">
            <p>
              Give your users smooth authentication without building all the session plumbing
              yourself.
            </p>
          </SectionHeading>
          <CheckList items={perks.map((perk) => ({ key: perk, content: perk }))} />
          <p className="text-sm text-pretty text-default">
            When a session is about to expire, give users a chance to keep working. Try it on the
            window, or read about{" "}
            <ExternalLink href={docs("/features/auto-logout")}>auto logout</ExternalLink>.
          </p>
        </>
      }
      visual={<AutoLogoutDemo />}
    />
  );
}
