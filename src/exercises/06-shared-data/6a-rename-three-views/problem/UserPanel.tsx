import { useQuery } from '@tanstack/react-query';
import { Badge, Spinner } from '@shared/ui';
import { Avatar } from './Avatar';
import { fetchUser } from './api';
import { ProfileForm } from './ProfileForm';
import styles from './PeoplePage.module.css';

export function UserPanel({ userId }: { userId: string | null }) {
  const user = useQuery({
    queryKey: ['users', 'detail', userId],
    queryFn: () => fetchUser(userId ?? ''),
    enabled: userId !== null,
  });

  return (
    // Keep: the checks read the open profile from data-testid="user-panel".
    <aside className={styles.panel} data-testid="user-panel" aria-label="Profile">
      {userId === null ? (
        <p className={styles.empty}>Select a person in the list to see their profile.</p>
      ) : !user.data ? (
        user.isError ? (
          <p role="alert">Could not load this profile.</p>
        ) : (
          <div className={styles.center}>
            <Spinner label="Loading profile" />
          </div>
        )
      ) : (
        <>
          <div className={styles.profile}>
            <Avatar userId={user.data.id} name={user.data.name} size="large" />
            <div>
              <h3 className={styles.profileName}>{user.data.name}</h3>
              <p className={styles.muted}>{user.data.title}</p>
              <p className={styles.email}>{user.data.email}</p>
              <p className={styles.badges}>
                <Badge>{user.data.team}</Badge>
                <Badge tone="accent">{user.data.role}</Badge>
              </p>
            </div>
          </div>
          <ProfileForm key={user.data.id} user={user.data} />
        </>
      )}
    </aside>
  );
}
