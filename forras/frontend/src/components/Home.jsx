import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { FaLandmark } from 'react-icons/fa'

export default function Home() {
  const [cities, setCities] = useState([])
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate()

  useEffect(() => {
    fetch('/api/cities')
      .then(r => r.json())
      .then(d => { if (d.success) setCities(d.data); setLoading(false) })
      .catch(() => setLoading(false))
  }, [])

  return (
    <div className="page-bg">
      <div className="page-inner">
        <h1 className="page-title">Múzeumlátogatások</h1>
        {loading ? (
          <p className="loading">Betöltés...</p>
        ) : (
          cities.map(({ city, museums }) => (
            <div key={city} className="city-section">
              <div className="city-label">{city}</div>
              {museums.map(m => (
                <div
                  key={m.id}
                  className="museum-card"
                  onClick={() => navigate(`/cities/${m.id}`)}
                >
                  {m.anchor ? (
                    <img className="anchor" src={m.anchor} alt={m.name} />
                  ) : (
                    <FaLandmark size={40} color="#aaa" />
                  )}
                  <h3>{m.name}</h3>
                  <span className="city-name">{city}</span>
                </div>
              ))}
            </div>
          ))
        )}
      </div>
    </div>
  )
}