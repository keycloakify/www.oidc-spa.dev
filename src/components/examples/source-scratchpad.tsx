import { EditorState, StateField, type Extension } from "@codemirror/state";
import {
  EditorView,
  Decoration,
  keymap,
  lineNumbers,
  highlightActiveLine,
  hoverTooltip,
  closeHoverTooltips,
  type DecorationSet,
} from "@codemirror/view";
import {
  autocompletion,
  completionKeymap,
  closeBrackets,
  type Completion,
} from "@codemirror/autocomplete";
import { defaultKeymap, history, historyKeymap, indentWithTab } from "@codemirror/commands";
import {
  findHover,
  getDefinitionLinks,
  getDefinitionHref,
  getTypeSignatureParts,
  type DefinitionTarget,
  getMemberCompletions,
  mapSnapshot,
  type SourceIntelligence,
  type SnapshotState,
  type TypeInfo,
} from "#lib/source-intelligence";
import { useEffect, useRef } from "react";
import type { Example } from "#lib/examples";
import { isInHoverBridge } from "#lib/hover-bridge";

function infoElement(
  info: TypeInfo,
  example: Example,
  onNavigate: (target: DefinitionTarget) => void,
) {
  const element = document.createElement("div");
  element.className = "source-type-popup";
  const signature = document.createElement("pre");
  function link(target: DefinitionTarget, text: string) {
    const anchor = document.createElement("a");
    anchor.href = getDefinitionHref(example.id, target);
    anchor.textContent = text;
    anchor.title = `${target.file}:${target.line}:${target.column}`;
    anchor.addEventListener("click", (event) => {
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)
        return;
      event.preventDefault();
      onNavigate(target);
    });
    return anchor;
  }
  for (const part of getTypeSignatureParts(info)) {
    if (part.target && example.files.includes(part.target.file)) {
      const anchor = link(part.target, part.text);
      anchor.className = "source-type-reference";
      signature.append(anchor);
    } else signature.append(document.createTextNode(part.text));
  }
  element.append(signature);
  if (info.documentation) {
    const documentation = document.createElement("p");
    documentation.textContent = info.documentation;
    element.append(documentation);
  }
  const links = document.createElement("div");
  links.className = "source-definition-links";
  for (const { target, label } of getDefinitionLinks(info)) {
    if (!example.files.includes(target.file)) continue;
    const anchor = link(target, label);
    anchor.className = "source-definition-link";
    const location = document.createElement("small");
    location.textContent = `${target.file}:${target.line}`;
    anchor.append(location);
    links.append(anchor);
  }
  element.append(links);
  return element;
}

