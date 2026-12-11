import { useState } from 'react';
import { useRenderTracker } from '@shared/perf';
import { Button } from '@shared/ui';

// TODO: replace with a realistic screen that is slow for a real reason.
// No comments that hint at the fix. Do mark every line the checks or the HUD
// rely on with a `// Keep: <why>` comment (npm test enforces it).

function ExpensiveList() {
  // Keep: the HUD and the checks count this component's renders.
  useRenderTracker('ExpensiveList');
  return (
    <ul>
      {Array.from({ length: 500 }, (_, index) => (
        <li key={index}>Item {index + 1}</li>
      ))}
    </ul>
  );
}

// Keep: the app and the checks load the exercise from this default export.
export default function Exercise() {
  const [count, setCount] = useState(0);
  return (
    <div>
      <Button onClick={() => setCount(count + 1)}>Do the thing</Button>
      <p>Clicked {count} times</p>
      <ExpensiveList />
    </div>
  );
}
