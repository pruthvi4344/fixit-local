// Owner: Haris
import { useState } from 'react'
import { Alert, Button, Card, Col, Form, Row } from 'react-bootstrap'
import { FiMail, FiMapPin, FiSend } from 'react-icons/fi'
import client from '../api/client.js'

export default function Contact() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: '',
  })
  const [sending, setSending] = useState(false)
  const [success, setSuccess] = useState('')
  const [error, setError] = useState('')

  const handleChange = (e) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }))
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    setSending(true)
    setSuccess('')
    setError('')

    client
      .post('/pages/contact/', formData)
      .then((res) => {
        setSuccess(res.data?.message || 'Thank you! Your message has been sent.')
        setFormData({ name: '', email: '', subject: '', message: '' })
      })
      .catch((err) => {
        setError(err.response?.data?.detail || 'Could not send message. Please check your inputs and try again.')
      })
      .finally(() => setSending(false))
  }

  return (
    <div className="py-4">
      <div className="mb-4">
        <span className="text-orange fw-semibold text-uppercase small">Get in Touch</span>
        <h1 className="h2 fw-bold mt-1">Contact Us</h1>
        <p className="text-muted">Have a question about bookings, provider verification, or the platform? Send us a note.</p>
      </div>

      <Row className="g-4">
        <Col lg={7}>
          <Card className="border-0 shadow-sm rounded-4 p-3 p-md-4">
            <Card.Body>
              {success && <Alert variant="success">{success}</Alert>}
              {error && <Alert variant="danger">{error}</Alert>}

              <Form onSubmit={handleSubmit}>
                <Row className="g-3">
                  <Col md={6}>
                    <Form.Group controlId="contactName">
                      <Form.Label>Your Name</Form.Label>
                      <Form.Control
                        type="text"
                        name="name"
                        placeholder="Jane Doe"
                        value={formData.name}
                        onChange={handleChange}
                        required
                      />
                    </Form.Group>
                  </Col>

                  <Col md={6}>
                    <Form.Group controlId="contactEmail">
                      <Form.Label>Email Address</Form.Label>
                      <Form.Control
                        type="email"
                        name="email"
                        placeholder="jane@example.com"
                        value={formData.email}
                        onChange={handleChange}
                        required
                      />
                    </Form.Group>
                  </Col>

                  <Col xs={12}>
                    <Form.Group controlId="contactSubject">
                      <Form.Label>Subject</Form.Label>
                      <Form.Control
                        type="text"
                        name="subject"
                        placeholder="How can we help?"
                        value={formData.subject}
                        onChange={handleChange}
                        required
                      />
                    </Form.Group>
                  </Col>

                  <Col xs={12}>
                    <Form.Group controlId="contactMessage">
                      <Form.Label>Message</Form.Label>
                      <Form.Control
                        as="textarea"
                        rows={5}
                        name="message"
                        placeholder="Write your message here..."
                        value={formData.message}
                        onChange={handleChange}
                        required
                      />
                    </Form.Group>
                  </Col>

                  <Col xs={12}>
                    <Button type="submit" className="btn-orange px-4 py-2 d-inline-flex align-items-center gap-2" disabled={sending}>
                      <FiSend />
                      <span>{sending ? 'Sending...' : 'Send Message'}</span>
                    </Button>
                  </Col>
                </Row>
              </Form>
            </Card.Body>
          </Card>
        </Col>

        <Col lg={5}>
          <Card className="border-0 bg-light rounded-4 p-3 p-md-4 h-100">
            <Card.Body className="d-flex flex-column gap-4">
              <div>
                <h2 className="h5 fw-bold mb-2">Support & Inquiries</h2>
                <p className="text-muted mb-0">
                  Our team reviews every message submitted through this form and responds as quickly as possible.
                </p>
              </div>

              <div className="d-flex align-items-start gap-3">
                <div className="bg-white p-2 rounded-3 shadow-sm">
                  <FiMail size={20} className="text-orange" />
                </div>
                <div>
                  <h3 className="h6 fw-bold mb-1">Email</h3>
                  <p className="text-muted small mb-0">support@fixitlocal.ca</p>
                </div>
              </div>

              <div className="d-flex align-items-start gap-3">
                <div className="bg-white p-2 rounded-3 shadow-sm">
                  <FiMapPin size={20} className="text-orange" />
                </div>
                <div>
                  <h3 className="h6 fw-bold mb-1">Location</h3>
                  <p className="text-muted small mb-0">Windsor, Ontario, Canada · Group 9</p>
                </div>
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </div>
  )
}