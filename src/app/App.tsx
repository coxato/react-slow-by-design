import { Route, Routes } from 'react-router';
import { ExercisePage } from './ExercisePage';
import { HomePage } from './HomePage';
import { NotFound } from './NotFound';

export function App() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/exercises/:id/*" element={<ExercisePage />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
