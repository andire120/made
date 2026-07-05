import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { api } from '../services/api'
import TopBar from '../components/TopBar.jsx'

const STEPS = ['기본 정보', '과정', '결과/느낀점']

const EMPTY = {
  title: '',
  subject: '',
  project_type: '',
  role: '',
  process: '',
  result: '',
  reflection: '',
  keywords: '',
}

export default function RecordFormPage() {
  const { id } = useParams()
  const isEdit = !!id
  const navigate = useNavigate()

  const [form, setForm] = useState(EMPTY)
  const [step, setStep] = useState(0)
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (isEdit) {
      api.getRecord(id).then(setForm).catch((e) => setError(e.message))
    }
  }, [id])

  function update(field, value) {
    setForm((f) => ({ ...f, [field]: value }))
  }

  async function handleSave() {
    setError('')
    setSaving(true)
    try {
      if (isEdit) {
        await api.updateRecord(id, form)
      } else {
        await api.createRecord(form)
      }
      navigate('/')
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete() {
    if (!confirm('이 활동 기록을 삭제할까요?')) return
    await api.deleteRecord(id)
    navigate('/')
  }

  const isLastStep = step === STEPS.length - 1

  return (
    <>
      <TopBar
        title={isEdit ? '활동 기록 수정' : '새 활동 기록'}
        right={
          isEdit && (
            <button className="link" onClick={handleDelete}>
              삭제
            </button>
          )
        }
      />
      <div className="page">
        <div className="step-dots">
          {STEPS.map((_, i) => (
            <span key={i} className={i === step ? 'active' : ''} />
          ))}
        </div>
        <p className="section-title">{STEPS[step]}</p>

        {error && <div className="error-banner">{error}</div>}

        {step === 0 && (
          <>
            <div className="field">
              <label>활동명 *</label>
              <input
                value={form.title}
                onChange={(e) => update('title', e.target.value)}
                placeholder="예: 교내 과학 탐구 프로젝트"
              />
            </div>
            <div className="field">
              <label>과목/교과</label>
              <input
                value={form.subject || ''}
                onChange={(e) => update('subject', e.target.value)}
                placeholder="예: 통합과학"
              />
            </div>
            <div className="field">
              <label>활동 유형</label>
              <input
                value={form.project_type || ''}
                onChange={(e) => update('project_type', e.target.value)}
                placeholder="예: 수행평가 / 동아리 / 프로젝트"
              />
            </div>
          </>
        )}

        {step === 1 && (
          <>
            <div className="field">
              <label>맡은 역할</label>
              <input
                value={form.role || ''}
                onChange={(e) => update('role', e.target.value)}
                placeholder="예: 조장, 자료 조사 담당"
              />
            </div>
            <div className="field">
              <label>수행 과정</label>
              <textarea
                rows={5}
                value={form.process || ''}
                onChange={(e) => update('process', e.target.value)}
                placeholder="어떤 과정을 거쳤는지 적어주세요"
              />
            </div>
          </>
        )}

        {step === 2 && (
          <>
            <div className="field">
              <label>성과 및 결과</label>
              <textarea
                rows={4}
                value={form.result || ''}
                onChange={(e) => update('result', e.target.value)}
                placeholder="활동을 통해 얻은 결과나 성과"
              />
            </div>
            <div className="field">
              <label>느낀점 / 배운점</label>
              <textarea
                rows={4}
                value={form.reflection || ''}
                onChange={(e) => update('reflection', e.target.value)}
                placeholder="활동을 통해 배운 점이나 느낀 점"
              />
            </div>
            <div className="field">
              <label>키워드 (쉼표로 구분)</label>
              <input
                value={form.keywords || ''}
                onChange={(e) => update('keywords', e.target.value)}
                placeholder="예: 탐구, 협업, 발표력"
              />
            </div>
          </>
        )}
      </div>

      <div className="bottom-bar">
        {step > 0 && (
          <button className="btn btn-ghost" onClick={() => setStep((s) => s - 1)}>
            이전
          </button>
        )}
        {!isLastStep ? (
          <button
            className="btn btn-primary btn-block"
            onClick={() => setStep((s) => s + 1)}
            disabled={step === 0 && !form.title}
          >
            다음
          </button>
        ) : (
          <button className="btn btn-primary btn-block" onClick={handleSave} disabled={saving}>
            {saving ? '저장 중...' : '저장하기'}
          </button>
        )}
      </div>
    </>
  )
}
