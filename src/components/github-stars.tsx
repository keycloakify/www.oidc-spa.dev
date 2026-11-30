import { StarIcon } from "lucide-react";
import { GithubIcon } from "#components/brand-icons";
import { Button } from "#components/ui/button";
import { GITHUB_REPO_URL } from "#constants";
import { useGithubStars } from "#lib/project-stats";

const formatter = new Intl.NumberFormat("en-US", {
  notation: "compact",
  maximumFractionDigits: 1,
});

export function GithubStars() {
  const starCount = useGithubStars();

  return (
    <Button
      variant="outline"
      nativeButton={false}
      render={<a href={GITHUB_REPO_URL} target="_blank" rel="noopener noreferrer" />}
    >
      <GithubIcon data-icon="inline-start" />
      <span className="sr-only">oidc-spa on GitHub</span>
      {starCount !== undefined && (
        <span className="flex items-center gap-1 text-default max-sm:hidden">
          <StarIcon className="size-3.5 fill-highlight text-highlight" />
          <span className="text-strong tabular-nums">{formatter.format(starCount)}</span>
          <span className="sr-only">stars</span>
        </span>
      )}
    </Button>
  );
}
