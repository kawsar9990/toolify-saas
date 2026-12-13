import type { Metadata } from "next";
import { DownloadsPageContent } from "./DownloadsPageContent";

export const metadata: Metadata = {
title: "Downloads & Install App | Toolify", 
description:
    "Install the Toolify web app on your device and manage your available downloads from Toolify.",  
}


export default function page(){
return(
<>
<DownloadsPageContent />
</>
)
}



