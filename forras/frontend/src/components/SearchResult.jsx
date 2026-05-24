import React, { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'

export default function SearchResult() {
  const { keyword } = useParams()
  const navigate = useNavigate()
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!keyword || keyword.length < 2) { setLoading(false); return }
    setLoading(true)
    fetch(`/api/visits/search/${encodeURIComponent(keyword)}`)
      .then(r => r.json())
      .then(d => { setData(d); setLoading(false) })
      .catch(() => setLoading(false))
  }, [keyword])

  return (
    <div className="page-bg">
      <div className="page-inner">
        <button className="back-btn" onClick={() => navigate('/')}>← Vissza</button>
        <h1 className="page-title">Keresés: „{keyword}"</h1>

        {keyword?.length < 2 ? (
          <p className="no-result">Legalább 2 karakter szükséges a kereséshez.</p>
        ) : loading ? (
          <p className="loading">Keresés...</p>
        ) : !data?.success ? (
          <p className="no-result">{data?.message || 'Nincs találat.'}</p>
        ) : (
          <>
            <p style={{ textAlign: 'center', color: 'rgba(255,255,255,0.7)', marginBottom: 16, fontSize: '0.85rem' }}>
              {data.count} találat
            </p>
            {data.data.map(v => (
              <div key={v.visit_id} className="search-card">
                <div className="s-title">{v.visit_name}</div>
                <div className="s-museum">{v.museum_name} – {v.city}</div>
                <div className="s-desc">{v.description}</div>
                <div className="s-meta">
                  <span className="v-badge">{v.type_name}</span>
                  <span className="v-badge blue">{v.visit_time} óra</span>
                </div>
              </div>
            ))}
          </>
        )}
      </div>
    </div>
  )
}