// Owner: Deep
import { useEffect, useState } from 'react'
import client from '../api/client.js'
import { stars } from './bookingHelpers.js'

// The "Reviews" section on a provider's profile: average rating and every review.
export default function ProviderReviews({ providerId }) {
  const [data, setData] = useState(null) // { average, count, reviews }

  useEffect(() => {
    client
      .get(`/reviews/providers/${providerId}/`)
      .then((res) => setData(res.data))
      .catch(() => setData({ average: null, count: 0, reviews: [] }))
  }, [providerId])

  if (!data) return null

  return (
    <section className="profile-section">
      <h2>Reviews</h2>
      {data.count === 0 ? (
        <p className="text-muted">No reviews yet.</p>
      ) : (
        <>
          <p>
            <span className="text-warning">{stars(Math.round(data.average))}</span>{' '}
            <strong>{data.average}</strong> from {data.count} review{data.count === 1 ? '' : 's'}
          </p>
          <ul className="list-unstyled">
            {data.reviews.map((r) => (
              <li key={r.id} className="border-bottom pb-2 mb-3">
                <div>
                  <span className="text-warning">{stars(r.rating)}</span> <strong>{r.customer_name}</strong>
                  {r.service_title && <small className="text-muted"> · {r.service_title}</small>}
                </div>
                {r.comment && <p className="mb-0">{r.comment}</p>}
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  )
}