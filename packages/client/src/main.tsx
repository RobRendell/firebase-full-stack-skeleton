import './main.scss'

import {StrictMode} from 'react'
import {createRoot} from 'react-dom/client'

import App from './container/app.tsx'

createRoot(document.getElementById('root')!).render(
    <StrictMode>
        <App/>
    </StrictMode>,
)
