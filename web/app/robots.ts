import type { MetadataRoute } from "next";
export default function robots(): MetadataRoute.Robots {return {rules:{userAgent:"*",allow:["/", "/blog/"],disallow:["/admin/", "/api/", "/account/", "/order/", "/projects/"]},sitemap:"https://platelabstudio.com/sitemap.xml"};}
