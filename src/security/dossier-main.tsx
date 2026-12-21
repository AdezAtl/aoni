import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '../index.css'
import { DossierPage } from './DossierPage'

document.documentElement.classList.add('js')

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <DossierPage />
  </StrictMode>,
)
