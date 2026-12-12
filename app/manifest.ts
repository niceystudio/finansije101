import type { MetadataRoute } from "next";

// Ikonice za Android početni ekran i Google; iste kao Instagram profilna (F101).
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Finansije101",
    short_name: "Finansije101",
    description: "Finansijska pismenost za svakoga",
    start_url: "/",
    display: "browser",
    background_color: "#16191f",
    theme_color: "#16191f",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
