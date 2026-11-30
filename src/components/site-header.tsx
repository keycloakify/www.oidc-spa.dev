import logoSvgUrl from "#assets/img/logo.svg";
import { DiscordIcon } from "#components/brand-icons";
import { GithubStars } from "#components/github-stars";
import { ModeToggle } from "#components/mode-toggle";
import { NpmDownloads } from "#components/npm-downloads";
import { Button } from "#components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "#components/ui/dropdown-menu";
import { DISCORD_URL, DOCUMENTATION_URL, EXAMPLES_URL, NPM_PACKAGE_URL } from "#constants";
import { cn } from "#lib/utils";
import { Link } from "@tanstack/react-router";
import { ArrowUpRightIcon, MenuIcon } from "lucide-react";

const links = [
  { label: "Docs", href: DOCUMENTATION_URL },
  { label: "Examples", href: EXAMPLES_URL },
];

const navLinkClassName =
  "rounded-control px-3 py-1.5 text-sm text-default transition-colors duration-150 ease-out hover:bg-selected hover:text-strong";

/** Marks a link that leaves the site and opens in a new tab. */
function ExternalMark(props: { className?: string }) {
  const { className } = props;

  return (
    <>
      <ArrowUpRightIcon aria-hidden="true" className={cn("size-3.5 text-subtle", className)} />
      <span className="sr-only">(opens in a new tab)</span>
    </>
  );
}

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-50 border-b bg-background/85 backdrop-blur-md">
      <div className="wrapper flex items-center justify-between gap-4 px-5 py-4 sm:px-10">
        <Link
          to="/"
          className="flex items-center gap-2"
          // Already on the home page, there is no navigation to reset the scroll
          onClick={() => window.scrollTo({ top: 0 })}
        >
          <img src={logoSvgUrl} alt="" className="size-8" />
          <span className="text-base font-medium whitespace-nowrap text-strong">
            oidc<span className="text-brand">-spa</span>
          </span>
        </Link>

        <div className="flex items-center gap-2 [&_[data-slot=button]]:h-9 [&_[data-slot=button]]:rounded-button [&_[data-slot=button]]:min-w-9 [&_[data-slot=button]]:hit-area">
          <nav className="hidden items-center gap-1 md:flex">
            {links.map(({ label, href }) => (
              <a
                key={label}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                className={cn(navLinkClassName, "flex items-center gap-1")}
              >
                {label}
                <ExternalMark />
              </a>
            ))}
            <span aria-hidden="true" className="mx-2 h-4 w-px bg-border" />
          </nav>
          <NpmDownloads className="max-sm:hidden" />
          <GithubStars />
          <Button
            variant="outline"
            size="icon"
            nativeButton={false}
            render={<a href={DISCORD_URL} target="_blank" rel="noopener noreferrer" />}
            className="max-sm:hidden"
          >
            <DiscordIcon />
            <span className="sr-only">Join the Discord server</span>
          </Button>
          <ModeToggle />
          <DropdownMenu>
            <DropdownMenuTrigger
              render={<Button variant="outline" size="icon" className="md:hidden" />}
            >
              <MenuIcon />
              <span className="sr-only">Open menu</span>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuGroup>
                {links.map(({ label, href }) => (
                  <DropdownMenuItem
                    key={label}
                    render={<a href={href} target="_blank" rel="noopener noreferrer" />}
                  >
                    {label}
                    <ExternalMark className="ms-auto" />
                  </DropdownMenuItem>
                ))}
                <DropdownMenuItem
                  className="sm:hidden"
                  render={<a href={DISCORD_URL} target="_blank" rel="noopener noreferrer" />}
                >
                  Discord
                  <ExternalMark className="ms-auto" />
                </DropdownMenuItem>
                <DropdownMenuItem
                  className="sm:hidden"
                  render={<a href={NPM_PACKAGE_URL} target="_blank" rel="noopener noreferrer" />}
                >
                  npm
                  <ExternalMark className="ms-auto" />
                </DropdownMenuItem>
              </DropdownMenuGroup>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </header>
  );
}
