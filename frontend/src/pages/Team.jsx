// Owner: Haris
import { useEffect, useState } from 'react'
import { Alert, Card, Col, Row, Spinner } from 'react-bootstrap'
import client from '../api/client.js'

export default function Team() {
  const [members, setMembers] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    client
      .get('/pages/team/')
      .then((res) => setMembers(res.data))
      .catch(() => setError('Unable to load team members right now.'))
      .finally(() => setLoading(false))
  }, [])

  return (
    <div className="py-4">
      <div className="text-center mb-5">
        <span className="text-orange fw-semibold text-uppercase small">Group 9</span>
        <h1 className="h2 fw-bold mt-1">Meet the FixIt Local Team</h1>
        <p className="text-muted mx-auto" style={{ maxWidth: '600px' }}>
          The developers behind FixIt Local—building reliable tools to connect communities with trusted local professionals.
        </p>
      </div>

      {loading && (
        <div className="text-center py-5">
          <Spinner animation="border" role="status" />
        </div>
      )}

      {error && <Alert variant="danger">{error}</Alert>}

      {!loading && !error && (
        <Row className="g-4 justify-content-center">
          {members.map((member) => (
            <Col sm={6} lg={4} key={member.id}>
              <Card className="h-100 border-0 shadow-sm rounded-4 text-center p-3">
                <Card.Body className="d-flex flex-column align-items-center">
                  <img
                    src={member.photo || `https://ui-avatars.com/api/?name=${encodeURIComponent(member.name)}&background=f97316&color=fff&size=256`}
                    alt={member.name}
                    className="rounded-circle mb-3 shadow-sm"
                    style={{ width: '110px', height: '110px', objectFit: 'cover' }}
                  />
                  <h2 className="h5 fw-bold mb-1">{member.name}</h2>
                  <p className="text-orange small fw-semibold mb-3">{member.role}</p>
                  <p className="text-muted small mb-0">{member.short_bio}</p>
                </Card.Body>
              </Card>
            </Col>
          ))}
        </Row>
      )}
    </div>
  )
}