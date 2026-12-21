import { redirect } from "next/navigation";

/** Reset links point at `/?reset=<token>` now; keep this path working for any link already sent. */
export default async function ResetPasswordRedirect({ searchParams }: { searchParams: Promise<{ token?: string }> }) {
  const { token } = await searchParams;
  redirect(token ? `/?reset=${encodeURIComponent(token)}` : "/");
}
