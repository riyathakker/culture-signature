import { ShippingForm } from "@/components/checkout/ShippingForm";
import { CheckoutSummary } from "@/components/checkout/CheckoutSummary";
import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { HomePageContainer } from "@/components/common/HomePageContainer";
import { ROUTES } from "@/constants/routes";

import { translate } from "@/lib/translate";
export default async function CheckoutPage() {
  const session = await auth();

  if (!session?.user) {
    redirect(ROUTES.SHOPPING_BAG);
  }

  if ((session.user as any).role === "ADMIN") {
    redirect(ROUTES.ADMIN.DASHBOARD);
  }

  return (
    <HomePageContainer label={[{ label: translate("cart.page.title"), href: ROUTES.SHOPPING_BAG }, { label: translate("cart.checkout.title") }]}>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        <div className="lg:col-span-2 lg:sticky lg:top-32 lg:self-start rounded-xl border border-border/10 bg-secondary/30 shadow-luxury p-6 md:p-8">
          <ShippingForm />
        </div>

        {/* Sidebar Summary */}
        <div className="lg:col-span-1">
          <CheckoutSummary />
        </div>
      </div>
    </HomePageContainer>
  );
}
