import { TEAMS } from './api';
import styles from './PeoplePage.module.css';

interface TeamFilterProps {
  team: string | null;
  onChange: (team: string | null) => void;
}

const OPTIONS: { label: string; value: string | null }[] = [{ label: 'All teams', value: null }, ...TEAMS.map((team) => ({ label: team, value: team }))];

export function TeamFilter({ team, onChange }: TeamFilterProps) {
  return (
    <div className={styles.filterBar}>
      <span className={styles.filterLabel} id="team-filter-label">
        Show
      </span>
      {/* Keep: the checks switch teams with these buttons (named after the team, or "All teams"). */}
      <div role="group" aria-labelledby="team-filter-label" className={styles.chips}>
        {OPTIONS.map((option) => (
          <button
            key={option.label}
            type="button"
            className={styles.chip}
            aria-pressed={option.value === team}
            onClick={() => onChange(option.value)}
          >
            {option.label}
          </button>
        ))}
      </div>
    </div>
  );
}
