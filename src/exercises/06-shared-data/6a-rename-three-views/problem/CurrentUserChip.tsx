import { useQuery } from '@tanstack/react-query';
import { Avatar } from './Avatar';
import { fetchMe } from './api';
import styles from './PeoplePage.module.css';

export function CurrentUserChip() {
  const me = useQuery({ queryKey: ['me'], queryFn: fetchMe });
  if (!me.data) return null;
  return (
    // Keep: the checks read the signed-in user's name from data-testid="current-user".
    <div className={styles.currentUser} data-testid="current-user">
      <span className={styles.signedInAs}>Signed in as</span>
      <Avatar userId={me.data.id} name={me.data.name} size="small" />
      <span className={styles.currentUserName}>{me.data.name}</span>
    </div>
  );
}
