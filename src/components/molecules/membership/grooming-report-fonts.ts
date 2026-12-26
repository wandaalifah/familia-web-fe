import { Lora, Plus_Jakarta_Sans } from "next/font/google";

// Only the report dialog uses these, so they are not preloaded with the page
const reportSerif = Lora({
  variable: "--font-report-serif",
  subsets: ["latin"],
  preload: false,
});

const reportSans = Plus_Jakarta_Sans({
  variable: "--font-report-sans",
  subsets: ["latin"],
  preload: false,
});

export const REPORT_FONT_VARIABLES = `${reportSerif.variable} ${reportSans.variable}`;
export const REPORT_SERIF = "font-(family-name:--font-report-serif)";
export const REPORT_SANS = "font-(family-name:--font-report-sans)";
