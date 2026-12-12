import type { MetadataRoute } from "next";
import { createClient } from "@supabase/supabase-js";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = "https://toolify-saas.netlify.app";

  const staticPaths = [
    { path: "", changeFrequency: "daily" as const, priority: 1 },
    { path: "/about", changeFrequency: "monthly" as const, priority: 0.6 },
    { path: "/contact", changeFrequency: "monthly" as const, priority: 0.6 },
    { path: "/all-tools", changeFrequency: "weekly" as const, priority: 0.8 },
    { path: "/faq", changeFrequency: "monthly" as const, priority: 0.6 },
    { path: "/help-center", changeFrequency: "monthly" as const, priority: 0.6 },
    { path: "/terms-services", changeFrequency: "monthly" as const, priority: 0.5 },
    { path: "/privacy-policy", changeFrequency: "monthly" as const, priority: 0.5 },
  ];

  const staticPages: MetadataRoute.Sitemap = staticPaths.map((item) => ({
    url: `${baseUrl}${item.path}`,
    lastModified: new Date(),
    changeFrequency: item.changeFrequency,
    priority: item.priority,
  }));

  let dynamicPages: MetadataRoute.Sitemap = [];

  try {
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

    if (supabaseUrl && supabaseKey) {
      const supabase = createClient(supabaseUrl, supabaseKey);

      const { data: tools, error } = await supabase
        .from("tools")
        .select("slug, updated_at");

      if (error) {
        console.error("Supabase query error in sitemap:", error.message);
      } else if (tools && tools.length > 0) {
        dynamicPages = tools
          .filter((tool) => Boolean(tool.slug))
          .map((tool) => ({
            url: `${baseUrl}/tools/${tool.slug}`,
            lastModified: tool.updated_at ? new Date(tool.updated_at) : new Date(),
            changeFrequency: "weekly" as const,
            priority: 0.8,
          }));
      }
    } else {
      console.warn("Missing Supabase environment variables during sitemap generation.");
    }
  } catch (error) {
    console.error("Sitemap Supabase fetch error:", error);
  }

  return [...staticPages, ...dynamicPages];
}