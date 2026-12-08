import type { Metadata } from "next";
import ProfilePage from "../Profile";

export const metadata: Metadata = {
title: "Profile | Toolify", 
description:
    "View your profile information and manage your account settings.",  
}


export default function Page(){

return(
<div>
<ProfilePage />
</div>
)
}