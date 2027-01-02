import type { Lang } from "@/lib/types";

const WORDMARK: Record<Lang, Record<"dark" | "light", string>> = {
  ar: {
    dark: "/brand/marsad-header-dark.png",
    light: "/brand/marsad-header-light.png",
  },
  en: {
    dark: "/brand/marsad-latin-header-dark.png",
    light: "/brand/marsad-latin-header-light.png",
  },
};

const MARK: Record<Lang, Record<"dark" | "light", string>> = {
  ar: {
    dark: "/brand/marsad-mark-dark.png",
    light: "/brand/marsad-mark-light.png",
  },
  en: {
    dark: "/brand/marsad-mark-latin-dark.png",
    light: "/brand/marsad-mark-latin-light.png",
  },
};

/*
  Brand lockup. The dark and light files are not interchangeable: the lime used on
  dark is invisible on a light background, so the light files carry a darker lime.
  The wordmark needs at least 120px of width, so the narrow header uses the mark.
*/
export default function Brand({
  lang,
  theme,
  variant,
  alt,
}: {
  lang: Lang;
  theme: "dark" | "light";
  variant: "wordmark" | "mark";
  alt: string;
}) {
  const src = (variant === "wordmark" ? WORDMARK : MARK)[lang][theme];
  return <img className={`brandimg ${variant}`} src={src} alt={alt} />;
}
