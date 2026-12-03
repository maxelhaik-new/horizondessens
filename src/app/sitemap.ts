import type { MetadataRoute } from "next";

import { contentUpdatedAt, indexedPagesFor } from "@/lib/seo";
import { site } from "@/lib/site";
import { getServices } from "@/services/get-services";
import { hiddenServicePaths } from "@/services/pages";

/** sitemap.xml : pages indexées (sauf soins masqués) et leurs images. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const hidden = hiddenServicePaths(await getServices());
  return indexedPagesFor(hidden).map((page) => ({
    url: page.path === "/" ? site.url : `${site.url}${page.path}`,
    lastModified: contentUpdatedAt,
    changeFrequency: page.changeFrequency,
    priority: page.priority,
    images: page.images?.map((src) => `${site.url}${src}`),
  }));
}
