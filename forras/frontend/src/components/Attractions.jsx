import React, { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'

export default function Attractions() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch(`/api/cities/${id}`)
      .then(r => r.json())
      .then(d => { setData(d); setLoading(false) })
      .catch(() => setLoading(false))
  }, [id])

  return (
    <div className="page-bg">
      <div className="page-inner">
        <button className="back-btn" onClick={() => navigate('/')}>← Vissza</button>
        {loading ? (
          <p className="loading">Betöltés...</p>
        ) : !data?.success ? (
          <p className="no-result">A város nem található.</p>
        ) : (
          <>
            <h1 className="page-title">{data.city}</h1>
            {data.data.length === 0 ? (
              <p className="no-result">Nincs látogatás ehhez a városhoz.</p>
            ) : (
              data.data.map(v => (
                <div key={v.visit_id} className="visit-card">
                  <div className="v-name">{v.visit_name}</div>
                  <div className="v-desc">{v.description}</div>
                  <div className="v-meta">
                    <span className="v-badge">{v.museum_name}</span>
                    <span className="v-badge blue">{v.type_name}</span>
                    <span className="v-badge">{v.visit_time} óra</span>
                  </div>
                </div>
              ))
            )}
          </>
        )}
      </div>
    </div>
  )
}