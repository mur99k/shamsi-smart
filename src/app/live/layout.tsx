import type { ReactNode } from "react";

export const metadata = {
  title: "العرض المباشر — SolarWise",
  description: "شاشة عرض حيّة لقراءات ESP32 عبر بث SSE — مصممة للعرض أمام الحكام.",
};

export default function Layout({ children }: { children: ReactNode }) {
  return <>{children}</>;
}
