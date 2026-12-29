import localFont from "next/font/local";

export const inter = localFont({
  src: [
    { path: "../../public/fonts/inter-latin-400-normal.woff2", weight: "400", style: "normal" },
    { path: "../../public/fonts/inter-latin-500-normal.woff2", weight: "500", style: "normal" },
    { path: "../../public/fonts/inter-latin-600-normal.woff2", weight: "600", style: "normal" },
    { path: "../../public/fonts/inter-latin-700-normal.woff2", weight: "700", style: "normal" },
  ],
  variable: "--font-inter",
  display: "swap",
});

export const tinos = localFont({
  src: [
    { path: "../../public/fonts/tinos-latin-400-normal.woff2", weight: "400", style: "normal" },
    { path: "../../public/fonts/tinos-latin-700-normal.woff2", weight: "700", style: "normal" },
  ],
  variable: "--font-tinos",
  display: "swap",
});

export const notoSansBengali = localFont({
  src: [
    { path: "../../public/fonts/noto-sans-bengali-bengali-400-normal.woff2", weight: "400", style: "normal" },
    { path: "../../public/fonts/noto-sans-bengali-latin-400-normal.woff2", weight: "400", style: "normal" },
    { path: "../../public/fonts/noto-sans-bengali-bengali-500-normal.woff2", weight: "500", style: "normal" },
    { path: "../../public/fonts/noto-sans-bengali-latin-500-normal.woff2", weight: "500", style: "normal" },
    { path: "../../public/fonts/noto-sans-bengali-bengali-600-normal.woff2", weight: "600", style: "normal" },
    { path: "../../public/fonts/noto-sans-bengali-latin-600-normal.woff2", weight: "600", style: "normal" },
    { path: "../../public/fonts/noto-sans-bengali-bengali-700-normal.woff2", weight: "700", style: "normal" },
    { path: "../../public/fonts/noto-sans-bengali-latin-700-normal.woff2", weight: "700", style: "normal" },
  ],
  variable: "--font-noto-sans-bengali",
  display: "swap",
});

export const notoSerifBengali = localFont({
  src: [
    { path: "../../public/fonts/noto-serif-bengali-bengali-400-normal.woff2", weight: "400", style: "normal" },
    { path: "../../public/fonts/noto-serif-bengali-latin-400-normal.woff2", weight: "400", style: "normal" },
    { path: "../../public/fonts/noto-serif-bengali-bengali-500-normal.woff2", weight: "500", style: "normal" },
    { path: "../../public/fonts/noto-serif-bengali-latin-500-normal.woff2", weight: "500", style: "normal" },
    { path: "../../public/fonts/noto-serif-bengali-bengali-600-normal.woff2", weight: "600", style: "normal" },
    { path: "../../public/fonts/noto-serif-bengali-latin-600-normal.woff2", weight: "600", style: "normal" },
    { path: "../../public/fonts/noto-serif-bengali-bengali-700-normal.woff2", weight: "700", style: "normal" },
    { path: "../../public/fonts/noto-serif-bengali-latin-700-normal.woff2", weight: "700", style: "normal" },
  ],
  variable: "--font-noto-serif-bengali",
  display: "swap",
});

export const hindSiliguri = localFont({
  src: [
    { path: "../../public/fonts/hind-siliguri-bengali-400-normal.woff2", weight: "400", style: "normal" },
    { path: "../../public/fonts/hind-siliguri-latin-400-normal.woff2", weight: "400", style: "normal" },
    { path: "../../public/fonts/hind-siliguri-bengali-500-normal.woff2", weight: "500", style: "normal" },
    { path: "../../public/fonts/hind-siliguri-latin-500-normal.woff2", weight: "500", style: "normal" },
    { path: "../../public/fonts/hind-siliguri-bengali-600-normal.woff2", weight: "600", style: "normal" },
    { path: "../../public/fonts/hind-siliguri-latin-600-normal.woff2", weight: "600", style: "normal" },
    { path: "../../public/fonts/hind-siliguri-bengali-700-normal.woff2", weight: "700", style: "normal" },
    { path: "../../public/fonts/hind-siliguri-latin-700-normal.woff2", weight: "700", style: "normal" },
  ],
  variable: "--font-hind-siliguri",
  display: "swap",
});

export const fontVariablesClass = [
  inter.variable,
  tinos.variable,
  notoSansBengali.variable,
  notoSerifBengali.variable,
  hindSiliguri.variable,
].join(" ");
