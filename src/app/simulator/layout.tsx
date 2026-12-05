import type { ReactNode } from "react";

export const metadata = {
  title: "المحاكي — SolarWise",
  description: "غيّر الإنتاج والاستهلاك وشاهد القرار والتوصية لحظيًا.",
};

export default function Layout({ children }: { children: ReactNode }) {
  return <>{children}</>;
}
