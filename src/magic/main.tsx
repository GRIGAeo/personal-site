import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '../index.css'
import '../i18n'
import { MagicApp } from './MagicApp'

const container = document.getElementById('root')

if (!container) {
  throw new Error('Не найден элемент #root в magic.html')
}

createRoot(container).render(
  <StrictMode>
    <MagicApp />
  </StrictMode>,
)
