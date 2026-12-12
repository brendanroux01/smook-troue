import { lazy, Suspense } from 'react'
import { Routes, Route, Link } from 'react-router-dom'
import Layout from './components/Layout'
import Home from './pages/Home'
import Story from './pages/Story'
import Program from './pages/Program'
import Venues from './pages/Venues'
import Stay from './pages/Stay'
import DressCode from './pages/DressCode'
import Food from './pages/Food'
import Gifts from './pages/Gifts'
import Photos from './pages/Photos'
import Upload from './pages/Upload'
import Faq from './pages/Faq'
import Rsvp from './pages/Rsvp'

const Admin = lazy(() => import('./admin/Admin'))

function NotFound() {
  return (
    <div className="card narrow center">
      <h1>Bladsy nie gevind nie</h1>
      <p><Link to="/">Terug na die tuisblad</Link></p>
    </div>
  )
}

export default function App() {
  return (
    <Routes>
      <Route path="/admin" element={<Suspense fallback={<p className="center">Laai…</p>}><Admin /></Suspense>} />
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="ons-storie" element={<Story />} />
        <Route path="die-troudag" element={<Program />} />
        <Route path="aanwysings" element={<Venues />} />
        <Route path="verblyf" element={<Stay />} />
        <Route path="dragkode" element={<DressCode />} />
        <Route path="kos-en-drank" element={<Food />} />
        <Route path="trougeskenke" element={<Gifts />} />
        <Route path="fotos" element={<Photos />} />
        <Route path="oplaai" element={<Upload />} />
        <Route path="vrae" element={<Faq />} />
        <Route path="rsvp/:code?" element={<Rsvp />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  )
}
