import {
  getDefinitionHash,
  getDefinitionLinks,
  getTypeSignatureParts,
  type DefinitionTarget,
  type TypeInfo,
} from "#lib/source-intelligence";
import type { Example } from "#lib/examples";
import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";

export function SourceTypeInfo({
  info,
  example,
  onNavigate,
}: {
  info: TypeInfo;
  example: Example;
  onNavigate: (target: DefinitionTarget) => void;
}) {
  function definitionLink(target: DefinitionTarget, children: ReactNode, className: string) {
    if (!example.files.includes(target.file)) return children;
    return (
      <Link
        to="/examples/$example"
        params={{ example: example.id }}
        search={{ source: target.file }}
        hash={getDefinitionHash(target)}
        hashScrollIntoView={false}
        resetScroll={false}
        preload={false}
        className={className}
        title={`${target.file}:${target.line}:${target.column}`}
        onClick={(event) => {
          if (
            event.button !== 0 ||
            event.metaKey ||
            event.ctrlKey ||
            event.shiftKey ||
            event.altKey
          )
            return;
          event.preventDefault();
          onNavigate(target);
        }}
      >
        {children}
      </Link>
    );
  }
  return (
    <>
      <pre>
        {getTypeSignatureParts(info).map(({ text, target }, index) => (
          <span key={`${index}:${text}`}>
            {target ? definitionLink(target, text, "source-type-reference") : text}
          </span>
        ))}
      </pre>
      {info.documentation && <p>{info.documentation}</p>}
      <div className="source-definition-links">
        {getDefinitionLinks(info)
          .filter(({ target }) => example.files.includes(target.file))
          .map(({ target, label }) => (
            <div key={`${target.file}:${target.line}:${target.column}`}>
              {definitionLink(
                target,
                <>
                  <span>{label}</span>
                  <small>
                    {target.file}:{target.line}
                  </small>
                </>,
                "source-definition-link",
              )}
            </div>
          ))}
      </div>
      <small>Original source types</small>
    </>
  );
}
