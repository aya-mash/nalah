import { useState, useCallback, useRef } from 'react';

/**
 * Hook for rate limiting function calls (e.g., form submissions)
 * @param minInterval Minimum time between calls in milliseconds
 * @returns [isRateLimited, checkRateLimit] tuple
 */
export function useRateLimit(minInterval: number = 3000): [boolean, () => boolean] {
  const [isRateLimited, setIsRateLimited] = useState(false);
  const lastCallTimeRef = useRef<number>(0);

  const checkRateLimit = useCallback(() => {
    const now = Date.now();
    const timeSinceLastCall = now - lastCallTimeRef.current;

    if (timeSinceLastCall < minInterval) {
      setIsRateLimited(true);
      return false; // Rate limited
    }

    lastCallTimeRef.current = now;
    setIsRateLimited(false);
    return true; // Not rate limited, allow action
  }, [minInterval]);

  return [isRateLimited, checkRateLimit];
}
