import type { Metadata } from "next";
import SupportPage from "./SupportPage"

export const metadata: Metadata = {
title: "Support | Toolify", 
description:
    "Get help and support for your Toolify account.",  
}


export default function page(){

return(
<>
<SupportPage />
</>
)
}





