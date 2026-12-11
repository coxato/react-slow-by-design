import { useState } from 'react';
import { useRenderTracker } from '@shared/perf';
import { Button } from '@shared/ui';

// A full copy of the fixed exercise. Never import from ../../problem.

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

function Counter() {
  const [count, setCount] = useState(0);
  return (
    <>
      <Button onClick={() => setCount(count + 1)}>Do the thing</Button>
      <p>Clicked {count} times</p>
    </>
  );
}

// Keep: the app and the checks load the exercise from this default export.
export default function Exercise() {
  return (
    <div>
      <Counter />
      <ExpensiveList />
    </div>
  );
}
