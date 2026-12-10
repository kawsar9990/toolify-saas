import type { Metadata } from "next";
import UsageLimitPage from "./UsageLimit";


export const metadata: Metadata = {
title: "Usage Limits | Toolify", 
description:
    "View your usage limits and manage your account settings on Toolify. Monitor your API usage, track your subscription plan, and ensure you stay within your allocated limits.",  
}


export default function page(){

return(
<>
<UsageLimitPage />
</>
)
}



