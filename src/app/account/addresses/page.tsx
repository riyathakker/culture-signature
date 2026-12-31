import { redirect } from "next/navigation";

// Old link: addresses now live on /account.
export default function AddressesRedirect() {
  redirect("/account");
}
