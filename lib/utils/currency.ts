const MINOR_UNITS_PER_MAJOR = 100;

export function minorToMajor(minorUnits: number): number {
  return minorUnits / MINOR_UNITS_PER_MAJOR;
}

export function majorToMinor(majorUnits: number): number {
  return Math.round(majorUnits * MINOR_UNITS_PER_MAJOR);
}

export function formatPrice(minorUnits: number): string {
  const major = minorToMajor(minorUnits);
  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: major % 1 === 0 ? 0 : 2,
  }).format(major);
}
