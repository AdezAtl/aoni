import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '../index.css'
import { startCursor } from '../lib/cursor'
import { DronesPage } from './DronesPage'

document.documentElement.classList.add('js')
startCursor()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <DronesPage />
  </StrictMode>,
)
