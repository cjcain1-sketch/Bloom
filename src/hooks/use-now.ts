import { useEffect, useState } from 'react';

/** The current time, refreshed regularly, so "due now" and "later today" stay correct while Bloom is open. */
export function useNow(intervalMs = 30_000) {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), intervalMs);
    return () => clearInterval(timer);
  }, [intervalMs]);

  return now;
}
