import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { api } from '../services/api'
import TopBar from '../components/TopBar.jsx'

const STYLES = ['간결', '표준', '상세']

export default function GeneratePage() {
  const navigate = useNavigate()
  const [records, setRecords] = useState([])
  const [selected, setSelected] = useState([])
  const [style, setStyle] = useState('표준')
  const [result, setResult] = useState(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    api.listRecords().then(setRecords).catch((e) => setError(e.message))
  }, [])

  function toggle(id) {
    setSelected((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]))
  }

  async function handleGenerate() {
    setError('')
    setResult(null)
    setLoading(true)
    try {
      const data = await api.generateReportCard({ record_ids: selected, style })
      setResult(data)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  function handleCopy() {
    navigator.clipboard.writeText(result.generated_text)
    setCopied(true)
    setTimeout(() => setCopied(false), 1500)
  }

  return (
    <>
      <TopBar title="생기부 문장 생성" right={<button className="link" onClick={() => navigate('/')}>닫기</button>} />
      <div className="page">
        {error && <div className="error-banner">{error}</div>}

        <p className="section-title">문장으로 정리할 활동을 선택하세요</p>
        {records.map((r) => (
          <div
            key={r.id}
            className="card record-card"
            onClick={() => toggle(r.id)}
            style={{ borderColor: selected.includes(r.id) ? 'var(--moss)' : undefined }}
          >
            <div className={`select-check ${selected.includes(r.id) ? 'checked' : ''}`}>
              {selected.includes(r.id) ? '✓' : ''}
            </div>
            <h3>{r.title}</h3>
            <div className="tag-row">
              {r.subject && <span className="tag">{r.subject}</span>}
              {r.project_type && <span className="tag">{r.project_type}</span>}
            </div>
          </div>
        ))}

        <p className="section-title">문장 스타일</p>
        <div className="style-options">
          {STYLES.map((s) => (
            <button key={s} className={style === s ? 'active' : ''} onClick={() => setStyle(s)}>
              {s}
            </button>
          ))}
        </div>

        {result && (
          <>
            <p className="section-title">생성 결과</p>
            <div className="result-box">{result.generated_text}</div>
            <button className="btn btn-ghost btn-block" onClick={handleCopy}>
              {copied ? '복사됨!' : '결과 복사하기'}
            </button>
          </>
        )}
      </div>

      <div className="bottom-bar">
        <button
          className="btn btn-stamp btn-block"
          onClick={handleGenerate}
          disabled={selected.length === 0 || loading}
        >
          {loading ? '생성 중...' : result ? '다시 생성하기' : '생기부 문장 생성'}
        </button>
      </div>
    </>
  )
}
