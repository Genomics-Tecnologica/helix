import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
const root = createRoot(document.getElementById('root')!)
if (import.meta.env.DEV && location.pathname === '/prototypes/services') {
  void import('./experiments/services/ServicesExperiment').then(
    ({ ServicesExperiment }) =>
      root.render(
        <StrictMode>
          <ServicesExperiment />
        </StrictMode>,
      ),
  )
} else {
  void import('./app/App').then(({ App }) =>
    root.render(
      <StrictMode>
        <App />
      </StrictMode>,
    ),
  )
}
