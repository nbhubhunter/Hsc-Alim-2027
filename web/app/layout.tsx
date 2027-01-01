import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "HSC/Alim 2027 | তথ্য, ফলাফল ও প্রস্তুতি",
    template: "%s | HSC/Alim 2027"
  },
  description: "HSC ও Alim 2027-এর বাংলা ও ইংরেজি তথ্য, নোটিস, প্রস্তুতির সরঞ্জাম এবং ফলাফল সংক্রান্ত অফিসিয়াল উৎস।",
  applicationName: "HSC/Alim 2027",
  robots: { index: true, follow: true }
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#f7f7fc"
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="bn">
      <body>{children}</body>
    </html>
  );
}
