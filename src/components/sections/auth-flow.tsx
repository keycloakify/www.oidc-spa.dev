import { SectionHeading } from "#components/section-heading";
import { SplitSection } from "#components/split-section";
import { ArchitectureDiagram } from "#components/architecture-diagram";

/** The animated sign-in flow, in its own block right under the hero. */
export function AuthFlow() {
  return (
    <SplitSection
      textSide="end"
      visualWidth="wide"
      breakpoint="xl"
      text={
        <SectionHeading align="start" title="From sign-in to API call.">
          <p>
            Follow a full sign-in, step by step: the redirect to your IAM platform, the code
            exchange in the browser, then an authenticated request to your API.
          </p>
        </SectionHeading>
      }
      visual={<ArchitectureDiagram className="w-full" />}
    />
  );
}
