import type { ReactNode } from "react";

export const metadata = {
  title: "الأجهزة والمكونات — SolarWise",
  description: "الحساسات وESP32 والريليهات ومسار التكامل.",
};

export default function Layout({ children }: { children: ReactNode }) {
  return <>{children}</>;
}
