export function formatRupees(amount: number, includeDecimals = false): string {
  const absValue = Math.abs(amount);
  const formatted = new Intl.NumberFormat('en-IN', {
    minimumFractionDigits: includeDecimals ? 2 : 0,
    maximumFractionDigits: includeDecimals ? 2 : 0,
  }).format(absValue);

  if (amount < 0) {
    return `−₹${formatted}`;
  }
  return `₹${formatted}`;
}

export function formatUnitRate(amount: number, unitLabel: string): string {
  return `${formatRupees(amount)}/${unitLabel}`;
}

export function formatInitials(fullName: string): string {
  const nameParts = fullName.trim().split(/\s+/);
  if (nameParts.length === 0 || !nameParts[0]) return 'AB';
  if (nameParts.length === 1) return nameParts[0].slice(0, 2).toUpperCase();
  return `${nameParts[0][0]}${nameParts[nameParts.length - 1][0]}`.toUpperCase();
}

export function clampPercentage(currentValue: number, targetValue: number): number {
  if (targetValue <= 0) return 0;
  return Math.max(0, Math.min(100, Math.round((currentValue / targetValue) * 100)));
}
