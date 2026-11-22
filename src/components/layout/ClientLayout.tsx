"use client";

import { Suspense } from "react";
import { useLayout } from "@/context/LayoutContext";
import Header from "@/components/common/Header/Header";
import Footer from "@/components/common/Footer/Footer";
import ScrollToTop from "../Scroll/ScrollToTop";


function ClientLayoutContent({ children }: {children: React.ReactNode}) {

const { hideLayout } = useLayout();

return(
<>
<ScrollToTop />
{!hideLayout && <Header />}
<main>{children}</main>
{!hideLayout && <Footer />}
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