import Header from "@/components/storefront/Header";
import Footer from "@/components/storefront/Footer";

export default function StorefrontLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col min-h-screen bg-luxury-black">
      <Header />
      <main className="flex-grow">{children}</main>
      <Footer />
    </div>
  );
}
