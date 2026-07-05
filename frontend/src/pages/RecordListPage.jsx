import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { api } from '../services/api'
import { useAuth } from '../store/AuthContext.jsx'
import TopBar from '../components/TopBar.jsx'

export default function RecordListPage() {
  const { logout } = useAuth()
  const navigate = useNavigate()
  const [records, setRecords] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    load()
  }, [])

  async function load() {
    setLoading(true)
    try {
      const data = await api.listRecords()
      setRecords(data)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  function handleLogout() {
    logout()
    navigate('/login')
  }

  return (
    <>
      <TopBar
        title="활동 기록"
        right={
          <button className="link" onClick={handleLogout}>
            로그아웃
          </button>
        }
      />
      <div className="page">
        {error && <div className="error-banner">{error}</div>}

        {!loading && records.length === 0 && (
          <div className="empty-state">
            <div className="stamp-icon">✎</div>
            <p>아직 기록된 활동이 없어요.</p>
            <p>첫 활동을 입력하고 생기부 문장으로 만들어보세요.</p>
          </div>
        )}

        {records.map((r) => (
          <div
            key={r.id}
            className="card record-card"
            onClick={() => navigate(`/records/${r.id}/edit`)}
          >
            <h3>{r.title}</h3>
            <div className="tag-row">
              {r.subject && <span className="tag">{r.subject}</span>}
              {r.project_type && <span className="tag">{r.project_type}</span>}
              {r.role && <span className="tag">{r.role}</span>}
            </div>
            {r.result && <p className="snippet">{r.result}</p>}
          </div>
        ))}
      </div>

      <div className="bottom-bar" style={{ flexDirection: 'column' }}>
        {records.length > 0 && (
          <button className="btn btn-stamp btn-block" onClick={() => navigate('/generate')}>
            생기부 문장 생성하기
          </button>
        )}
        <Link to="/records/new">
          <button className="btn btn-ghost btn-block">+ 새 활동 기록</button>
        </Link>
      </div>
    </>
  )
}
