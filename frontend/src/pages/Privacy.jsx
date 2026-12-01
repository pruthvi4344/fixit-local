// Owner: Haris
import { Card } from 'react-bootstrap'

export default function Privacy() {
    return (
        <div className="py-4">
            <div className="mb-4">
                <span className="text-orange fw-semibold text-uppercase small">Legal</span>
                <h1 className="h2 mt-1">Privacy Policy</h1>
                <p className="text-muted">Last updated: {new Date().getFullYear()}</p>
            </div>

            <Card className="border-0 shadow-sm p-4">
                <Card.Body className="d-flex flex-column gap-4">
                    <section>
                        <h2 className="h5">1. Information We Collect</h2>
                        <p className="text-muted mb-0">
                            FixIt Local collects account registration details (name, email address, phone number), provider verification
                            documents, service listings, booking details, and messages submitted through our contact form to operate
                            our local service marketplace.
                        </p>
                    </section>

                    <section>
                        <h2 className="h5">2. How We Use Your Information</h2>
                        <p className="text-muted mb-0">
                            We use your information to match homeowners with verified local professionals, process service bookings,
                            maintain browsing history preferences via browser sessions/cookies, and respond to support inquiries.
                        </p>
                    </section>

                    <section>
                        <h2 className="h5">3. Data Protection & Verification</h2>
                        <p className="text-muted mb-0">
                            Provider identification documents are restricted to authorized platform administrators for verification
                            purposes only. We never sell personal data to third parties.
                        </p>
                    </section>

                    <section>
                        <h2 className="h5">4. Contact Us</h2>
                        <p className="text-muted mb-0">
                            If you have questions about your account data or this policy, please reach out through our Contact page.
                        </p>
                    </section>
                </Card.Body>
            </Card>
        </div>
    )
}