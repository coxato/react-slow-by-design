import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useState, type FormEvent } from 'react';
import { Button, Input } from '@shared/ui';
import { updateUser, type User, type UserChanges, type UserPage } from './api';
import { meKey, userKeys } from './queries';
import styles from './PeoplePage.module.css';

export function ProfileForm({ user }: { user: User }) {
  const queryClient = useQueryClient();
  const [name, setName] = useState(user.name);
  const [title, setTitle] = useState(user.title);

  const save = useMutation({
    mutationFn: (changes: UserChanges) => updateUser(user.id, changes),
    // The server answers with the updated user: write it everywhere that user is cached.
    onSuccess: (updated) => {
      queryClient.setQueryData(userKeys.detail(updated.id), updated);
      // Every cached list, whatever its filters (on screen or not).
      queryClient.setQueriesData<UserPage>({ queryKey: userKeys.lists() }, (page) =>
        page ? { ...page, items: page.items.map((item) => (item.id === updated.id ? updated : item)) } : page,
      );
      queryClient.setQueryData<User>(meKey, (me) => (me?.id === updated.id ? updated : me));
    },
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
