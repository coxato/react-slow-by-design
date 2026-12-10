import { Route, Routes } from 'react-router';
import { ExercisePage } from './ExercisePage';
import { HomePage } from './HomePage';
import { NotFound } from './NotFound';
import { IS_ONLINE_DEMO } from './onlineDemo';
import { OnlineDemoBanner } from './OnlineDemoBanner';

export function App() {
  return (
    <>
      {IS_ONLINE_DEMO ? <OnlineDemoBanner /> : null}
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/exercises/:id/*" element={<ExercisePage />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </>
  );
}
