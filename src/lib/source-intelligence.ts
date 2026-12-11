/** Serializable build output. This module has no compiler or editor dependencies. */
export type DefinitionTarget = { file: string; name: string; line: number; column: number };
export type TypeInfo = {
  signature: string;
  documentation: string;
  definitions?: DefinitionTarget[];
  typeDefinitions?: DefinitionTarget[];
};
export type MemberInfo = { label: string; kind: "property" | "method"; info: number };
export type SourceRange = { from: number; to: number };
export type HoverRange = SourceRange & { info: number };
export type CompletionReceiver = SourceRange & { members: number };
export type CompletionBinding = CompletionReceiver & {
  name: string;
  scopeFrom: number;
  scopeTo: number;
};
export type EditZone = SourceRange & { kind: "member" | "statement" };
export type SourceIntelligence = {
  version: 1;
  hash: string;
  text: string;
  compiler: string;
  partial: boolean;
  records: TypeInfo[];
  hovers: HoverRange[];
  members: MemberInfo[][];
  receivers: CompletionReceiver[];
  bindings: CompletionBinding[];
  zones: EditZone[];
};

export function normalizeSource(text: string) {
  return text.replace(/\r\n?/g, "\n");
}

export async function hashSource(text: string) {
  const digest = await crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(normalizeSource(text)),
  );
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0")).join("");
}

export function findHover(data: Pick<SourceIntelligence, "hovers" | "records">, position: number) {
  let low = 0;
  let high = data.hovers.length - 1;
  while (low <= high) {
    const middle = (low + high) >>> 1;
    const range = data.hovers[middle];
    if (position < range.from) high = middle - 1;
    else if (position >= range.to) low = middle + 1;
    else return data.records[range.info];
  }
}

export function getDefinitionHash(target: Pick<DefinitionTarget, "line" | "column">) {
  return `L${target.line}C${target.column}`;
}

export function parseDefinitionHash(hash: string) {
  const match = /^#?L([1-9]\d*)(?:C([1-9]\d*))?$/.exec(hash);
  if (!match) return;
  const line = Number(match[1]);
  const column = Number(match[2] ?? 1);
  return Number.isSafeInteger(line) && Number.isSafeInteger(column) ? { line, column } : undefined;
}

export function getDefinitionHref(example: string, target: DefinitionTarget) {
  return `/examples/${encodeURIComponent(example)}?${new URLSearchParams({ source: target.file })}#${getDefinitionHash(target)}`;
}

