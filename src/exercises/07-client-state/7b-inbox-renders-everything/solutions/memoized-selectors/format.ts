import { REFERENCE_DATE } from '@shared/data';

export function formatReceived(iso: string): string {
  const date = new Date(iso);
  const sameDay = date.toDateString() === REFERENCE_DATE.toDateString();
  const format = new Intl.DateTimeFormat('en-US', sameDay ? { hour: 'numeric', minute: '2-digit' } : { month: 'short', day: 'numeric' });
  return format.format(date);
}
