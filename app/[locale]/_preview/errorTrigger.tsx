'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';

// Breaks the preview page on purpose, so the error page can be checked.
export function ErrorTrigger({ label }: { label: string }) {
  const [failed, setFailed] = useState(false);
  if (failed) throw new Error('Error page preview');

  return (
    <Button variant="surface" size="md" onClick={() => setFailed(true)}>
      {label}
    </Button>
  );
}
