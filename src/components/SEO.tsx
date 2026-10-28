import { useEffect } from "react";
import { useLocation } from "react-router-dom";

const SITE_ORIGIN = "https://www.spaceforge.in";
const DEFAULT_OG_IMAGE =
  "https://pub-bb2e103a32db4e198524a2e9ed8f35b4.r2.dev/0706ad2c-ddac-4a37-bfc3-8f2c52033b30/id-preview-27a706df--11d0c72b-5c51-45e7-8392-9e812c34445d.lovable.app-1771178290967.png";

interface SEOProps {
  title?: string;
  description?: string;
  canonicalPath?: string; // override; otherwise current path
  noindex?: boolean;
  ogImage?: string;
}

const upsertMeta = (selector: string, attrs: Record<string, string>) => {
  let el = document.head.querySelector(selector) as HTMLMetaElement | HTMLLinkElement | null;
  if (!el) {
    const tag = selector.startsWith("link") ? "link" : "meta";
    el = document.createElement(tag) as HTMLMetaElement | HTMLLinkElement;
    document.head.appendChild(el);
  }
  Object.entries(attrs).forEach(([k, v]) => el!.setAttribute(k, v));
};

export const SEO = ({ title, description, canonicalPath, noindex, ogImage }: SEOProps) => {
  const location = useLocation();

  useEffect(() => {
    // Build clean canonical URL (strip query/hash, normalise trailing slash for root only)
    const rawPath = canonicalPath ?? location.pathname;
    const path = rawPath === "/" ? "/" : rawPath.replace(/\/+$/, "");
    const canonicalUrl = `${SITE_ORIGIN}${path}`;

    if (title) document.title = title;

    if (description) {
      upsertMeta('meta[name="description"]', { name: "description", content: description });
      upsertMeta('meta[property="og:description"]', { property: "og:description", content: description });
      upsertMeta('meta[name="twitter:description"]', { name: "twitter:description", content: description });
    }

    if (title) {
      upsertMeta('meta[property="og:title"]', { property: "og:title", content: title });
      upsertMeta('meta[name="twitter:title"]', { name: "twitter:title", content: title });
    }

    upsertMeta('link[rel="canonical"]', { rel: "canonical", href: canonicalUrl });
    upsertMeta('meta[property="og:url"]', { property: "og:url", content: canonicalUrl });

    upsertMeta('meta[name="robots"]', {
      name: "robots",
      content: noindex
        ? "noindex, nofollow"
        : "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1",
    });

    // Reset to the sitewide image so a page-specific photo never leaks to the next route.
    const image = ogImage ?? DEFAULT_OG_IMAGE;
    upsertMeta('meta[property="og:image"]', { property: "og:image", content: image });
    upsertMeta('meta[name="twitter:image"]', { name: "twitter:image", content: image });
  }, [location.pathname, title, description, canonicalPath, noindex, ogImage]);

  return null;
};

export default SEO;
