import type { Metadata } from "next";
import { translate as translateTitle } from "@/lib/translate";
import { AccountSidebar } from "@/components/account/AccountSidebar";
import { HomePageContainer } from "@/components/common/HomePageContainer";
import { AccountMobileHeader } from "@/components/account/AccountMobileHeader";

import { translate } from "@/lib/translate";
export const metadata: Metadata = { title: translateTitle("seo.pages.account") };

export default function AccountLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <AccountMobileHeader />
      <HomePageContainer
        label={[{ label: translate("common.myAccount") }]}
        breadcrumbClassName="[@media(display-mode:standalone)]:hidden"
        headerClassName="hidden lg:block [@media(display-mode:standalone)]:hidden [@media(display-mode:standalone)]:py-0 pt-10"
      >
        <div className="flex flex-col lg:flex-row gap-6 lg:gap-18 pt-5">
          <AccountSidebar />
          <div className="flex-1 min-w-0 pt-2 [@media(display-mode:standalone)]:pt-4">
            {children}
          </div>
        </div>
      </HomePageContainer>
    </>
  );
}
