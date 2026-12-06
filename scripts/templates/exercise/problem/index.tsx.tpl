import { useState } from 'react';
import { useRenderTracker } from '@shared/perf';
import { Button } from '@shared/ui';

// TODO: replace with a realistic screen that is slow for a real reason.
// No comments that hint at the fix.

function ExpensiveList() {
  useRenderTracker('ExpensiveList');
  return (
    <ul>
      {Array.from({ length: 500 }, (_, index) => (
        <li key={index}>Item {index + 1}</li>
      ))}
    </ul>
  );
}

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
