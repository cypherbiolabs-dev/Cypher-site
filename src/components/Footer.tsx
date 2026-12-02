import Link from "next/link";
import { INTENDED_USE, WHATSAPP } from "@/lib/config";

export function WhatsAppLink({ className = "" }: { className?: string }) {
  return (
    <a href={WHATSAPP.href} className={`whatsapp ${className}`} rel="noopener" target="_blank">
      <svg aria-hidden="true" viewBox="0 0 24 24" width="20" height="20">
        <circle cx="12" cy="12" r="11" fill="#25D366" />
        <path
          fill="#fff"
          d="M16.9 14.3c-.3-.1-1.6-.8-1.8-.9-.3-.1-.4-.1-.6.1l-.8 1c-.2.2-.3.2-.6.1-1.5-.7-2.6-1.6-3.4-3-.2-.3 0-.4.2-.6l.4-.5.3-.5v-.5l-.8-1.9c-.2-.5-.4-.4-.6-.4h-.5c-.2 0-.5.1-.7.3-.9.9-1 2.1-.6 3.2.7 1.8 2 3.4 3.7 4.4 1.3.7 2.7 1.1 3.5.9.6-.1 1.4-.6 1.6-1.2.2-.5.2-1 .1-1.1-.1-.1-.2-.1-.4-.2z"
        />
      </svg>
      <span>WhatsApp · {WHATSAPP.display}</span>
      <span className="sr-only">(opens WhatsApp)</span>
    </a>
  );
}

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="container footer-grid">
        <div>
          <p className="footer-heading">Orders</p>
          <ul>
            <li><Link href="/track-order">Track an order</Link></li>
            <li><Link href="/quote">Request a quote</Link></li>
            <li><Link href="/policies/shipping">Shipping</Link></li>
            <li><Link href="/policies/returns">Returns and damaged items</Link></li>
          </ul>
        </div>
        <div>
          <p className="footer-heading">Documentation</p>
          <ul>
            <li><Link href="/coa">Verify a lot</Link></li>
            <li><Link href="/quality">Quality</Link></li>
            <li><Link href="/resources">Resources</Link></li>
            <li><Link href="/research-use">Research-use policy</Link></li>
          </ul>
        </div>
        <div>
          <p className="footer-heading">Company</p>
          <ul>
            <li><Link href="/about">About</Link></li>
            <li><Link href="/privacy">Privacy</Link></li>
            <li><Link href="/policies/terms">Terms</Link></li>
          </ul>
        </div>
        <div>
          <p className="footer-heading">Contact</p>
          <WhatsAppLink />
          <p><Link href="/support">Support form</Link></p>
        </div>
      </div>
      <div className="container footer-base">
        <p className="intended-use">{INTENDED_USE}</p>
        <p>© {new Date().getFullYear()} Cypher Bio Labs</p>
      </div>
    </footer>
  );
}
