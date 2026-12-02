import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { usingTestData } from "@/lib/catalog";
import { SITE_STAGE } from "@/lib/config";

export default function StoreLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      {SITE_STAGE === "staging" && (
        <div className="staging-bar" role="note">
          Staging · live checkout disabled
          {usingTestData() && " · showing TEST catalog data (WooCommerce not connected)"}
        </div>
      )}
      <Header />
      <main id="main">{children}</main>
      <Footer />
    </>
  );
}
