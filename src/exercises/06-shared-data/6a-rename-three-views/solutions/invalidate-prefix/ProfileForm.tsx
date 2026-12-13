import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useState, type FormEvent } from 'react';
import { Button, Input } from '@shared/ui';
import { updateUser, type User, type UserChanges } from './api';
import { meKey, userKeys } from './queries';
import styles from './PeoplePage.module.css';

export function ProfileForm({ user }: { user: User }) {
  const queryClient = useQueryClient();
  const [name, setName] = useState(user.name);
  const [title, setTitle] = useState(user.title);

  const save = useMutation({
    mutationFn: (changes: UserChanges) => updateUser(user.id, changes),
    // Mark every people query and "me" as stale. Queries on screen refetch now;
    // the others (like a list for another team) refetch when they show again.
    // Returning the promise keeps the form "Saving…" until the fresh data is in.
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: userKeys.all }),
        queryClient.invalidateQueries({ queryKey: meKey }),
      ]),
  });

  const changed = name.trim() !== user.name || title.trim() !== user.title;
  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!name.trim() || !changed) return;
    save.mutate({ name: name.trim(), title: title.trim() });
  };
  const handleCancel = () => {
    setName(user.name);
    setTitle(user.title);
    save.reset();
  };

  return (
    <form className={styles.form} onSubmit={handleSubmit} aria-labelledby="edit-profile-title">
      <h4 id="edit-profile-title" className={styles.formTitle}>
        Edit profile
      </h4>
      {/* Keep: the checks type into the "Name" field and press "Save changes". */}
      <div className={styles.formFields}>
        <Input label="Name" value={name} onChange={(event) => setName(event.target.value)} required />
        <Input label="Job title" value={title} onChange={(event) => setTitle(event.target.value)} />
      </div>
      <div className={styles.formActions}>
        <Button type="submit" variant="primary" disabled={!changed || !name.trim() || save.isPending}>
          {save.isPending ? 'Saving…' : 'Save changes'}
        </Button>
        <Button onClick={handleCancel} disabled={!changed || save.isPending}>
          Cancel
        </Button>
        <span role="status" className={styles.formStatus}>
          {save.isSuccess && !changed ? 'Saved ✓' : save.isError ? 'Could not save. Try again.' : ''}
        </span>
      </div>
    </form>
  );
}
