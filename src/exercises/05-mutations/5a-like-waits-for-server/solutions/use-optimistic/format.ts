const dateFormat = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });

export const formatDate = (iso: string) => dateFormat.format(new Date(iso));

export function initials(name: string): string {
  return name
    .split(' ')
    .map((part) => part[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();
}

/** A stable color per author. */
export function authorHue(authorId: string): number {
  let hash = 0;
  for (const char of authorId) hash = (hash * 31 + char.charCodeAt(0)) % 360;
  return hash;
}
