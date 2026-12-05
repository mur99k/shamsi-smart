import type { ReactNode } from "react";

export const metadata = {
  title: "التنبيهات الذكية — SolarWise",
  description: "تشخيص فوري لسلامة الألواح وتنبيهات الانخفاض.",
};

export default function Layout({ children }: { children: ReactNode }) {
  return <>{children}</>;
}
