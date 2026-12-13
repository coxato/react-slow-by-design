import { cached, createFaker, REFERENCE_DATE } from './random';

export interface MailFolder {
  id: 'inbox' | 'updates' | 'promotions' | 'archive';
  name: string;
}

export interface Email {
  id: string;
  folderId: MailFolder['id'];
  fromName: string;
  fromEmail: string;
  subject: string;
  preview: string;
  receivedAt: string;
  read: boolean;
}

export const MAIL_FOLDERS: readonly MailFolder[] = [
  { id: 'inbox', name: 'Inbox' },
  { id: 'updates', name: 'Updates' },
  { id: 'promotions', name: 'Promotions' },
  { id: 'archive', name: 'Archive' },
];

const FOLDER_SIZES: Record<MailFolder['id'], number> = { inbox: 400, updates: 250, promotions: 200, archive: 150 };

/** 1,000 emails in 4 folders, newest first. Read-only: copy them before changing them. */
export function getMailbox(): readonly Email[] {
  return cached('mailbox', () => {
    const faker = createFaker(9202);
    const emails: Email[] = [];
    let next = 1;
    for (const folder of MAIL_FOLDERS) {
      for (let index = 0; index < FOLDER_SIZES[folder.id]; index++) {
        const first = faker.person.firstName();
        const last = faker.person.lastName();
        emails.push({
          id: `e-${next}`,
          folderId: folder.id,
          fromName: `${first} ${last}`,
          fromEmail: faker.internet.email({ firstName: first, lastName: last, provider: 'example.com' }).toLowerCase(),
          subject: faker.company.catchPhrase(),
          preview: faker.hacker.phrase(),
          receivedAt: new Date(REFERENCE_DATE.getTime() - index * 37 * 60_000).toISOString(),
          read: folder.id === 'archive' ? true : faker.datatype.boolean({ probability: 0.6 }),
        });
        next += 1;
      }
    }
    return emails;
  });
}
