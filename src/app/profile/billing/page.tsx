import type { Metadata } from "next";
import BillingPage from "./Billing";


export const metadata: Metadata = {
title: "Billing | Toolify", 
description:
    "Manage your billing information and subscription plan on Toolify.",  
}


export default function page(){

return(
<>
<BillingPage />
</>
)
}



