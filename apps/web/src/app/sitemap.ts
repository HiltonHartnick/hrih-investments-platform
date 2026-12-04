import type { MetadataRoute } from "next";

const baseUrl = "https://hrihinvestments.net.za";

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();
  return [
    { url: baseUrl, lastModified, changeFrequency: "monthly", priority: 1 },
    { url: baseUrl + "/business-consulting", lastModified, changeFrequency: "monthly", priority: 0.9 },
    { url: baseUrl + "/csi", lastModified, changeFrequency: "monthly", priority: 0.8 }
  ];
}
