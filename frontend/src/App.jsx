import { Navigate, Route, Routes } from 'react-router-dom'
import { useAuth } from './store/AuthContext.jsx'
import LoginPage from './pages/LoginPage.jsx'
import SignupPage from './pages/SignupPage.jsx'
import RecordListPage from './pages/RecordListPage.jsx'
import RecordFormPage from './pages/RecordFormPage.jsx'
import GeneratePage from './pages/GeneratePage.jsx'

function PrivateRoute({ children }) {
  const { loggedIn } = useAuth()
  if (!loggedIn) return <Navigate to="/login" replace />
  return children
}

export default function App() {
  return (
    <div className="app-shell">
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/signup" element={<SignupPage />} />
        <Route
          path="/"
          element={
            <PrivateRoute>
              <RecordListPage />
            </PrivateRoute>
          }
        />
        <Route
          path="/records/new"
          element={
            <PrivateRoute>
              <RecordFormPage />
            </PrivateRoute>
          }
        />
        <Route
          path="/records/:id/edit"
          element={
            <PrivateRoute>
              <RecordFormPage />
            </PrivateRoute>
          }
        />
        <Route
          path="/generate"
          element={
            <PrivateRoute>
              <GeneratePage />
            </PrivateRoute>
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </div>
  )
}
