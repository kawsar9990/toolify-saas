import type { Metadata } from "next";
import ManageAccountView from "./ManageAccountView";

export const metadata: Metadata = {
title: "Manage Account | Toolify", 
description:
    "Manage your account settings, update personal information, and customize your preferences on Toolify.",  
}


export default function Page(){

return(
<div>
    <ManageAccountView />
</div>
)
}