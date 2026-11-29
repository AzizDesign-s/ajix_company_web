'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog } from '@/components/ui/dialog';

interface DialogDemoProps {
  openLabel: string;
  title: string;
  body: string;
}

export function DialogDemo({ openLabel, title, body }: DialogDemoProps) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button variant="surface" size="md" data-testid="dialog-open" onClick={() => setOpen(true)}>
        {openLabel}
      </Button>
      <Dialog open={open} onClose={() => setOpen(false)} title={title}>
        <p className="text-muted mt-4 text-sm leading-relaxed">{body}</p>
      </Dialog>
    </>
  );
}
