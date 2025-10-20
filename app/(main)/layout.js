import MainNavbar from "@/components/MainNavbar";
import Footer from "@/components/Footer";
import LoveBox from "@/components/lovebox";
import CartDrawer from "@/components/CartDrawer";

export default function MainLayout({ children }) {
  return (
    <>
      <MainNavbar />
      <main className="min-h-screen">{children}</main>
      <Footer />
      <CartDrawer />
      {/* <LoveBox /> */}
    </>
  );
}
