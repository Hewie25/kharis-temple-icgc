"use client";
import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "./AuthContext";

function Nav() {
  const { user, isStaff, signOut } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const pathname = usePathname();

  function closeMenu() {
    setIsOpen(false);
  }

  function linkClass(href) {
    return `links${pathname === href ? " active" : ""}`;
  }

  return (
    <div className="header">
      <div className="container">
        <Link href="/" className="logo" onClick={closeMenu}>
          <img src="/icon.png" alt="" width="40" height="40" />
          ICGC <em>Kharis Temple</em>
        </Link>
        <button
          className="menu-toggle"
          type="button"
          aria-label={isOpen ? "Close navigation menu" : "Open navigation menu"}
          aria-expanded={isOpen}
          aria-controls="primary-navigation"
          onClick={() => setIsOpen((open) => !open)}
        >
          {isOpen ? "×" : "☰"}
        </button>
        <nav
          className={`nav${isOpen ? " open" : ""}`}
          id="primary-navigation"
          aria-label="Primary navigation"
        >
          <Link
            href="/about"
            className={linkClass("/about")}
            onClick={closeMenu}
            aria-current={pathname === "/about" ? "page" : undefined}
          >
            About
          </Link>
          <Link
            href="/services"
            className={linkClass("/services")}
            onClick={closeMenu}
            aria-current={pathname === "/services" ? "page" : undefined}
          >
            Services
          </Link>
          <Link
            href="/events"
            className={linkClass("/events")}
            onClick={closeMenu}
            aria-current={pathname === "/events" ? "page" : undefined}
          >
            Events
          </Link>
          <Link
            href="/gallery"
            className={linkClass("/gallery")}
            onClick={closeMenu}
            aria-current={pathname === "/gallery" ? "page" : undefined}
          >
            Gallery
          </Link>
          <Link
            href="/contact"
            className={linkClass("/contact")}
            onClick={closeMenu}
            aria-current={pathname === "/contact" ? "page" : undefined}
          >
            Contact
          </Link>
          <Link
            href="/reachout"
            className={linkClass("/reachout")}
            onClick={closeMenu}
            aria-current={pathname === "/reachout" ? "page" : undefined}
          >
            Reach Out
          </Link>
          <Link
            href="/testimonies"
            className={linkClass("/testimonies")}
            onClick={closeMenu}
            aria-current={pathname === "/testimonies" ? "page" : undefined}
          >
            Testimonies
          </Link>
          <Link
            href="/recordings"
            className={linkClass("/recordings")}
            onClick={closeMenu}
            aria-current={pathname === "/recordings" ? "page" : undefined}
          >
            Recordings
          </Link>
          <Link
            href="/quiz"
            className={linkClass("/quiz")}
            onClick={closeMenu}
            aria-current={pathname === "/quiz" ? "page" : undefined}
          >
            Quiz
          </Link>
          {isStaff && (
            <Link
              href="/dashboard"
              className={linkClass("/dashboard")}
              onClick={closeMenu}
              aria-current={pathname === "/dashboard" ? "page" : undefined}
            >
              Dashboard
            </Link>
          )}
          {user ? (
            <button
              className="links linkbtn"
              onClick={() => {
                closeMenu();
                signOut();
              }}
            >
              Sign out
            </button>
          ) : (
            <Link
              href="/login"
              className={linkClass("/login")}
              onClick={closeMenu}
              aria-current={pathname === "/login" ? "page" : undefined}
            >
              Sign in
            </Link>
          )}
          <Link
            href="/give"
            className={linkClass("/give")}
            onClick={closeMenu}
            aria-current={pathname === "/give" ? "page" : undefined}
          >
            <span className="btn btn-sm">Give</span>
          </Link>
        </nav>
      </div>
    </div>
  );
}

export default Nav;
