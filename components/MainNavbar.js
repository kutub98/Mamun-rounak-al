"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { Bars3Icon, XMarkIcon } from "@heroicons/react/24/outline";
import LanguageSelector from "./LanguageSelector";
import CartDrawer from "./CartDrawer";

export default function RounakNavbar() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 10);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const isActiveLink = (path) => pathname === path;

  return (
    <header
      className={`sticky top-0 z-50 transition-all duration-300 overflow-hidden ${
        isScrolled
          ? "bg-gray-900/90 text-white shadow-lg backdrop-blur-lg"
          : "bg-transparent backdrop-blur-sm"
      }`}
    >
      <div className="max-w-7xl mx-auto px-6 sm:px-10">
        <div className="flex justify-between items-center h-16">
          {/* Logo Section */}
          <Link href="/" className="flex items-center ">
            <div className="relative w-28 h-28 -ml-6">
              <Image
                src="/assets/logo.png"
                alt="Rounak Al Fawaras Trading"
                fill
                className="object-contain rounded-full"
              />
            </div>
            <h1 className="flex flex-col -ml-6">
              <span
                className={`font-serif font-bold text-4xl ${
                  isScrolled ? "text-white" : "text-gray-600"
                } tracking-wide`}
              >
                RAFT
              </span>
              <span className="text-[10px]">Rounak Al Fawaras Trading</span>
            </h1>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center space-x-8 font-medium">
            {[
              { name: "Home", href: "/" },
              { name: "Collections", href: "/collections" },
              { name: "Tailoring", href: "/tailoring" },
              { name: "Trading", href: "/trading" },
              { name: "About", href: "/about" },
              { name: "Contact", href: "/contact" },
            ].map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={`relative transition-colors duration-300 group ${
                  isActiveLink(item.href)
                    ? isScrolled
                      ? "text-white"
                      : "text-[#193978]"
                    : "text-white/700 hover:text-[#c4a149]"
                }`}
              >
                {item.name}
                <span className="absolute left-0 -bottom-1 w-0 h-[2px] bg-[#c4a149] transition-all group-hover:w-full" />
              </Link>
            ))}
          </nav>

          {/* Action Buttons */}
          <div className="hidden md:flex items-center space-x-4">
            {/* <LanguageSelector /> */}

            <Link
              href="/login"
              className="px-4 py-2 text-gray-700 font-medium hover:text-[#193978] transition-colors"
            >
              Sign In
            </Link>
            <Link
              href="/book"
              className="px-4 py-2 bg-[#c4a149] text-gray-800 rounded-lg font-medium hover:bg-[#193978] hover:text-white transition-all"
            >
              Book Fitting
            </Link>
            <CartDrawer />
          </div>

          {/* Mobile Menu Button */}
          <button
            className="md:hidden p-2 rounded-md text-gray-700 hover:text-[#193978] hover:bg-gray-100"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
          >
            {isMenuOpen ? (
              <XMarkIcon className="h-6 w-6" />
            ) : (
              <Bars3Icon className="h-6 w-6" />
            )}
          </button>
        </div>

        {/* Mobile Menu */}
        {isMenuOpen && (
          <div className="md:hidden py-4 border-t border-gray-200 animate-fadeIn">
            <nav className="flex flex-col space-y-3">
              {[
                { name: "Home", href: "/" },
                { name: "Collections", href: "/collections" },
                { name: "Tailoring", href: "/tailoring" },
                { name: "Trading", href: "/trading" },
                { name: "About", href: "/about" },
                { name: "Contact", href: "/contact" },
              ].map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`px-3 py-2 rounded-md transition-colors ${
                    isActiveLink(item.href)
                      ? "text-[#193978] bg-[#193978]/10"
                      : "text-gray-700 hover:text-[#193978]"
                  }`}
                  onClick={() => setIsMenuOpen(false)}
                >
                  {item.name}
                </Link>
              ))}
            </nav>

            <div className="mt-5 border-t pt-4 flex flex-col space-y-3">
              <Link
                href="/login"
                className="text-center px-4 py-2 text-gray-700 font-medium hover:text-[#193978]"
                onClick={() => setIsMenuOpen(false)}
              >
                Sign In
              </Link>
              <Link
                href="/book"
                className="text-center px-4 py-2 bg-[#c4a149] text-gray-800 rounded-lg font-medium hover:bg-[#7C3AED]"
                onClick={() => setIsMenuOpen(false)}
              >
                Book a Fitting
              </Link>
              <CartDrawer />
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
