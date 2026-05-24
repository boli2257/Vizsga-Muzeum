import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { FaHome, FaSearch } from 'react-icons/fa'

export default function MyMenu() {
  const [query, setQuery] = useState('')
  const navigate = useNavigate()

  const handleSearch = () => {
    if (query.trim().length < 2) return
    navigate(`/search/${encodeURIComponent(query.trim())}`)
  }

  return (
    <nav style={S.nav}>
      <button style={S.homeBtn} onClick={() => navigate('/')}>
        <FaHome /> Múzeumlátogatások
      </button>
      <div style={S.searchWrap}>
        <input
          style={S.input}
          type="text"
          placeholder="Keresés (min. 3 karakter)..."
          value={query}
          onChange={e => setQuery(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && handleSearch()}
        />
        <button style={S.searchBtn} onClick={handleSearch}>
          <FaSearch />
        </button>
      </div>
    </nav>
  )
}

const S = {
  nav: {
    position: 'fixed', top: 0, left: 0, right: 0, height: '56px',
    zIndex: 100, display: 'flex', alignItems: 'center',
    justifyContent: 'space-between', padding: '0 20px',
    background: 'rgba(10,10,15,0.88)',
    backdropFilter: 'blur(12px)',
    borderBottom: '1px solid rgba(255,255,255,0.1)',
    gap: '12px',
  },
  homeBtn: {
    display: 'flex', alignItems: 'center', gap: '8px',
    background: 'none', border: 'none', color: '#fff',
    cursor: 'pointer', fontWeight: 700, fontSize: '0.95rem',
    whiteSpace: 'nowrap',
  },
  searchWrap: {
    display: 'flex', alignItems: 'center',
    background: 'rgba(255,255,255,0.1)',
    border: '1px solid rgba(255,255,255,0.2)',
    borderRadius: '8px', overflow: 'hidden',
    height: '36px', flex: 1, maxWidth: '320px',
  },
  input: {
    background: 'none', border: 'none', outline: 'none',
    color: '#fff', padding: '0 12px', flex: 1,
    fontSize: '0.85rem', fontFamily: 'inherit',
  },
  searchBtn: {
    background: '#c8a84b', border: 'none', color: '#fff',
    padding: '0 14px', height: '100%', cursor: 'pointer',
    fontSize: '0.85rem',
  },
}