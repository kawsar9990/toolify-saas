import type { Metadata } from "next";
import HistoryPage from "./HistoryPage";

export const metadata: Metadata = {
title: "History | Toolify", 
description:
    "View your activity history and manage your account settings.",  
}


export default function Page(){

return(
<div>
<HistoryPage />
</div>
)
}