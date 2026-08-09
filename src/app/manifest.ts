import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "SIGAP — Smart Helpdesk",
    short_name: "SIGAP",
    description: "Aplikasi ticketing / helpdesk SIGAP",
    start_url: "/",
    display: "standalone",
    background_color: "#ffffff",
    theme_color: "#113056",
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
  };
}
