import Link from "next/link";
import { Hexagon } from "lucide-react";

const FOOTER_LINKS = {
  Product: [
    { name: "Decision Logging", href: "/product#logging" },
    { name: "Evidence Store", href: "/product#store" },
    { name: "Model Inventory", href: "/product#inventory" },
    { name: "Pricing", href: "/pricing" },
  ],
  Company: [
    { name: "About Us", href: "/about" },
    { name: "Careers", href: "/careers" },
    { name: "Blog", href: "/blog" },
    { name: "Contact", href: "/contact" },
  ],
  Resources: [
    { name: "Documentation", href: "/docs" },
    { name: "API Reference", href: "/docs/api" },
    { name: "Compliance Guides", href: "/compliance" },
    { name: "Security", href: "/security" },
  ],
  Legal: [
    { name: "Privacy Policy", href: "/privacy" },
    { name: "Terms of Service", href: "/terms" },
    { name: "Cookie Policy", href: "/cookies" },
    { name: "DPA", href: "/dpa" },
  ],
};

export function Footer() {
  return (
    <footer className="border-t border-border bg-background pt-16 pb-8">
      <div className="max-w-[1200px] mx-auto px-6">
        <div className="grid grid-cols-2 md:grid-cols-6 gap-8 mb-16">
          <div className="col-span-2">
            <Link href="/" className="flex items-center gap-2 group mb-4">
              <div className="text-accent flex-center">
                <Hexagon size={28} className="stroke-[2] transition-transform group-hover:rotate-12" />
              </div>
              <span className="font-bold text-2xl tracking-tight text-foreground">
                Verum
              </span>
            </Link>
            <p className="text-text-secondary text-sm max-w-xs leading-relaxed">
              Verum is the compliance infrastructure for AI agents. We record every automated decision into an immutable audit trail built for regulated environments.
            </p>
          </div>
          
          {Object.entries(FOOTER_LINKS).map(([category, links]) => (
            <div key={category} className="col-span-1">
              <h4 className="text-foreground font-semibold mb-4 text-sm">{category}</h4>
              <ul className="space-y-3">
                {links.map((link) => (
                  <li key={link.name}>
                    <Link
                      href={link.href}
                      className="text-text-secondary hover:text-foreground transition-colors text-sm"
                    >
                      {link.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        
        <div className="pt-8 border-t border-border flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-text-secondary text-xs">
            © {new Date().getFullYear()} Verum Inc. All rights reserved.
          </p>
          <div className="flex gap-4">
            <span className="flex items-center gap-1.5 text-xs text-text-secondary px-2 py-1 rounded bg-panel border border-border">
              <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
              All Systems Operational
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
