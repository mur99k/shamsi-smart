import type { ReactNode } from "react";

export const metadata = {
  title: "التقييم — SolarWise",
  description: "خمسة طلبات تقييم تعرض مدخلات ومخرجات المحرك.",
};

export default function Layout({ children }: { children: ReactNode }) {
  return <>{children}</>;
}
