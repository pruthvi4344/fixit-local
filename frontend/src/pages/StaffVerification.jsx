// Staff-only page: review providers who sent the verification form.
import { useEffect, useState } from 'react'
import { Alert, Badge, Button, Card, Form, Modal, Tab, Tabs } from 'react-bootstrap'
import client from '../api/client.js'
import FieldError from '../components/FieldError.jsx'
import ProviderAvatar from '../components/ProviderAvatar.jsx'

// One tab per status. "variant" is the Bootstrap colour of the badge.
const tabs = [
  { status: 'pending', title: 'Pending', variant: 'info' },
  { status: 'verified', title: 'Verified', variant: 'success' },
  { status: 'rejected', title: 'Rejected', variant: 'danger' },
]

// One card with a provider's details, and Accept / Reject for pending ones.
function ProviderReviewCard({ provider, onAccept, onReject }) {
  return (
    <Card className="mb-3 shadow-sm">
      <Card.Body>
        <div className="d-flex gap-3 align-items-start">
          <ProviderAvatar provider={{ ...provider, name: provider.business_name || provider.name }} size={64} />

          <div className="flex-grow-1">
            <h2 className="h5 fw-bold mb-1">{provider.business_name || 'No business name yet'}</h2>
            <div className="text-muted small mb-2">
              {provider.name} · {provider.email} · {provider.phone}
            </div>

            <div className="small mb-2">
              <strong>Categories:</strong> {provider.categories.join(', ') || '-'}
              <br />
              <strong>Service area:</strong> {provider.service_area || '-'}
              <br />
              <strong>Experience:</strong> {provider.years_experience ?? '-'} years
            </div>
            <p className="mb-2">{provider.bio}</p>

            {provider.has_id_document ? (
              <a href={`/api/accounts/providers/${provider.id}/id-document/`}>Download ID document</a>
            ) : (
              <span className="text-muted small">No ID document uploaded</span>
            )}

            {provider.status === 'rejected' && (
              <Alert variant="danger" className="mt-3 mb-0 py-2">
                <strong>Reason:</strong> {provider.rejection_reason}
              </Alert>
            )}
          </div>

          {provider.status === 'pending' && (
            <div className="d-flex flex-column gap-2">
              <Button className="btn-orange" onClick={() => onAccept(provider)}>Accept</Button>
              <Button variant="outline-danger" onClick={() => onReject(provider)}>Reject</Button>
            </div>
          )}
        </div>
      </Card.Body>
    </Card>
  )
}

export default function StaffVerification() {
  // providers looks like { pending: [...], verified: [...], rejected: [...] }
  const [providers, setProviders] = useState(null)
  const [activeTab, setActiveTab] = useState('pending')
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  // The reject pop-up: which provider, the reason typed, and any error.
  const [rejecting, setRejecting] = useState(null)
  const [reason, setReason] = useState('')
  const [reasonErrors, setReasonErrors] = useState({})

  // Load all three tabs at once, so each tab title can show its count.
  const load = () => {
    Promise.all(tabs.map((tab) => client.get(`/accounts/staff/providers/?status=${tab.status}`)))
      .then((responses) => {
        const lists = {}
        tabs.forEach((tab, i) => { lists[tab.status] = responses[i].data })
        setProviders(lists)
      })
      .catch(() => setError('Could not load the providers, please refresh the page.'))
  }

  useEffect(load, [])

  const accept = (provider) => {
    client
      .post(`/accounts/staff/providers/${provider.id}/approve/`)
      .then(() => {
        setMessage(`${provider.business_name} is now verified and shows on the services page.`)
        load()
      })
      .catch((err) => setError(err.response?.data?.detail ?? 'Could not accept this provider.'))
  }

  const openReject = (provider) => {
    setRejecting(provider)
    setReason('')
    setReasonErrors({})
  }

  const confirmReject = (e) => {
    e.preventDefault()
    client
      .post(`/accounts/staff/providers/${rejecting.id}/reject/`, { reason })
      .then(() => {
        setMessage(`${rejecting.business_name} was rejected. They will see your reason on their dashboard.`)
        setRejecting(null)
        load()
      })
      .catch((err) => setReasonErrors(err.response?.data ?? { detail: 'Could not reject this provider.' }))
  }

  if (error) return <Alert variant="danger">{error}</Alert>
  if (!providers) return <p>Loading...</p>

  return (
    <div>
      <h1 className="h3 mb-1">Provider verification</h1>
      <p className="text-muted">Check each provider's details and ID, then accept or reject them.</p>

      {message && <Alert variant="success" dismissible onClose={() => setMessage('')}>{message}</Alert>}

      <Tabs activeKey={activeTab} onSelect={setActiveTab} className="staff-tabs mb-3">
        {tabs.map((tab) => (
          <Tab
            key={tab.status}
            eventKey={tab.status}
            title={<>{tab.title} <Badge bg={tab.variant}>{providers[tab.status].length}</Badge></>}
          >
            {providers[tab.status].length === 0 ? (
              <p className="text-muted">No {tab.title.toLowerCase()} providers.</p>
            ) : (
              providers[tab.status].map((provider) => (
                <ProviderReviewCard key={provider.id} provider={provider} onAccept={accept} onReject={openReject} />
              ))
            )}
          </Tab>
        ))}
      </Tabs>

      {/* Pop-up that asks for the rejection reason */}
      <Modal show={rejecting !== null} onHide={() => setRejecting(null)} centered>
        <Form onSubmit={confirmReject}>
          <Modal.Header closeButton>
            <Modal.Title>Reject {rejecting?.business_name}</Modal.Title>
          </Modal.Header>
          <Modal.Body>
            {reasonErrors.detail && <Alert variant="danger">{reasonErrors.detail}</Alert>}
            <Form.Group controlId="reason">
              <Form.Label>Reason (the provider will see this)</Form.Label>
              <Form.Control
                as="textarea"
                rows={3}
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="e.g. The ID photo is blurry, please upload a clearer copy."
                required
              />
              <FieldError errors={reasonErrors} name="reason" />
            </Form.Group>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={() => setRejecting(null)}>Cancel</Button>
            <Button variant="danger" type="submit">Reject provider</Button>
          </Modal.Footer>
        </Form>
      </Modal>
    </div>
  )
}