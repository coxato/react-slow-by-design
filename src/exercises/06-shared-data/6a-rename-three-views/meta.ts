import { defineExercise } from '@shared/exercise';

export default defineExercise({
  id: '6a',
  module: 6,
  slug: 'rename-three-views',
  title: 'Rename a user, three views disagree',
  summary: 'You save a new name in a profile, and the list and the header keep showing the old one.',
  tryIt: 'Pick yourself (the first person) in the list, change **Name** and click **Save changes**. Compare the profile, the list and **Signed in as** at the top. Watch **Requests** in the HUD.',
  difficulty: 'intermediate',
  minutes: 40,
  tags: ['shared-data', 'cache', 'tanstack-query'],
  verification: 'automated',
  helpfulToKnow: ['4a', '5a'],
  api: { latencyMs: [200, 600], errorRate: 0 },
  translations: {
    es: {
      title: 'Cambias un nombre y tres vistas no se ponen de acuerdo',
      summary: 'Guardas un nombre nuevo en un perfil, y la lista y la cabecera siguen mostrando el antiguo.',
      tryIt: 'Elígete a ti (la primera persona) en la lista, cambia **Name** y pulsa **Save changes**. Compara el perfil, la lista y **Signed in as** arriba. Mira **Peticiones** en el HUD.',
    },
  },
});
