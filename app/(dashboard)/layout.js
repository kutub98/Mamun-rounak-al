// app/(dashboard)/layout.js
import DashboardLayout from "@/components/DashboardLayout";

export default function RootLayout({ children }) {
  // We'll extract the role in the DashboardLayout component using usePathname
  return (
    <DashboardLayout>
      {children}
    </DashboardLayout>
  );
}