import { redirect } from "next/navigation";

// Old link: settings now live on /account.
export default function SettingsRedirect() {
  redirect("/account");
}
