import Link from "next/link";
import Logo from "./Logo";
import CartLink from "./CartLink";
import MobileMenu from "./MobileMenu";

export const NAV = [
  { href: "/shop", label: "Catalog" },
  { href: "/coa", label: "Verify a Lot" },
  { href: "/quality", label: "Quality" },
  { href: "/resources", label: "Resources" },
  { href: "/support", label: "Support" },
];

export default function Header() {
  return (
    <header className="site-header">
      <a href="#main" className="skip-link">
        Skip to content
      </a>
      <div className="container header-inner">
        <Link href="/" className="header-logo" aria-label="Cypher Bio Labs home">
          <Logo compact priority />
        </Link>
        <nav aria-label="Primary" className="primary-nav">
          <ul>
            {NAV.map((n) => (
              <li key={n.href}>
                <Link href={n.href}>{n.label}</Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="utilities">
          <Link href="/coa" className="verify-mobile">
            Verify a Lot
          </Link>
          <Link href="/shop" className="util" aria-label="Search the catalog">
            <svg aria-hidden="true" viewBox="0 0 24 24" width="20" height="20">
              <circle cx="11" cy="11" r="7" fill="none" stroke="currentColor" strokeWidth="2" />
              <path d="M20 20l-4-4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </svg>
          </Link>
          <Link href="/account" className="util" aria-label="Account">
            <svg aria-hidden="true" viewBox="0 0 24 24" width="20" height="20">
              <circle cx="12" cy="8" r="4" fill="none" stroke="currentColor" strokeWidth="2" />
              <path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6" fill="none" stroke="currentColor" strokeWidth="2" />
            </svg>
          </Link>
          <CartLink />
          <MobileMenu items={NAV} />
        </div>
      </div>
    </header>
  );
}
