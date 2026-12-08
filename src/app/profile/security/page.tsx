import type { Metadata } from "next";
import SecurityPage from "./security";

export const metadata: Metadata = {
title: "Security | Toolify", 
description:
    "Manage your account security settings, including password changes, two-factor authentication, and login activity.",  
}


export default function page(){
return(
<>
<SecurityPage />
</>
)
}


