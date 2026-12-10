import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Toolify | Fast & Smart Online Tools Workspace",
    short_name: "Toolify",
    description:
      "Unlock a premium workspace of advanced online utilities, smart calculators, and precision tools.",
    start_url: "/",
    display: "standalone",
    background_color: "#ffffff",
    theme_color: "#0f172a",
    icons: [
      {
        src: "/og-image.png",
        sizes: "1200x630",
        type: "image/png",
      },
    ],
  };
}