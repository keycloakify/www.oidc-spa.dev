import logoSvgUrl from "#assets/img/logo.svg";
import { DiscordIcon, GithubIcon } from "#components/brand-icons";
import { ModeToggle } from "#components/mode-toggle";
import { NpmDownloads } from "#components/npm-downloads";
import { Button, buttonVariants } from "#components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "#components/ui/dropdown-menu";
import { DISCORD_URL, DOCUMENTATION_URL, GITHUB_REPO_URL, NPM_PACKAGE_URL } from "#constants";
import { cn } from "#lib/utils";
import { Link } from "@tanstack/react-router";
import { ArrowUpRightIcon, MenuIcon } from "lucide-react";

const navLinkClassName =
  "rounded-md px-3 py-1.5 text-sm text-muted-foreground transition-colors duration-200 ease-out hover:bg-muted/60 hover:text-foreground aria-[current=page]:bg-muted aria-[current=page]:font-medium aria-[current=page]:text-foreground";

/** Marks a link that leaves the site and opens in a new tab. */
function ExternalMark(props: { className?: string }) {
  const { className } = props;

  return (
    <>
      <ArrowUpRightIcon aria-hidden="true" className={cn("size-3 opacity-60", className)} />
      <span className="sr-only">(opens in a new tab)</span>
    </>
  );
}

export function SiteHeader() {
  return (
    <header data-site-header className="sticky top-0 z-50">
      <div className="wrapper flex items-center justify-between gap-4 border-b bg-background/85 px-5 py-4 backdrop-blur-md sm:px-6">
        <Link
          to="/"
          className="flex items-center gap-2"
          // Already on the home page, there is no navigation to reset the scroll
          onClick={() => window.scrollTo({ top: 0 })}
        >
          <img src={logoSvgUrl} alt="" className="size-8" />
          <span className="font-medium tracking-tight whitespace-nowrap">
            oidc<span className="font-semibold text-brand">-spa</span>
          </span>
        </Link>

        <div className="flex items-center gap-1">
          <nav className="hidden items-center gap-1 md:flex">
            <a
              href={DOCUMENTATION_URL}
              target="_blank"
              rel="noopener noreferrer"
              className={cn(navLinkClassName, "flex items-center gap-1")}
            >
              Docs
              <ExternalMark />
            </a>
            <Link to="/examples" className={navLinkClassName}>
              Examples
            </Link>
            <span aria-hidden="true" className="mx-2 h-4 w-px bg-border" />
          </nav>
          <NpmDownloads className="max-sm:hidden" />
          <a
            href={GITHUB_REPO_URL}
            target="_blank"
            rel="noopener noreferrer"
            className={buttonVariants({ variant: "outline", size: "icon" })}
          >
            <GithubIcon />
            <span className="sr-only">oidc-spa on GitHub (opens in a new tab)</span>
          </a>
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
                <DropdownMenuItem
                  render={<a href={DOCUMENTATION_URL} target="_blank" rel="noopener noreferrer" />}
                >
                  Docs
                  <ExternalMark className="ms-auto" />
                </DropdownMenuItem>
                <DropdownMenuItem
                  render={<Link to="/examples" />}
                  className="aria-[current=page]:bg-accent aria-[current=page]:font-medium aria-[current=page]:text-accent-foreground"
                >
                  Examples
                </DropdownMenuItem>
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
