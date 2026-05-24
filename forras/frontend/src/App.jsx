import React from 'react'
import { Routes, Route } from 'react-router-dom'
import MyMenu from './components/MyMenu'
import Home from './components/Home'
import Attractions from './components/Attractions'
import SearchResult from './components/SearchResult'

export default function App() {
  return (
    <>
      <MyMenu />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/cities/:id" element={<Attractions />} />
        <Route path="/search/:keyword" element={<SearchResult />} />
      </Routes>
    </>
  )
}