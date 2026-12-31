import { BREAKER_COOLDOWN_MS, BREAKER_MAX_FAILURES } from "@/constants/constants";

/** A service that is down or too slow to wait for. */
export class ServiceUnavailableError extends Error {}

const services = new Map<string, { failures: number; openUntil: number }>();

/** Stops calling a failing service for a short while, so people get an answer at once instead of waiting. */
export async function withBreaker<T>(name: string, run: () => Promise<T>, isFailure: (error: unknown) => boolean = () => true): Promise<T> {
  const service = services.get(name) ?? { failures: 0, openUntil: 0 };
  services.set(name, service);
  if (Date.now() < service.openUntil) throw new ServiceUnavailableError(`${name} is paused after repeated failures`);

  try {
    const result = await run();
    service.failures = 0;
    return result;
  } catch (error) {
    if (!isFailure(error)) service.failures = 0;
    // The count is kept after the pause, so one more failure pauses it again.
    else if (++service.failures >= BREAKER_MAX_FAILURES) service.openUntil = Date.now() + BREAKER_COOLDOWN_MS;
    throw error;
  }
}

export function withTimeout<T>(promise: Promise<T>, ms: number, name: string): Promise<T> {
  let timer: ReturnType<typeof setTimeout>;
  const timeout = new Promise<never>((_, reject) => {
    timer = setTimeout(() => reject(new ServiceUnavailableError(`${name} took longer than ${ms}ms`)), ms);
  });
  return Promise.race([promise, timeout]).finally(() => clearTimeout(timer));
}
