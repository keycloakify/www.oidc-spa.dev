import { NpmIcon } from "#components/brand-icons";
import { Button } from "#components/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "#components/ui/tooltip";
import { NPM_PACKAGE_URL } from "#constants";
import { useNpmDownloads } from "#lib/project-stats";

const formatter = new Intl.NumberFormat("en-US", {
  notation: "compact",
  maximumFractionDigits: 0,
});

export function NpmDownloads(props: { className?: string }) {
  const { className } = props;

  const downloadCount = useNpmDownloads();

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
        {downloadCount !== undefined && (
          <span className="tabular-nums">
            {formatter.format(downloadCount)}
            <span className="text-default">/mo</span>
          </span>
        )}
      </TooltipTrigger>
      <TooltipContent side="bottom">
        {downloadCount !== undefined
          ? `${downloadCount.toLocaleString("en-US")} npm downloads in the last 30 days`
          : "oidc-spa on npm"}
      </TooltipContent>
    </Tooltip>
  );
}
