/** Test/QA helper: `?static=1` renders every animated section in its final state. */
export function isStaticPreview(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return new URLSearchParams(window.location.search).get('static') === '1';
  } catch {
    return false;
  }
}
