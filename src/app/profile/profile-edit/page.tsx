import type { Metadata } from "next";
import EditProfilePage from "./ProfileEdit";

export const metadata: Metadata = {
title: "Profile Edit | Toolify", 
description:
    "Edit your profile information and manage your account settings.",  
}


export default function Page(){

return(
<div>
<EditProfilePage />
</div>
)
}