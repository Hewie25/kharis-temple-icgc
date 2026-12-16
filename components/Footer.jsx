import Link from "next/link";

function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="footer">
      <div className="container footer-content">
        <div className="footer-brand">
          <p className="footer-name">ICGC Kharis Temple</p>
          <p>Shaping Visions, Raising Champions</p>
          <p>Part of the International Central Gospel Church</p>
        </div>
        <nav className="footer-links" aria-label="Footer navigation">
          <Link href="/about">About</Link>
          <Link href="/services">Service times</Link>
          <Link href="/events">Events</Link>
          <Link href="/contact">Contact</Link>
          <Link href="/give">Give</Link>
        </nav>
        <address className="footer-address">
          Kokrobite Street, New Site
          <br />
          Accra, Ghana
        </address>
        <a className="footer-top" href="#top">
          Back to top <span aria-hidden="true">↑</span>
        </a>
        <p className="footer-copyright">
          &copy; {year} ICGC Kharis Temple. All rights reserved.
        </p>
      </div>
    </footer>
  );
}

export default Footer;
