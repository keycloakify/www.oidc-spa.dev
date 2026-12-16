import { DiscordIcon, GithubIcon, NpmIcon } from "#components/brand-icons";
import { DISCORD_URL, GITHUB_REPO_URL, NPM_PACKAGE_URL } from "#constants";

const socials = [
  { label: "GitHub", href: GITHUB_REPO_URL, Icon: GithubIcon },
  { label: "Discord", href: DISCORD_URL, Icon: DiscordIcon },
  { label: "npm", href: NPM_PACKAGE_URL, Icon: NpmIcon },
];

const titleClassName =
  "font-mono text-xs leading-none font-medium tracking-widest text-muted-foreground uppercase";

const linkClassName =
  "text-sm text-muted-foreground transition-colors duration-200 ease-out hover:text-foreground";

export function SiteFooter() {
  return (
    <footer>
      <div className="wrapper border-t px-5 py-8 sm:px-10 sm:py-10 md:tick-left md:tick-right lg:px-16">
        <nav aria-label="Social" className="flex flex-col items-center gap-4">
          <span className={titleClassName}>Social</span>
          <ul className="flex flex-wrap justify-center gap-x-6 gap-y-3">
            {socials.map(({ label, href, Icon }) => (
              <li key={href}>
                <a
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`flex items-center gap-2 ${linkClassName}`}
                >
                  <Icon className="size-4" />
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </footer>
  );
}
