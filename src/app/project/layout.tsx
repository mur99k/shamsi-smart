import type { ReactNode } from "react";

export const metadata = {
  title: "المشروع — SolarWise",
  description: "مراحل المشروع والتكامل مع الأجهزة الحقيقية.",
};

export default function Layout({ children }: { children: ReactNode }) {
  return <>{children}</>;
}
