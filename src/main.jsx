import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from './router'
import App from './App'
import { LanguageProvider } from './i18n'
import { ContentProvider } from './cms/ContentContext'
import './styles.css'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <LanguageProvider>
        <ContentProvider>
          <App />
        </ContentProvider>
      </LanguageProvider>
    </BrowserRouter>
  </React.StrictMode>,
)
