import { NpmIcon } from "#components/brand-icons";
import { Button } from "#components/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "#components/ui/tooltip";
import { NPM_PACKAGE_URL } from "#constants";
import { npmDownloadStats } from "#lib/npm-downloads.gen";

const formatter = new Intl.NumberFormat("en-US", {
  notation: "compact",
  maximumFractionDigits: 0,
});

export function NpmDownloads(props: { className?: string }) {
  const { className } = props;

  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <Button
            variant="ghost"
            nativeButton={false}
            render={<a href={NPM_PACKAGE_URL} target="_blank" rel="noopener noreferrer" />}
            className={className}
          />
        }
      >
        <NpmIcon data-icon="inline-start" />
        <span className="sr-only">oidc-spa on npm</span>
        <span className="tabular-nums">
          {formatter.format(npmDownloadStats.downloads)}
          <span className="text-muted-foreground">/mo</span>
        </span>
      </TooltipTrigger>
      <TooltipContent side="bottom">
        {npmDownloadStats.downloads.toLocaleString("en-US")} npm downloads from{" "}
        {npmDownloadStats.start} to {npmDownloadStats.end}
      </TooltipContent>
    </Tooltip>
  );
}
