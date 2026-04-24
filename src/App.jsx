import { Routes, Route } from 'react-router-dom'
import { ThemeProvider } from './context/ThemeContext'
import { InvoiceProvider } from './context/InvoiceContext'
import Header from './components/Header'
import InvoiceForm from './components/InvoiceForm'
import InvoiceList from './pages/InvoiceList'
import InvoiceDetail from './pages/InvoiceDetail'

export default function App() {
  return (
    <ThemeProvider>
      <InvoiceProvider>
        <div className="app-layout">
          <Header />
          <main className="main-content">
            <Routes>
              <Route path="/" element={<InvoiceList />} />
              <Route path="/invoice/:id" element={<InvoiceDetail />} />
            </Routes>
          </main>
          <InvoiceForm />
        </div>
      </InvoiceProvider>
    </ThemeProvider>
  )
}
