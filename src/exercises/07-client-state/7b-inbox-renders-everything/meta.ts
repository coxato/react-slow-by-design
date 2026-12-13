import { defineExercise } from '@shared/exercise';

export default defineExercise({
  id: '7b',
  module: 7,
  slug: 'inbox-renders-everything',
  title: 'Selecting a message re-renders the whole inbox',
  summary: 'The mail store is already organized by id, yet ticking one checkbox renders all 400 messages and the folder list.',
  tryIt: 'Tick a few checkboxes and open a message. In the HUD, watch `MessageRow` and `FolderList` under **Render commits**. Then open the browser console.',
  difficulty: 'intermediate',
  minutes: 45,
  tags: ['client-state', 're-renders', 'redux-toolkit', 'zustand'],
  verification: 'automated',
  helpfulToKnow: ['7a'],
  // No requests: the mailbox is client state.
  api: { latencyMs: 0, errorRate: 0 },
  translations: {
    es: {
      title: 'Seleccionar un mensaje vuelve a renderizar toda la bandeja',
      summary: 'El store del correo ya está organizado por id, y aun así marcar una casilla renderiza los 400 mensajes y la lista de carpetas.',
      tryIt: 'Marca unas cuantas casillas y abre un mensaje. En el HUD, mira `MessageRow` y `FolderList` en **Commits de render**. Después abre la consola del navegador.',
    },
  },
});
