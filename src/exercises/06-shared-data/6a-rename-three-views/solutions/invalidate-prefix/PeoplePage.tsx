import { useState } from 'react';
import { CurrentUserChip } from './CurrentUserChip';
import { TeamFilter } from './TeamFilter';
import { UserList } from './UserList';
import { UserPanel } from './UserPanel';
import styles from './PeoplePage.module.css';

export function PeoplePage() {
  const [team, setTeam] = useState<string | null>(null);
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);

  return (
    <div className={styles.app}>
      <header className={styles.appBar}>
        <span className={styles.appName}>
          <span aria-hidden="true">◆</span> Workspace
        </span>
        <CurrentUserChip />
      </header>

      <div className={styles.page}>
        <header>
          <h2 className={styles.title}>People</h2>
          <p className={styles.subtitle}>Everyone in the workspace. Pick a person to see and edit their profile.</p>
        </header>

        <div className={styles.columns}>
          <section className={styles.listColumn} aria-label="People list">
            <TeamFilter team={team} onChange={setTeam} />
            <UserList filters={{ team }} selectedUserId={selectedUserId} onSelect={setSelectedUserId} />
          </section>
          <UserPanel userId={selectedUserId} />
        </div>
      </div>
    </div>
  );
}
