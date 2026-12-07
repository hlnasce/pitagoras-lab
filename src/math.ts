export function hypotenuse(a: number, b: number): number {
  if (!Number.isFinite(a) || !Number.isFinite(b) || a <= 0 || b <= 0) {
    throw new Error("Os catetos devem ser números positivos.");
  }

  return Math.hypot(a, b);
}

export function areaDifference(a: number, b: number): number {
  const c = hypotenuse(a, b);
  return Math.abs(c * c - (a * a + b * b));
}

export function isRightTriangle(
  a: number,
  b: number,
  c: number,
  tolerance = 1e-9
): boolean {
  if (![a, b, c].every(Number.isFinite) || Math.min(a, b, c) <= 0) {
    return false;
  }

  const sides = [a, b, c].sort((x, y) => x - y);
  const shorter = sides[0];
  const longer = sides[1];
  const longest = sides[2];

  if (shorter + longer <= longest) {
    return false;
  }

  const difference = Math.abs(shorter ** 2 + longer ** 2 - longest ** 2);
  return difference <= tolerance * Math.max(1, longest ** 2);
}