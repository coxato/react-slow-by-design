const priceFormat = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });
const dateFormat = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

export const formatPrice = (price: number) => priceFormat.format(price);
export const formatDate = (iso: string) => dateFormat.format(new Date(iso));

const ART: Record<string, { emoji: string; hue: number }> = {
  Audio: { emoji: '🎧', hue: 262 },
  Computers: { emoji: '💻', hue: 215 },
  Phones: { emoji: '📱', hue: 190 },
  Home: { emoji: '💡', hue: 38 },
  Kitchen: { emoji: '☕', hue: 20 },
  Outdoors: { emoji: '⛺', hue: 140 },
  Gaming: { emoji: '🎮', hue: 300 },
  Office: { emoji: '🗂️', hue: 230 },
  Wearables: { emoji: '⌚', hue: 170 },
  Cameras: { emoji: '📷', hue: 0 },
};

export function categoryArt(category: string) {
  return ART[category] ?? { emoji: '📦', hue: 240 };
}
