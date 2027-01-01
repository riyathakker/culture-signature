"use client";

import { useEffect, useSyncExternalStore } from "react";
import Script from "next/script";
import { usePathname } from "next/navigation";
import { resumeTracking, stopTracking } from "@/lib/analytics";

const subscribe = () => () => {};
const isRemoteHost = () => !/^(localhost|127\.0\.0\.1)$/.test(window.location.hostname);

interface AnalyticsScriptsProps {
  clarityId?: string;
  gaId?: string;
}

export function AnalyticsScripts({ clarityId, gaId }: AnalyticsScriptsProps) {
  const isLive = useSyncExternalStore(subscribe, isRemoteHost, () => false);
  const pathname = usePathname();
  const isAdmin = pathname.startsWith("/admin");

  useEffect(() => {
    if (isAdmin) stopTracking(gaId);
    else resumeTracking(gaId);
  }, [isAdmin, gaId]);

  if (isAdmin || !isLive) return null;

  return (
    <>
      {clarityId && (
        <Script id="clarity-script" strategy="afterInteractive">
          {`(function(c,l,a,r,i,t,y){c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);})(window,document,"clarity","script","${clarityId}");`}
        </Script>
      )}
      {gaId && (
        <>
          <Script src={`https://www.googletagmanager.com/gtag/js?id=${gaId}`} strategy="afterInteractive" />
          <Script id="ga" strategy="afterInteractive">
            {`window.dataLayer=window.dataLayer||[];window.gtag=function(){window.dataLayer.push(arguments)};gtag('js',new Date());gtag('config','${gaId}');`}
          </Script>
        </>
      )}
    </>
  );
}
