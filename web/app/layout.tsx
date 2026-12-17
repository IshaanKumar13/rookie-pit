import { base } from "@/data/versions";
import Shell from "@/components/Shell";
import "./globals.css";
const title = "Rookie Pit · Java for FRC";
const description =
  "Build Java skills for FIRST Robotics Competition with a virtual robot, hands-on lessons and a browser coding lab.";
const images = [base + "/preview.png"];
export const metadata = {
  title,
  description,
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "https://ishaankumar13.github.io"),
  openGraph: { title, description, images },
  twitter: { card: "summary_large_image", title, description, images },
  icons: { icon: base + "/icon-32.png", apple: base + "/icon-180.png" },
};
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <noscript>Enable JavaScript to run lessons, save progress and explore the robot.</noscript>
        <Shell>{children}</Shell>
      </body>
    </html>
  );
}
