// Owner: Haris
import { Link } from 'react-router-dom'
import { Button, Card, Col, Row } from 'react-bootstrap'
import { FiCheckCircle, FiSearch, FiCalendar, FiShield } from 'react-icons/fi'

export default function About() {
  const steps = [
    {
      icon: <FiSearch size={24} className="text-orange" />,
      title: '1. Search Local Services',
      desc: 'Browse verified local professionals by category, keyword, or rating to find the right help for your home.',
    },
    {
      icon: <FiCalendar size={24} className="text-orange" />,
      title: '2. Book a Convenient Slot',
      desc: 'Pick an open time slot directly from a provider’s schedule and submit your booking details in seconds.',
    },
    {
      icon: <FiCheckCircle size={24} className="text-orange" />,
      title: '3. Get It Fixed & Review',
      desc: 'Track your booking status from acceptance to completion, then leave a verified review for the community.',
    },
  ]

  return (
    <div className="py-4">
      {/* Hero / Story Section */}
      <div className="bg-white rounded-4 shadow-sm p-4 p-md-5 mb-5">
        <Row className="align-items-center g-4">
          <Col lg={7}>
            <span className="text-orange fw-semibold text-uppercase small">Our Story</span>
            <h1 className="display-6 fw-bold mt-1 mb-3">
              Connecting Homeowners with Trusted Local Professionals
            </h1>
            <p className="lead text-muted mb-3">
              FixIt Local was built to take the guesswork out of finding reliable plumbers, electricians, cleaners,
              and home repair specialists in your neighborhood.
            </p>
            <p className="text-muted mb-4">
              Whether it is an urgent pipe repair or routine home maintenance, we bring transparent pricing,
              real-time slot booking, and admin-verified providers together in one straightforward platform.
            </p>
            <div className="d-flex flex-wrap gap-3">
              <Button as={Link} to="/services" className="btn-orange px-4 py-2">
                Explore Services
              </Button>
              <Button as={Link} to="/team" variant="outline-dark" className="px-4 py-2">
                Meet Our Team
              </Button>
            </div>
          </Col>

          <Col lg={5}>
            <Card className="border-0 bg-light rounded-4 p-4">
              <Card.Body>
                <div className="d-flex align-items-center gap-2 mb-3">
                  <FiShield size={24} className="text-orange" />
                  <h2 className="h5 mb-0 fw-bold">Our Mission</h2>
                </div>
                <p className="text-muted mb-3">
                  To empower local skilled tradespeople to grow their businesses while giving homeowners peace of mind
                  through verified profiles and honest community reviews.
                </p>
                <ul className="list-unstyled mb-0 d-flex flex-column gap-2 small">
                  <li className="d-flex align-items-center gap-2">
                    <FiCheckCircle className="text-orange flex-shrink-0" />
                    <span>Admin-reviewed provider credentials</span>
                  </li>
                  <li className="d-flex align-items-center gap-2">
                    <FiCheckCircle className="text-orange flex-shrink-0" />
                    <span>Upfront service descriptions & pricing</span>
                  </li>
                  <li className="d-flex align-items-center gap-2">
                    <FiCheckCircle className="text-orange flex-shrink-0" />
                    <span>Direct time-slot scheduling without phone tag</span>
                  </li>
                </ul>
              </Card.Body>
            </Card>
          </Col>
        </Row>
      </div>

      {/* How It Works Section */}
      <div className="mb-3">
        <div className="text-center mb-4">
          <span className="text-orange fw-semibold text-uppercase small">Simple Process</span>
          <h2 className="h3 fw-bold mt-1">How FixIt Local Works</h2>
        </div>

        <Row className="g-4">
          {steps.map((step) => (
            <Col md={4} key={step.title}>
              <Card className="h-100 border-0 shadow-sm rounded-4 p-3">
                <Card.Body>
                  <div className="d-inline-flex align-items-center justify-content-center bg-light rounded-3 p-3 mb-3">
                    {step.icon}
                  </div>
                  <h3 className="h5 fw-bold">{step.title}</h3>
                  <p className="text-muted mb-0">{step.desc}</p>
                </Card.Body>
              </Card>
            </Col>
          ))}
        </Row>
      </div>
    </div>
  )
}