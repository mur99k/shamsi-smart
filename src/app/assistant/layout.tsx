import type { ReactNode } from "react";

export const metadata = {
  title: "مساعد الطاقة — SolarWise",
  description: "اسأل عن حالة المنظومة بالعربية أو الإنجليزية.",
};

export default function Layout({ children }: { children: ReactNode }) {
  return <>{children}</>;
}
