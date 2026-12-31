import { toast } from "sonner";
import { ApiError } from "@/lib/errors";
import { translate } from "@/lib/translate";

/** Tells people a list could not load, so an empty page doesn't look like there is nothing there. */
export function showLoadError(error: unknown) {
  console.error("Failed to load", error);
  const fallback = translate("errors.loadFailed");
  toast.error(error instanceof ApiError ? error.message : fallback, { id: "load-failed" });
}
