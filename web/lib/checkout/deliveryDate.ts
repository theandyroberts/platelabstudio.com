// Calendar dates have no timezone. Keep the stored value in YYYY-MM-DD.
export function isDeliveryDate(value: string): boolean {
  return /^[1-9]\d{3}-\d{2}-\d{2}$/.test(value)
    && Number.isFinite(Date.parse(value))
    && new Date(value).toISOString().slice(0, 10) === value;
}

// A blank date is optional. A partially typed or impossible date is invalid.
export function parseDeliveryDate(input: string): string | null {
  const text = input.trim();
  if (!text) return '';
  const parts = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(text)
    ?? /^(\d{2})(\d{2})(\d{4})$/.exec(text);
  const iso = parts ? `${parts[3]}-${parts[1].padStart(2,'0')}-${parts[2].padStart(2,'0')}` : text;
  return isDeliveryDate(iso) ? iso : null;
}

export function displayDeliveryDate(iso: string): string {
  return iso.replace(/^(\d{4})-(\d{2})-(\d{2})$/, '$2/$3/$1');
}
