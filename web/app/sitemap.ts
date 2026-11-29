import type { MetadataRoute } from "next";
export default function sitemap(): MetadataRoute.Sitemap {return ["", "/blog", "/blog/lab-update-november-2026"].map(path=>({url:`https://platelabstudio.com${path}`}));}
