import type { Metadata } from "next";
import ManualCheckoutPage from "./Checkout"


export const metadata: Metadata = {
  title: "Membership Checkout | Toolify",
  description:
    "Complete your membership checkout, choose your subscription plan, and unlock premium features on Toolify.",
};

export default function page(){

return(
<>
<ManualCheckoutPage />
</>
)
}