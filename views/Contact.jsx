import Link from 'next/link';

function Contact() {
    return (
        <>
            <section className="page-header">
                <div className="container">
                    <h1>Contact Us</h1>
                </div>
            </section>

            <section className="section">
                    <div className="container">
                        <div className="grid-2">
                            <div className='contacts'>
                                <h2>Get in Touch</h2>
                                <p><strong>Address:</strong><br/>
                                    Kokrobite Street, New Site,<br/>
                                    Accra, Ghana
                                </p>
                                <p><strong>Phone:</strong> <a href="tel:">+XXX XXX XXX XXX</a></p>
                                <p>
                                    <strong>Email:</strong> <Link href="mailto:info@icgckharistemple.org">info@icgckharistemple.org</Link>
                                    </p>
                                <p>
                                    Head towards the Langma road from the Kokrobite station. From the Zanz Apartment, we are on the third junction on the right. Drive in until you see our sign. We would love to hear from you and welcome you to any of our services. God bless you!
                                </p>
                            </div>
                            <div className='contacts'>
                                <h2>Service Times</h2>
                                <p><strong>Sundays:</strong> 9:00 AM – 11:30 AM</p>
                                <p><strong>Wednesdays:</strong> 7:00 PM – 8:00 PM</p>
                                <p><strong>Fridays:</strong> 7:00 PM – 8:00 PM</p>
                                <p className='cta'>
                                    <Link href="/services" className="btn">Full Service Schedule</Link>
                                </p>
                            </div>
                        </div>
                    </div>
                </section>
                <br/>
                <section className="section light">
                    <div className="container">
                        <div className='text'>
                            <h2>Visit Us</h2>
                            <p>
                                Looking for a family in Christ to join?<br/>Find us, and join us. Come and experience the warmth of our church family.
                            </p>
                            <p className='cta'>
                                <Link href="https://www.google.com" className="btn">Get Directions</Link>
                            </p>
                        </div>
                    </div>
                </section>    
        </>
    )
}

export default Contact;