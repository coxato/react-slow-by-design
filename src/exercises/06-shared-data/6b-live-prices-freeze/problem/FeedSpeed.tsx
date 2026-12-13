import { useId } from 'react';
import styles from './MarketBoard.module.css';

export type FeedSpeed = 'slow' | 'medium' | 'real-world';

/** Messages per second for each speed. Each message carries 1 to 10 new prices. */
export const MESSAGES_PER_SECOND: Record<FeedSpeed, number> = {
  slow: 5,
  medium: 40,
  'real-world': 200,
};

const OPTIONS: { value: FeedSpeed; label: string }[] = [
  { value: 'slow', label: 'Slow' },
  { value: 'medium', label: 'Medium' },
  { value: 'real-world', label: 'Real world' },
];

export function FeedSpeedControl({ value, onChange }: { value: FeedSpeed; onChange: (speed: FeedSpeed) => void }) {
  const name = useId();
  return (
    <fieldset className={styles.speed}>
      <legend className={styles.speedLegend}>Feed speed</legend>
      <div className={styles.speedOptions}>
        {OPTIONS.map((option) => (
          <label key={option.value} className={styles.speedOption}>
            <input
              type="radio"
              name={name}
              value={option.value}
              checked={value === option.value}
              onChange={() => onChange(option.value)}
            />
            {option.label}
            <span className={styles.speedRate}>{MESSAGES_PER_SECOND[option.value]}/s</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
