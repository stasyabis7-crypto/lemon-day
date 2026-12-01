import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { domAnimation, LazyMotion } from 'motion/react'
import './index.css'
import './FirstScreen.css'
import './MobileHero.css'
import App from './App.tsx'
import { observeHero } from './heroMotion'

observeHero()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <LazyMotion features={domAnimation} strict>
      <App />
    </LazyMotion>
  </StrictMode>,
)
