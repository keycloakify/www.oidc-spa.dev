import { EditorState, StateField, type Extension } from "@codemirror/state";
import {
  EditorView,
  Decoration,
  keymap,
  lineNumbers,
  highlightActiveLine,
  hoverTooltip,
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
  getMemberCompletions,
  mapSnapshot,
  type SourceIntelligence,
  type SnapshotState,
  type TypeInfo,
} from "#lib/source-intelligence";
import { useEffect, useRef } from "react";

function infoElement(info: TypeInfo) {
  const element = document.createElement("div");
  element.className = "source-type-popup";
  const signature = document.createElement("pre");
  signature.textContent = info.signature;
  element.append(signature);
  if (info.documentation) {
    const documentation = document.createElement("p");
    documentation.textContent = info.documentation;
    element.append(documentation);
  }
  return element;
}

/** No language extension/parser: unchanged server tokens and precomputed semantic records only. */
export default function SourceScratchpad({
  data,
  tokens,
  scroll,
  onChange,
  onValidityChange,
}: {
  data: SourceIntelligence;
  tokens: { from: number; to: number; style: string }[];
  scroll: { top: number; left: number };
  onChange: (text: string) => void;
  onValidityChange: (valid: boolean) => void;
}) {
  const parent = useRef<HTMLDivElement>(null);
  const callbacks = useRef({ onChange, onValidityChange });
  useEffect(() => {
    callbacks.current = { onChange, onValidityChange };
  }, [onChange, onValidityChange]);
  useEffect(() => {
    const initial: SnapshotState = { ...data, valid: true };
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
              info: () => infoElement(snapshot.records[member.info]),
            }));
            return { from: result.from, options, validFor: /^[$\w]*$/ };
          },
        ],
      }),
      hoverTooltip((view, position) => {
        const snapshot = view.state.field(semantics);
        const info = snapshot.valid ? findHover(snapshot, position) : undefined;
        if (!info) return null;
        return { pos: position, above: true, create: () => ({ dom: infoElement(info) }) };
      }),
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
    return () => view.destroy();
  }, [data, tokens, scroll]);
  return <div ref={parent} className="source-scratchpad h-full min-h-0" />;
}
