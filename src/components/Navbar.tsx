import React, { useState } from "react";
import { Link, useLocation } from "wouter";
import { Menu, X } from "lucide-react";

export default function Navbar() {
  const [location] = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  const links = [
    { href: "/", label: "Home" },
    { href: "/apod", label: "APOD" },
    { href: "/iss", label: "ISS" },
    { href: "/asteroids", label: "Asteroids" },
    { href: "/solar-system", label: "Solar System" },
    { href: "/space-weather", label: "Space Weather" },
    { href: "/about", label: "About" },
  ];

  const linkClass = (href: string) => `text-sm uppercase tracking-wider font-medium transition-colors ${
    location === href ? "text-primary glow-primary" : "text-muted-foreground hover:text-white"
  }`;

  return (
    <nav className="sticky top-0 z-50 glass border-b-0">
      <div className="container mx-auto px-4 py-4 flex items-center justify-between gap-4">
        <Link href="/" onClick={() => setMobileOpen(false)} className="text-2xl font-orbitron font-bold text-gradient-primary">
          Nebulax
        </Link>
        <div className="hidden lg:flex items-center gap-5">
          {links.map(link => <Link key={link.href} href={link.href} className={linkClass(link.href)}>{link.label}</Link>)}
        </div>
        <button
          type="button"
          className="lg:hidden inline-flex items-center justify-center rounded-lg border border-white/10 p-2 text-foreground"
          aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
          aria-expanded={mobileOpen}
          aria-controls="mobile-navigation"
          onClick={() => setMobileOpen(open => !open)}
        >
          {mobileOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>
      {mobileOpen && (
        <div id="mobile-navigation" className="lg:hidden border-t border-white/10 px-4 py-3 grid grid-cols-2 sm:grid-cols-3 gap-4">
          {links.map(link => (
            <Link key={link.href} href={link.href} onClick={() => setMobileOpen(false)} className={linkClass(link.href)}>
              {link.label}
            </Link>
          ))}
        </div>
      )}
    </nav>
  );
}
