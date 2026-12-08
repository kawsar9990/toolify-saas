import type { Metadata } from "next";
import ProfilePage from "./Profile";

export const metadata: Metadata = {
title: "Profile | Toolify", 
description:
    "Manage your Toolify profile, update your information, and customize your experience.",  
}

export default function Page(){

return(
<div>
<ProfilePage />
</div>
)
}