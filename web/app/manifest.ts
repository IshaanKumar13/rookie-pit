import { base } from "@/data/versions";
export const dynamic = "force-static";
export default function manifest() {
  return {
    name: "Rookie Pit",
    short_name: "Rookie Pit",
    start_url: base + "/",
    display: "standalone",
    theme_color: "#304cc0",
    background_color: "#ffffff",
    icons: [192, 512].map((n) => ({
      src: base + "/icon-" + n + ".png",
      sizes: n + "x" + n,
      type: "image/png",
    })),
  };
}
