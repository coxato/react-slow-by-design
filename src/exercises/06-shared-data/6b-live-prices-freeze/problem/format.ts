import type { Instrument } from './api';

const priceFormat = new Intl.NumberFormat('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export const formatPrice = (price: number) => priceFormat.format(price);

/** Change since the previous close, in percent. */
export const changePercent = (instrument: Instrument) => ((instrument.price - instrument.previousClose) / instrument.previousClose) * 100;

export function formatChange(percent: number): string {
  const rounded = Math.round(percent * 100) / 100;
  return `${rounded > 0 ? '+' : ''}${rounded.toFixed(2)}%`;
}

export function changeTone(percent: number): 'up' | 'down' | 'flat' {
  const rounded = Math.round(percent * 100) / 100;
  return rounded > 0 ? 'up' : rounded < 0 ? 'down' : 'flat';
}
