import { cardClassName, popoverPopupClassName } from "#lib/styles";
import { cn } from "#lib/utils";
import { SectionHeading } from "#components/section-heading";
import { Reveal } from "#components/reveal";
import { sectionClassName } from "#lib/section";
import { Popover } from "@base-ui/react/popover";
import phaseTwoSvgUrl from "#assets/img/phasetwo.svg";
import gouvSvgUrl from "#assets/img/users/gouv.svg";
import inseeSvgUrl from "#assets/img/users/insee.svg";
import onyxiaSvgUrl from "#assets/img/users/onyxia.svg";
import { ExternalLink } from "#components/external-link";
import { Testimonials } from "#components/testimonials";

type User = {
  name: string;
  logo: React.ReactNode;
  /** The logo already spells the name. */
  hasWordmark: boolean;
  description: React.ReactNode;
  links: { label: string; href: string }[];
};

// Every logo is 24px tall, marks and wordmarks alike.
// Logos are rendered in the text color so the strip reads as one row in both themes.
const monochromeClassName = "w-auto brightness-0 dark:invert";

const users: User[] = [
  {
    name: "gouv.fr",
    logo: (
      <img
        src={gouvSvgUrl}
        alt=""
        width={24}
        height={24}
        loading="lazy"
        className="size-6 rounded-sm"
      />
    ),
    hasWordmark: false,
    description: "Several projects in the French government's digital ecosystem use oidc-spa.",
    links: [
      { label: "Messages, La Suite numérique", href: "https://github.com/suitenumerique/messages" },
      {
        label: "cartes.gouv.fr",
        href: "https://github.com/IGNF/cartes.gouv.fr-guichet-collaboratif",
      },
    ],
  },
  {
    name: "Insee",
    logo: (
      <img
        src={inseeSvgUrl}
        alt=""
        width={100}
        height={24}
        loading="lazy"
        className={`h-6 ${monochromeClassName}`}
      />
    ),
    hasWordmark: true,
    description:
      "The French National Institute of Statistics and Economic Studies runs more than 100 web applications, and over 30% already use oidc-spa. An internal circular asks teams to migrate the remaining keycloak-js applications to oidc-spa, and to use it for new projects.",
    links: [{ label: "insee.fr", href: "https://www.insee.fr/" }],
  },
  {
    name: "Onyxia",
    logo: (
      <img
        src={onyxiaSvgUrl}
        alt=""
        width={36}
        height={24}
        loading="lazy"
        className={`h-6 ${monochromeClassName}`}
      />
    ),
    hasWordmark: false,
    description:
      "An open-source project funded by the European Union for creating data science platforms. oidc-spa was created because Onyxia needed a strong OIDC client that wouldn't lock it to one IAM platform. It is deployed at scale by Statistics Norway, the United Nations, the European Parliament and France's Ministry of Economy and Finance.",
    links: [{ label: "onyxia.sh", href: "https://www.onyxia.sh/" }],
  },
  {
    name: "Phase Two",
    logo: (
      <img
        src={phaseTwoSvgUrl}
        alt=""
        width={95}
        height={24}
        loading="lazy"
        className={`h-6 ${monochromeClassName}`}
      />
    ),
    hasWordmark: true,
    description:
      "A long-term backer of the project and a Keycloak as a Service company. They build their solutions with oidc-spa and made it the default for their customers' applications.",
    links: [{ label: "phasetwo.io", href: "https://phasetwo.io/?utm_source=oidc-spa" }],
  },
];

export function TrustedBy() {
  return (
    <section className={sectionClassName}>
      <Reveal className="flex flex-col items-center gap-10">
        <SectionHeading title="Trusted in production.">
          <p>Government agencies, open-source platforms and developers rely on it every day.</p>
        </SectionHeading>
        <UserTiles className="w-full sm:grid-cols-4" />
        <Testimonials className="w-full" />
      </Reveal>
    </section>
  );
}

/** A logo that tells how the organization uses oidc-spa, on hover or on tap. */
/** The organizations' logos as tinted tiles. */
export function UserTiles(props: { className?: string }) {
  return (
    <ul className={cn("grid grid-cols-2 gap-2.5", props.className)}>
      {users.map((user) => (
        <li
          key={user.name}
          className={cn(
            "overflow-hidden transition-colors duration-150 ease-out hover:border-border-strong has-data-popup-open:border-border-strong",
            cardClassName,
          )}
        >
          <UserItem user={user} />
        </li>
      ))}
    </ul>
  );
}

function UserItem(props: { user: User }) {
  const { name, logo, hasWordmark, description, links } = props.user;

  return (
    <Popover.Root>
      <Popover.Trigger
        openOnHover
        delay={150}
        className="flex size-full cursor-default items-center justify-center gap-2.5 px-4 py-6 text-lg font-medium text-strong opacity-70 transition-opacity duration-150 ease-out outline-none hover:opacity-100 focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:ring-inset data-popup-open:opacity-100"
      >
        {logo}
        {hasWordmark ? <span className="sr-only">{name}</span> : name}
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Positioner side="bottom" sideOffset={8} collisionPadding={16} className="z-50">
          <Popover.Popup className={popoverPopupClassName}>
            <Popover.Title className="font-medium">{name}</Popover.Title>
            <Popover.Description className="text-pretty text-default">
              {description}
            </Popover.Description>
            <ul className="flex flex-wrap gap-x-4 gap-y-1">
              {links.map(({ label, href }) => (
                <li key={href}>
                  <ExternalLink href={href}>{label}</ExternalLink>
                </li>
              ))}
            </ul>
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>
  );
}
