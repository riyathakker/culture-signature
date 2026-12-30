import type { Metadata } from "next";
import { translate as translateTitle } from "@/lib/translate";
import { AdminSidebar } from "@/components/admin/AdminSidebar";
import { AccountMobileHeader } from "@/components/account/AccountMobileHeader";

export const metadata: Metadata = { title: translateTitle("seo.pages.admin") };

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="admin-panel bg-[#fcfcfc] min-h-screen overflow-x-hidden">
      <AdminSidebar />
      <div className="lg:ml-64 flex flex-col min-h-screen [overflow-x:clip]">
        <AccountMobileHeader alwaysShowOnMobile />
        <main className="flex-1 p-4 md:p-8 pb-28 lg:pb-8 overflow-x-hidden w-full min-w-0">
          {children}
        </main>
      </div>
    </div>
  );
}
