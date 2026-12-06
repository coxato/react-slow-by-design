import { cached, createFaker } from './random';

export interface ArticleSection {
  id: string;
  heading: string;
  paragraphs: string[];
}

export interface Article {
  title: string;
  author: string;
  sections: ArticleSection[];
}

/** A long article with 40 sections. Read-only. */
export function getArticle(): Article {
  return cached('article', () => {
    const faker = createFaker(7001);
    return {
      title: 'A field guide to building fast interfaces',
      author: faker.person.fullName(),
      sections: Array.from({ length: 40 }, (_, index) => ({
        id: `section-${index + 1}`,
        heading: faker.company.catchPhrase(),
        paragraphs: Array.from({ length: faker.number.int({ min: 3, max: 6 }) }, () =>
          faker.helpers.multiple(() => faker.hacker.phrase(), { count: { min: 3, max: 6 } }).join(' '),
        ),
      })),
    };
  });
}