/** No language extension/parser: unchanged server tokens and precomputed semantic records only. */
export default function SourceScratchpad({
  data,
  tokens,
  scroll,
  onChange,
  onValidityChange,
  example,
  onNavigateDefinition,
}: {
  data: SourceIntelligence;
  tokens: { from: number; to: number; style: string }[];
  scroll: { top: number; left: number };
  onChange: (text: string) => void;
  onValidityChange: (valid: boolean) => void;
  example: Example;
  onNavigateDefinition: (target: DefinitionTarget) => void;
}) {
  const parent = useRef<HTMLDivElement>(null);
  const callbacks = useRef({ onChange, onValidityChange, onNavigateDefinition });
  useEffect(() => {
    callbacks.current = { onChange, onValidityChange, onNavigateDefinition };
  }, [onChange, onValidityChange, onNavigateDefinition]);
  useEffect(() => {
    const initial: SnapshotState = { ...data, valid: true };
    let hoverRange: { from: number; to: number } | undefined;
    const renderInfo = (info: TypeInfo) =>
      infoElement(info, example, (target) => callbacks.current.onNavigateDefinition(target));
    const semantics = StateField.define<SnapshotState>({
      create: () => initial,
      update(snapshot, transaction) {
        if (!transaction.docChanged) return snapshot;
        const text = transaction.newDoc.toString();
        if (text === data.text) return initial;
        const changes: { from: number; to: number; insert: string }[] = [];
        transaction.changes.iterChanges((from, to, _newFrom, _newTo, insert) =>
          changes.push({ from, to, insert: insert.toString() }),
        );
        return mapSnapshot(
          snapshot,
          changes,
          (position, association) => transaction.changes.mapPos(position, association),
          text,
        );
      },
    });
    const marks = () =>
      Decoration.set(
        tokens
          .filter((token) => token.from < token.to && token.to <= data.text.length)
          .map((token) =>
            Decoration.mark({
              class: "source-snapshot-token",
              attributes: { style: token.style },
            }).range(token.from, token.to),
          ),
        true,
      );
    const highlighting = StateField.define<DecorationSet>({
      create: marks,
      update(decorations, transaction) {
        if (!transaction.docChanged) return decorations;
        if (transaction.newDoc.toString() === data.text) return marks();
        const touched: { from: number; to: number }[] = [];
        transaction.changes.iterChangedRanges((from, to) => touched.push({ from, to }));
        return decorations
          .update({
            filter: (from, to) => !touched.some((change) => change.from <= to && change.to >= from),
          })
          .map(transaction.changes);
      },
      provide: (field) => EditorView.decorations.from(field),
    });
    const extensions: Extension[] = [
      semantics,
      highlighting,
      lineNumbers(),
      highlightActiveLine(),
      history(),
      closeBrackets(),
      EditorView.contentAttributes.of({
        "aria-label": "Local example source editor",
        spellcheck: "false",
      }),
      EditorState.tabSize.of(4),
      keymap.of([...completionKeymap, ...defaultKeymap, ...historyKeymap, indentWithTab]),
      autocompletion({
        override: [
          (context) => {
            const snapshot = context.state.field(semantics);
            const result = getMemberCompletions(
              snapshot,
              context.state.doc.toString(),
              context.pos,
            );
            if (!result) return null;
            const options: Completion[] = result.options.map((member) => ({
              label: member.label,
              type: member.kind,
              detail: snapshot.records[member.info].signature
                .split(":")
                .slice(1)
                .join(":")
                .trim()
                .slice(0, 100),
              info: () => renderInfo(snapshot.records[member.info]),
            }));
            return { from: result.from, options, validFor: /^[$\w]*$/ };
          },
        ],
      }),
      hoverTooltip(
        (view, position) => {
          const snapshot = view.state.field(semantics);
          const info = snapshot.valid ? findHover(snapshot, position) : undefined;
          if (!info) return null;
          hoverRange = snapshot.hovers.find(
            (range) => position >= range.from && position < range.to,
          );
          return {
            pos: hoverRange?.from ?? position,
            end: hoverRange?.to,
            above: true,
            create: () => ({ dom: renderInfo(info) }),
          };
        },
        { hideOnChange: true },
      ),
      EditorView.updateListener.of((update) => {
        if (!update.docChanged) return;
        callbacks.current.onChange(update.state.doc.toString());
        callbacks.current.onValidityChange(update.state.field(semantics).valid);
      }),
    ];
    const view = new EditorView({
      parent: parent.current!,
      state: EditorState.create({ doc: data.text, extensions }),
    });
    view.scrollDOM.scrollTop = scroll.top;
    view.scrollDOM.scrollLeft = scroll.left;
    view.focus();
    function inBridge(event: MouseEvent) {
      const tooltip = view.dom.querySelector<HTMLElement>(".cm-tooltip-hover");
      if (!hoverRange || !tooltip) return false;
      const start = view.coordsAtPos(hoverRange.from);
      const end = view.coordsAtPos(hoverRange.to);
      return Boolean(
        start &&
        end &&
        isInHoverBridge(
          { x: event.clientX, y: event.clientY },
          {
            left: Math.min(start!.left, end!.left),
            right: Math.max(start!.right, end!.right),
            top: start!.top,
            bottom: start!.bottom,
          },
          tooltip.getBoundingClientRect(),
        ),
      );
    }
    const preserveHover = (event: MouseEvent) => {
      if (inBridge(event)) event.stopPropagation();
    };
    const preserveLeave = (event: MouseEvent) => {
      if (inBridge(event)) event.stopImmediatePropagation();
    };
    const dismissOutside = (event: MouseEvent) => {
      const tooltip = view.dom.querySelector<HTMLElement>(".cm-tooltip-hover");
      if (
        tooltip &&
        !tooltip.contains(document.activeElement) &&
        !tooltip.contains(event.target as Node) &&
        !inBridge(event)
      )
        view.dispatch({ effects: closeHoverTooltips });
    };
    view.dom.addEventListener("mousemove", preserveHover, true);
    view.dom.addEventListener("mouseleave", preserveLeave, true);
    document.addEventListener("mousemove", dismissOutside, true);
    return () => {
      view.dom.removeEventListener("mousemove", preserveHover, true);
      view.dom.removeEventListener("mouseleave", preserveLeave, true);
      document.removeEventListener("mousemove", dismissOutside, true);
      view.destroy();
    };
  }, [data, tokens, scroll, example]);
  return <div ref={parent} className="source-scratchpad h-full min-h-0" />;
}
