export type TriangleClassification = "invalid" | "right" | "acute" | "obtuse";

function assertPositiveFinite(value: number, name: string): void {
  if (!Number.isFinite(value) || value <= 0) {
    throw new Error(`${name} deve ser um número positivo e finito.`);
  }
}

export function hypotenuse(a: number, b: number): number {
  assertPositiveFinite(a, "O primeiro cateto");
  assertPositiveFinite(b, "O segundo cateto");
  return Math.hypot(a, b);
}

export function missingCathetus(hypotenuseLength: number, knownCathetus: number): number {
  assertPositiveFinite(hypotenuseLength, "A hipotenusa");
  assertPositiveFinite(knownCathetus, "O cateto conhecido");
  if (knownCathetus >= hypotenuseLength) {
    throw new Error("A hipotenusa deve ser maior que o cateto conhecido.");
  }
  return Math.sqrt((hypotenuseLength - knownCathetus) * (hypotenuseLength + knownCathetus));
}

export function areaDifference(a: number, b: number): number {
  const c = hypotenuse(a, b);
  return Math.abs(c * c - (a * a + b * b));
}

export function classifyTriangle(
  a: number,
  b: number,
  c: number,
  tolerance = 1e-9,
): TriangleClassification {
  if (![a, b, c].every(Number.isFinite) || Math.min(a, b, c) <= 0 || !Number.isFinite(tolerance) || tolerance < 0) {
    return "invalid";
  }
  const sides = [a, b, c].sort((x, y) => x - y);
  const [shorter, longer, longest] = sides;
  if (shorter + longer <= longest) return "invalid";

  const legsSquared = shorter * shorter + longer * longer;
  const longestSquared = longest * longest;
  const difference = legsSquared - longestSquared;
  const threshold = tolerance * Math.max(1, longestSquared);
  if (Math.abs(difference) <= threshold) return "right";
  return difference > 0 ? "acute" : "obtuse";
}

export function isRightTriangle(
  a: number,
  b: number,
  c: number,
  tolerance = 1e-9,
): boolean {
  return classifyTriangle(a, b, c, tolerance) === "right";
}
