import type { Metadata } from "next";
import MembershipPage from "./Membership";


export const metadata: Metadata = {
title: "Membership | Toolify", 
description:
    "Manage your membership status and subscription plan on Toolify.",  
}


export default function page(){

return(
<>
<MembershipPage />
</>
)
}



