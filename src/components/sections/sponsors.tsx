import { SectionHeading } from "#components/section-heading";
import { Reveal } from "#components/reveal";
import { sectionClassName } from "#lib/section";
import phaseTwoSvgUrl from "#assets/img/phasetwo.svg";
import { Button } from "#components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardTitle } from "#components/ui/card";

export function Sponsors() {
  return (
    <section className={sectionClassName}>
      <Reveal className="flex flex-col items-center gap-10">
        <SectionHeading title="Backed by our sponsor" />
        <Card className="w-full max-w-md">
          <CardContent className="flex flex-col items-center gap-6 text-center">
            <img
              src={phaseTwoSvgUrl}
              alt="Phase Two"
              width={130}
              height={33}
              className="my-6 h-auto w-full max-w-70 brightness-0 dark:invert"
            />
            <div className="flex flex-col gap-2">
              <CardTitle>Keycloak as a Service</CardTitle>
              <CardDescription className="text-pretty">
                Keycloak community contributors building popular extensions, managed hosting, and
                enterprise support. Get the flexibility of Keycloak with the expertise to run it for
                businesses of all sizes.
              </CardDescription>
            </div>
          </CardContent>
          <CardFooter className="justify-center">
            <Button
              nativeButton={false}
              render={
                <a
                  href="https://phasetwo.io/?utm_source=oidc-spa"
                  target="_blank"
                  rel="noopener noreferrer"
                />
              }
            >
              Learn more about Phase Two
            </Button>
          </CardFooter>
        </Card>
      </Reveal>
    </section>
  );
}
