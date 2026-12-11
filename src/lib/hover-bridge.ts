export type HoverPoint = { x: number; y: number };
type Rectangle = { left: number; right: number; top: number; bottom: number };
const cross = (origin: HoverPoint, a: HoverPoint, b: HoverPoint) =>
  (a.x - origin.x) * (b.y - origin.y) - (a.y - origin.y) * (b.x - origin.x);

/** Convex corridor between the symbol and popup, including diagonal pointer movement. */
export function isInHoverBridge(point: HoverPoint, anchor: Rectangle, popup: Rectangle) {
  const corners = (rectangle: Rectangle) => [
    { x: rectangle.left - 4, y: rectangle.top - 4 },
    { x: rectangle.right + 4, y: rectangle.top - 4 },
    { x: rectangle.right + 4, y: rectangle.bottom + 4 },
    { x: rectangle.left - 4, y: rectangle.bottom + 4 },
  ];
  // oxlint-disable-next-line unicorn/no-array-sort -- Only sort this fresh array; retain the ES2022 client target.
  const points = [...corners(anchor), ...corners(popup)].sort((a, b) => a.x - b.x || a.y - b.y);
  const hull = (items: HoverPoint[]) => {
    const result: HoverPoint[] = [];
    for (const item of items) {
      while (result.length >= 2 && cross(result[result.length - 2], result.at(-1)!, item) <= 0)
        result.pop();
      result.push(item);
    }
    return result.slice(0, -1);
  };
  // oxlint-disable-next-line unicorn/no-array-reverse -- Reverse only a copy; retain the ES2022 client target.
  const polygon = [...hull(points), ...hull([...points].reverse())];
  return polygon.every(
    (item, index) => cross(item, polygon[(index + 1) % polygon.length], point) >= 0,
  );
}
