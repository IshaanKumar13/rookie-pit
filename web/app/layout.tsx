import localFont from "next/font/local";
import { base } from "@/data/versions";
import Accounts from "@/components/accounts/Accounts";
import Shell from "@/components/Shell";
import "../design/tokens.css";
import "./globals.css";

const sourceSans3 = localFont({
  src: "../design/fonts/SourceSans3.woff2",
  variable: "--source-sans-3",
  weight: "400 700",
  display: "swap",
  fallback: ["Arial", "sans-serif"],
  adjustFontFallback: false,
});
const sourceCodePro = localFont({
  src: "../design/fonts/SourceCodePro.woff2",
  variable: "--source-code-pro",
  weight: "400 700",
  display: "swap",
  fallback: ["Arial", "sans-serif"],
  adjustFontFallback: false,
  preload: false,
});

const title = "Rookie Pit · Java for FRC";
const description =
  "Build Java skills for FIRST Robotics Competition with a virtual robot, hands-on lessons and a browser coding lab.";
const images = [
  {
    url: base + "/preview.png",
    width: 1200,
    height: 630,
    alt: "Rookie Pit. Learn to program an FRC robot in Java with the 6324 practice robot.",
  },
];
export const metadata = {
  title,
  description,
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "https://ishaankumar13.github.io"),
  openGraph: { title, description, images },
  twitter: { card: "summary_large_image", title, description, images },
  icons: {
    icon: [16, 32].map((size) => ({
      url: base + "/icon-" + size + ".png",
      sizes: size + "x" + size,
      type: "image/png",
    })),
    apple: base + "/icon-180.png",
  },
};
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={sourceSans3.variable + " " + sourceCodePro.variable}>
      <body>
        <noscript>Enable JavaScript to run lessons, save progress and explore the robot.</noscript>
        <Accounts>
          <Shell>{children}</Shell>
        </Accounts>
      </body>
    </html>
  );
}
