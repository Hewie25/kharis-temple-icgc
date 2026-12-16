"use client";
import { useState } from "react";
import Link from "next/link";
import { useAuth } from "./AuthContext";

function Nav() {
  const { user, isStaff, signOut } = useAuth();
  const [isOpen, setIsOpen] = useState(false);

  function closeMenu() {
    setIsOpen(false);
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
          <Link href="/about" className="links" onClick={closeMenu}>
            About
          </Link>
          <Link href="/services" className="links" onClick={closeMenu}>
            Services
          </Link>
          <Link href="/events" className="links" onClick={closeMenu}>
            Events
          </Link>
          <Link href="/gallery" className="links" onClick={closeMenu}>
            Gallery
          </Link>
          <Link href="/contact" className="links" onClick={closeMenu}>
            Contact
          </Link>
          <Link href="/reachout" className="links" onClick={closeMenu}>
            Reach Out
          </Link>
          <Link href="/testimonies" className="links" onClick={closeMenu}>
            Testimonies
          </Link>
          <Link href="/recordings" className="links" onClick={closeMenu}>
            Recordings
          </Link>
          <Link href="/quiz" className="links" onClick={closeMenu}>
            Quiz
          </Link>
          {isStaff && (
            <Link href="/dashboard" className="links" onClick={closeMenu}>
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
            <Link href="/login" className="links" onClick={closeMenu}>
              Sign in
            </Link>
          )}
          <Link href="/give" className="links" onClick={closeMenu}>
            <span className="btn btn-sm">Give</span>
          </Link>
        </nav>
      </div>
    </div>
  );
}

export default Nav;
