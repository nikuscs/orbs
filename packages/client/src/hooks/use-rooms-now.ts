import { useEffect, useState } from 'react';

export function useRoomsNow(): Date {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const tomorrow = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1).getTime();
    const timer = setTimeout(() => setNow(new Date()), tomorrow - now.getTime());

    return () => clearTimeout(timer);
  }, [now]);

  return now;
}
