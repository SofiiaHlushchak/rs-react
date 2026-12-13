import { useState } from 'react';

export function CrashTestButton() {
  const [shouldCrash, setShouldCrash] = useState(false);

  if (shouldCrash) {
    throw new Error('Test error from the Error Boundary demo button');
  }

  return (
    <button type="button" className="button-secondary" onClick={() => setShouldCrash(true)}>
      Trigger test error
    </button>
  );
}
