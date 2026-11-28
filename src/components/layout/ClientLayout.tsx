"use client";

import { Suspense } from "react";
import { usePathname } from "next/navigation";
import Header from "@/components/common/Header/Header";
import Footer from "@/components/common/Footer/Footer";
import ScrollToTop from "../Scroll/ScrollToTop";


function ClientLayoutContent({ children }: {children: React.ReactNode}) {
const pathname = usePathname();

return(
<>
<ScrollToTop />
<Header />
<main key={pathname}>{children}</main>
<Footer />
</>
)
}


export default function ClientLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={null}>
      <ClientLayoutContent>{children}</ClientLayoutContent>
    </Suspense>
  );
}