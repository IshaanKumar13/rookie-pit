import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Rookie Pit · FRC Robot Explorer",
  description:
    "Inspect a 3D competition robot, simulate swerve and CAN faults, and learn FRC engineering and WPILib Java.",
};
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
