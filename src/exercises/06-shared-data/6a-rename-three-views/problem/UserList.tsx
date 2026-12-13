import { useQuery } from '@tanstack/react-query';
import { Badge, Spinner } from '@shared/ui';
import { Avatar } from './Avatar';
import { fetchUsers, type UserFilters } from './api';
import styles from './PeoplePage.module.css';

interface UserListProps {
  filters: UserFilters;
  selectedUserId: string | null;
  onSelect: (userId: string) => void;
}

export function UserList({ filters, selectedUserId, onSelect }: UserListProps) {
  const users = useQuery({ queryKey: ['users', 'list', filters], queryFn: () => fetchUsers(filters) });

  if (!users.data) {
    return users.isError ? (
      <p role="alert">Could not load people.</p>
    ) : (
      <div className={styles.center}>
        <Spinner size="large" label="Loading people" />
      </div>
    );
  }

  return (
    <>
      <p className={styles.count}>{users.data.total} people</p>
      <ul className={styles.list}>
        {users.data.items.map((user) => (
          <li key={user.id}>
            {/* Keep: the checks open a person with data-testid="user-row" and data-user-id, and read the name in it. */}
            <button
              data-testid="user-row"
              data-user-id={user.id}
              type="button"
              className={styles.row}
              aria-current={user.id === selectedUserId ? 'true' : undefined}
              onClick={() => onSelect(user.id)}
            >
              <Avatar userId={user.id} name={user.name} />
              <span className={styles.rowText}>
                <span className={styles.rowName}>{user.name}</span>
                <span className={styles.rowTitle}>{user.title}</span>
              </span>
              <Badge>{user.team}</Badge>
              {user.active ? null : <Badge tone="warning">Inactive</Badge>}
            </button>
          </li>
        ))}
      </ul>
    </>
  );
}