export function getDefinitionLinks(info: TypeInfo) {
  const seen = new Set<string>();
  return [
    ...(info.typeDefinitions ?? []).map((target) => ({
      target,
      label: `Type definition: ${target.name}`,
    })),
    ...(info.definitions ?? []).map((target) => ({
      target,
      label: `Go to definition: ${target.name}`,
    })),
  ].filter(({ target }) => {
    const key = `${target.file}:${target.line}:${target.column}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

/** Link only names for which the build emitted a local type declaration. No client parser. */
export function getTypeSignatureParts(info: TypeInfo) {
  return info.signature
    .split(/([$A-Z_a-z][$\w]*)/g)
    .filter(Boolean)
    .map((text) => ({
      text,
      target: info.typeDefinitions?.find((target) => target.name === text),
    }));
}

export type SnapshotState = SourceIntelligence & { valid: boolean };
export type SourceEdit = { from: number; to: number; insert: string };

/** Editing expressions is supported; structural edits pause stale hints until reset/undo. */
export function mapSnapshot(
  snapshot: SnapshotState,
  changes: SourceEdit[],
  mapPosition: (position: number, association: -1 | 1) => number,
  text: string,
): SnapshotState {
  const touches = (range: SourceRange, change: SourceEdit) =>
    change.from < range.to && change.to > range.from;
  const mapRange = <T extends SourceRange>(range: T): T => ({
    ...range,
    from: mapPosition(range.from, -1),
    to: mapPosition(range.to, 1),
  });
  const mapAnchor = <T extends SourceRange>(range: T): T => ({
    ...range,
    from: mapPosition(range.from, 1),
    to: mapPosition(range.to, -1),
  });
  const zones = snapshot.zones.map(mapRange);
  const valid =
    snapshot.valid &&
    changes.every((change) =>
      snapshot.zones.some((zone, index) => {
        if (change.from < zone.from || change.to > zone.to) return false;
        const content = text.slice(zones[index].from, zones[index].to);
        return zone.kind === "member"
          ? /^[$\w?.]*$/.test(content)
          : /^\s*(?:[$A-Z_a-z][$\w]*(?:(?:\?\.|\.)[$\w]*)?;?\s*)?$/.test(content) &&
              !/^\s*(?:const|let|var|function|class|if|for|while|return|throw|try|catch|new|await|yield)\b/.test(
                content,
              );
      }),
    );
  return {
    ...snapshot,
    valid,
    zones,
    hovers: snapshot.hovers
      .filter((range) => !changes.some((change) => touches(range, change)))
      .map(mapAnchor),
    receivers: snapshot.receivers
      .filter((range) => !changes.some((change) => touches(range, change)))
      .map(mapAnchor),
    bindings: snapshot.bindings.map((binding) => ({
      ...mapAnchor(binding),
      scopeFrom: mapPosition(binding.scopeFrom, -1),
      scopeTo: mapPosition(binding.scopeTo, 1),
    })),
  };
}

/** Match original receivers first (including narrowed types), then unchanged scoped bindings. */
export function getMemberCompletions(snapshot: SnapshotState, text: string, position: number) {
  if (
    !snapshot.valid ||
    !snapshot.zones.some((zone) => position >= zone.from && position <= zone.to)
  )
    return;
  const match = /([$A-Z_a-z][$\w]*)(?:\?\.|\.)([$\w]*)$/.exec(text.slice(0, position));
  if (!match) return;
  const receiverFrom = position - match[0].length;
  // A property in a chain must not accidentally resolve as a local with the same name.
  if (receiverFrom > 0 && /[$\w.]/.test(text[receiverFrom - 1])) return;
  const receiver = snapshot.receivers.find(
    (item) => item.from === receiverFrom && item.to === receiverFrom + match[1].length,
  );
  const binding = snapshot.bindings
    .filter(
      (item) => item.name === match[1] && position >= item.scopeFrom && position <= item.scopeTo,
    )
    .reduce<CompletionBinding | undefined>(
      (best, item) =>
        !best || item.scopeTo - item.scopeFrom < best.scopeTo - best.scopeFrom ? item : best,
      undefined,
    );
  const index = receiver?.members ?? binding?.members;
  if (index === undefined || index < 0) return;
  return { from: position - match[2].length, options: snapshot.members[index] };
}

function validDefinitionTargets(items: DefinitionTarget[] | undefined) {
  return (
    items === undefined ||
    (Array.isArray(items) &&
      items.every(
        (item) =>
          item &&
          typeof item.file === "string" &&
          item.file.length > 0 &&
          !/(?:^\/|\\|(?:^|\/)\.{1,2}(?:\/|$))/.test(item.file) &&
          !Array.from(item.file).some((character) => character.charCodeAt(0) < 32) &&
          typeof item.name === "string" &&
          Number.isSafeInteger(item.line) &&
          item.line > 0 &&
          Number.isSafeInteger(item.column) &&
          item.column > 0,
      ))
  );
}

export function parseIntelligence(value: unknown, expectedHash: string): SourceIntelligence {
  const data = value as SourceIntelligence | undefined;
  if (
    !data ||
    data.version !== 1 ||
    data.hash !== expectedHash ||
    typeof data.text !== "string" ||
    typeof data.compiler !== "string" ||
    typeof data.partial !== "boolean" ||
    !Array.isArray(data.records) ||
    !Array.isArray(data.hovers) ||
    !Array.isArray(data.members) ||
    !Array.isArray(data.bindings) ||
    !Array.isArray(data.receivers) ||
    !Array.isArray(data.zones)
  )
    throw new Error("Type information does not match this source snapshot.");
  const range = (item: SourceRange) =>
    item &&
    Number.isInteger(item.from) &&
    Number.isInteger(item.to) &&
    item.from >= 0 &&
    item.to >= item.from &&
    item.to <= data.text.length;
  const record = (index: number) =>
    Number.isInteger(index) && index >= 0 && index < data.records.length;
  const memberSet = (index: number) =>
    Number.isInteger(index) && index >= -1 && index < data.members.length;
  if (
    !data.records.every(
      (item) =>
        item &&
        typeof item.signature === "string" &&
        typeof item.documentation === "string" &&
        validDefinitionTargets(item.definitions) &&
        validDefinitionTargets(item.typeDefinitions),
    ) ||
    !data.hovers.every(
      (item, index) =>
        range(item) && record(item.info) && (!index || item.from >= data.hovers[index - 1].to),
    ) ||
    !data.members.every(
      (items) =>
        Array.isArray(items) &&
        items.every(
          (item) =>
            item &&
            typeof item.label === "string" &&
            (item.kind === "property" || item.kind === "method") &&
            record(item.info),
        ),
    ) ||
    !data.receivers.every((item) => range(item) && memberSet(item.members)) ||
    !data.bindings.every(
      (item) =>
        range(item) &&
        typeof item.name === "string" &&
        memberSet(item.members) &&
        range({ from: item.scopeFrom, to: item.scopeTo }),
    ) ||
    !data.zones.every(
      (item) => range(item) && (item.kind === "member" || item.kind === "statement"),
    )
  )
    throw new Error("Invalid type snapshot data.");
  return data;
}
