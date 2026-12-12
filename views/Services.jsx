function Services() {
    return(
        <>
            <section className="page-header">
                <div className="container">
                    <h1>Our Services</h1>
                </div>
            </section>

            <section className="section">
                <div className="container">
                    <h2>Weekly Service Times</h2>
                    <div className="grid-3">
                        <div className="card">
                        <h3>Sundays</h3>
                        <p className="time">9:00 AM – 11:30 AM</p>
                        <p>Wisdom & Inspirational Service</p>
                        </div>
                        <div className="card">
                        <h3>Wednesdays</h3>
                        <p className="time">7:00 PM – 8:00 PM</p>
                        <p>Bible Exposition Service</p>
                        </div>
                        <div className="card">
                        <h3>Fridays</h3>
                        <p className="time">7:00 PM – 8:00 PM</p>
                        <p>Prayer & Warfare Service</p>
                        <p>(Moment Of Change)</p>
                        </div>
                    </div>
                    <p className="note">All services are held on the premises of Kharis Temple. Follow us on our socials, or keep up here for updates of services to come. Join us in person and your life will never be the same.</p>
                </div>
            </section>

            <section className="section light">
                <div className="container">
                    <h2>Special Services</h2>
                <div className="grid-2">
                    <div className="card">
                        <h3>First Sundays</h3>
                        <p className="time">9:00 AM – 11:30 AM</p>
                        <p>First Fruit Sunday – On the first Sunday of every month, the First Fruit Sunday is held to give Glory to God for a fruitful previous month, and to pray for an entry to an even greater month.</p>
                        </div>
                        <div className="card">
                        <h3>Last Sundays</h3>
                        <p className="time">4:00 PM – 6:00 PM</p>
                        <p>Youth Service – During the last Sundays of every month, the church is hosted by the youth of Kharis Temple into an awesome time of prayer, worship and the living word of God.</p>
                    </div>
                </div>
                </div>
            </section>
        </>
    )
};

export default Services