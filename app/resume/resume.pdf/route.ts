// The old portfolio CV was removed for good (owner decision, Sprint 39).
// 410 tells search engines to drop the link.
export function GET() {
  return new Response('This file is no longer available.', {
    status: 410,
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
}
