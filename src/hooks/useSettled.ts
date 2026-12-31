import { useEffect, useState } from "react";

/** True once loading has really finished, so "nothing here" never flashes before the first request starts. */
export function useSettled(isWaiting: boolean): boolean {
  const [settled, setSettled] = useState(false);
  useEffect(() => setSettled(!isWaiting), [isWaiting]);
  return settled && !isWaiting;
}
