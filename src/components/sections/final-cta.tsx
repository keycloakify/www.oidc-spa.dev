import { DiscordIcon } from "#components/brand-icons";
import { Reveal } from "#components/reveal";
import { Button } from "#components/ui/button";
import { DISCORD_URL } from "#constants";
import { GETTING_STARTED_ID, sectionClassName } from "#lib/section";

/** Last call to action before the footer: the same one as the hero. */
export function FinalCta() {
  return (
    <section className={sectionClassName}>
      <Reveal className="mx-auto flex max-w-3xl flex-col items-center gap-6 text-center">
        <h2 className="text-display font-medium text-balance text-strong sm:text-display-md">
          Ship auth today.
        </h2>
        <p className="max-w-2xl text-lead text-pretty text-default sm:text-lead-lg">
          Free and MIT licensed. Start from a working example, and if something gets in the way,
          we&rsquo;ll help you debug it on Discord.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3">
          <Button size="lg" nativeButton={false} render={<a href={`#${GETTING_STARTED_ID}`} />}>
            Get started
          </Button>
          <Button
            variant="outline"
            size="lg"
            nativeButton={false}
            render={<a href={DISCORD_URL} target="_blank" rel="noopener noreferrer" />}
          >
            <DiscordIcon data-icon="inline-start" />
            Ask on Discord
          </Button>
        </div>
      </Reveal>
    </section>
  );
}
