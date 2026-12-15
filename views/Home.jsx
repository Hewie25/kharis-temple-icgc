import Link from "next/link";

function Home() {
  return (
    <>
      <section className="hero">
        <div className="container">
          <h1>Shaping Visions, Raising Champions</h1>
          <p className="lead">
            Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do
            eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim
            ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut
            aliquip ex ea commodo consequat.
          </p>
          <p className="pastor">~ Pastor Prince Albert Hammah</p>
          <Link href="/about" className="btn">
            Get to Know Us
          </Link>
        </div>
      </section>

      <main className="page">
        <section className="section light">
          <div className="container">
            <h2>Are you new here?</h2>
            <p className="text">
              Welcome to Kharis Temple! We are thrilled to have you interested
              in us. For more details concerning us, join us for our services
              for an awesome time in God's presence. Feel free to learn more
              about us. Who we are, our vision, mission and our services.
            </p>

            <p className="cta">
              <Link href="/about" className="btn btn-outline">
                Find Out More
              </Link>
            </p>
          </div>
        </section>

        <section className="section theme">
          <div className="container">
            <h2>2026: Our Year of KINGDOM</h2>
            <p className="text">
              We are in our year of Kingdom, themed by our beloved Overseer,
              Pastor Mensah Otabil. This year to us is our year of Kingdom
              knowledge and understanding, Kingdom living and lifestyle, along
              with the Kingdom's best practices as a church, family and even as
              individuals.
            </p>
            <p className="cta">
              <Link href="/about" className="btn">
                Learn More
              </Link>
            </p>
          </div>
        </section>

        <section className="section">
          <div className="container">
            <h2>Upcoming Highlights</h2>
            <div className="grid-2">
              <div className="card">
                <h3>Greater Works 2026</h3>
                <p className="date">3rd – 7th August 2026</p>
                <p>
                  Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed
                  do eiusmod tempor incididunt ut labore.
                </p>
                <br />
                <Link href="/events" className="btn btn-sm">
                  View Events
                </Link>
              </div>
              <div className="card">
                <h3>40 Days of Power</h3>
                <p className="date">Coming Soon</p>
                <p>
                  Lorem ipsum dolor sit amet, consectetur adipiscing elit. Ut
                  enim ad minim veniam, quis nostrud.
                </p>
                <br />
                <Link href="/events" className="btn btn-sm">
                  View Events
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>
    </>
  );
}

export default Home;
