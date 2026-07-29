import { useState, computed } from 'react'

const roleLabels: Record<string, string> = {
  developer: '💻 Developer', designer: '🎨 Designer', manager: '📋 Manager', other: '🔹 Other',
}

interface Props { onLog: (text: string) => void }

export default function ProfileForm({ onLog }: Props) {
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [bio, setBio] = useState('')
  const [role, setRole] = useState('')
  const [skills, setSkills] = useState<string[]>([])
  const [skillInput, setSkillInput] = useState('')
  const [accepted, setAccepted] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)

  const [errors, setErrors] = useState<Record<string, string>>({})

  const roleLabel = role ? roleLabels[role] || 'Not set' : 'Not set'

  const avatarLetter = fullName ? fullName.charAt(0).toUpperCase() : '?'

  function addSkill() {
    const s = skillInput.trim()
    if (s && !skills.includes(s)) {
      setSkills(prev => [...prev, s])
      onLog(`Added skill: "${s}"`)
    }
    setSkillInput('')
  }

  function removeSkill(skill: string) {
    setSkills(prev => prev.filter(s => s !== skill))
    onLog(`Removed skill: "${skill}"`)
  }

  function validate() {
    const errs: Record<string, string> = {}
    if (!fullName.trim()) errs.fullName = 'Name is required'
    else if (fullName.trim().length < 2) errs.fullName = 'Name must be at least 2 characters'

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!email.trim()) errs.email = 'Email is required'
    else if (!emailRegex.test(email)) errs.email = 'Invalid email format'

    if (!bio.trim()) errs.bio = 'Bio is required'
    else if (bio.trim().length < 10) errs.bio = 'Bio must be at least 10 characters'

    if (!role) errs.role = 'Please select a role'
    if (!accepted) errs.accepted = 'You must accept the terms'

    setErrors(errs)
    return Object.keys(errs).length === 0
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!validate()) { onLog('Profile form validation failed'); return }
    setSubmitting(true)
    onLog(`Profile submitted for ${fullName}`)
    setTimeout(() => {
      setSubmitting(false)
      setSubmitted(true)
      setTimeout(() => setSubmitted(false), 3000)
    }, 800)
  }

  return (
    <div className="pf">
      <p className="section-desc">A profile form with reactive validation, character counters, and live preview.</p>

      <div className="form-preview-layout">
        <form className="form-fields" onSubmit={handleSubmit}>
          <div className="field">
            <label>Full Name <span className="char-count">{fullName.length}/50</span></label>
            <input value={fullName} onChange={e => setFullName(e.target.value)} maxLength={50} className={errors.fullName ? 'invalid' : ''} placeholder="John Doe" />
            {errors.fullName && <span className="field-error">{errors.fullName}</span>}
          </div>
          <div className="field">
            <label>Email</label>
            <input value={email} onChange={e => setEmail(e.target.value)} type="email" className={errors.email ? 'invalid' : ''} placeholder="john@example.com" />
            {errors.email && <span className="field-error">{errors.email}</span>}
          </div>
          <div className="field">
            <label>Bio</label>
            <textarea value={bio} onChange={e => setBio(e.target.value)} maxLength={200} rows={3} className={errors.bio ? 'invalid' : ''} placeholder="Tell us about yourself..." />
            <div className="field-footer">
              {errors.bio && <span className="field-error">{errors.bio}</span>}
              <span className={`char-count${bio.length > 180 ? ' warn' : ''}`}>{bio.length}/200</span>
            </div>
          </div>
          <div className="field">
            <label>Role</label>
            <select value={role} onChange={e => setRole(e.target.value)} className={errors.role ? 'invalid' : ''}>
              <option value="">Select a role...</option>
              <option value="developer">Developer</option>
              <option value="designer">Designer</option>
              <option value="manager">Manager</option>
              <option value="other">Other</option>
            </select>
            {errors.role && <span className="field-error">{errors.role}</span>}
          </div>
          <div className="field">
            <label>Skills</label>
            <div className="skills-input">
              <input value={skillInput} onChange={e => setSkillInput(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); addSkill() } }} placeholder="Type and press Enter..." />
              <button type="button" className="add-skill-btn" onClick={addSkill}>Add</button>
            </div>
            <div className="skill-tags">
              {skills.map(s => (
                <span key={s} className="skill-tag" onClick={() => removeSkill(s)}>{s} ✕</span>
              ))}
            </div>
          </div>
          <div className="field checkbox-field">
            <label className="checkbox-label">
              <input type="checkbox" checked={accepted} onChange={e => setAccepted(e.target.checked)} />
              <span className="checkmark"></span>
              I accept the terms and conditions
            </label>
            {errors.accepted && <span className="field-error">{errors.accepted}</span>}
          </div>
          <button type="submit" className="submit-btn" disabled={submitting}>{submitting ? 'Saving...' : 'Save Profile'}</button>
        </form>

        <div className="live-preview">
          <h4>Live Preview</h4>
          <div className="preview-card">
            <div className="preview-avatar">{avatarLetter}</div>
            <div className="preview-info">
              <span className="preview-name">{fullName || 'Your Name'}</span>
              <span className="preview-email">{email || 'email@example.com'}</span>
              <span className="preview-role">{roleLabel}</span>
            </div>
            <p className="preview-bio">{bio || 'Your bio will appear here...'}</p>
            {skills.length > 0 && <div className="preview-skills">{skills.map(s => <span key={s} className="preview-skill">{s}</span>)}</div>}
          </div>
        </div>
      </div>

      {submitted && (
        <div className="submitted-msg">
          <span className="submitted-icon">✅</span>
          <div>
            <strong>Profile saved!</strong>
            <p>{fullName} · {role ? roleLabel : 'No role'} · {skills.length} skills</p>
          </div>
        </div>
      )}

      <style>{`
        .pf { display: flex; flex-direction: column; gap: 20px; }
        .form-preview-layout { display: grid; grid-template-columns: 1fr 1fr; gap: 24px; }
        @media (max-width: 768px) { .form-preview-layout { grid-template-columns: 1fr; } }
        .form-fields { display: flex; flex-direction: column; gap: 16px; }
        .field { display: flex; flex-direction: column; gap: 4px; }
        .field label { font-size: 0.85rem; font-weight: 600; color: var(--text-primary); display: flex; justify-content: space-between; align-items: center; }
        .field input, .field textarea, .field select { padding: 10px 12px; border: 1px solid var(--border-color); border-radius: 8px; background: var(--input-bg); color: var(--text-primary); font-size: 0.9rem; outline: none; }
        .field input:focus, .field textarea:focus, .field select:focus { border-color: var(--accent); }
        .invalid { border-color: #d32f2f !important; }
        .field-error { font-size: 0.78rem; color: #d32f2f; }
        .field-footer { display: flex; justify-content: space-between; align-items: center; }
        .char-count { font-size: 0.75rem; color: #bbb; font-weight: normal; }
        .char-count.warn { color: #ff9800; }
        .skills-input { display: flex; gap: 8px; }
        .skills-input input { flex: 1; padding: 10px 12px; border: 1px solid var(--border-color); border-radius: 8px; background: var(--input-bg); color: var(--text-primary); font-size: 0.9rem; outline: none; }
        .add-skill-btn { padding: 8px 16px; font-size: 0.8rem; background: var(--accent); color: white; border: none; border-radius: 6px; cursor: pointer; }
        .skill-tags { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 4px; }
        .skill-tag { padding: 4px 10px; font-size: 0.8rem; cursor: pointer; background: rgba(102,126,234,0.1); color: var(--accent); border: 1px solid rgba(102,126,234,0.3); border-radius: 14px; }
        .skill-tag:hover { background: rgba(211,47,47,0.1); color: #d32f2f; border-color: #d32f2f; }
        .checkbox-field { flex-direction: row; align-items: center; gap: 8px; flex-wrap: wrap; }
        .checkbox-label { display: flex; align-items: center; gap: 10px; cursor: pointer; font-size: 0.85rem !important; font-weight: normal !important; }
        .checkbox-label input { position: absolute; opacity: 0; }
        .checkmark { width: 20px; height: 20px; border: 2px solid var(--border-color); border-radius: 4px; display: flex; align-items: center; justify-content: center; }
        .checkbox-label input:checked ~ .checkmark { background: var(--accent); border-color: var(--accent); }
        .checkbox-label input:checked ~ .checkmark:after { content: '✓'; color: white; font-size: 0.7rem; font-weight: bold; }
        .submit-btn { padding: 14px; font-size: 1rem; font-weight: 600; background: linear-gradient(135deg, #667eea, #764ba2); color: white; border: none; border-radius: 10px; cursor: pointer; }
        .submit-btn:hover { filter: brightness(1.1); transform: translateY(-1px); }
        .submit-btn:disabled { opacity: 0.6; cursor: not-allowed; transform: none; }
        .live-preview h4 { margin: 0 0 12px 0; color: var(--text-primary); font-size: 0.9rem; }
        .preview-card { padding: 24px; background: var(--card-bg); border: 1px solid var(--border-color); border-radius: 12px; display: flex; flex-direction: column; align-items: center; gap: 12px; text-align: center; }
        .preview-avatar { width: 64px; height: 64px; border-radius: 50%; background: linear-gradient(135deg, #667eea, #764ba2); color: white; display: flex; align-items: center; justify-content: center; font-size: 1.5rem; font-weight: bold; }
        .preview-info { display: flex; flex-direction: column; gap: 2px; }
        .preview-name { font-weight: 700; color: var(--text-primary); font-size: 1rem; }
        .preview-email { color: var(--text-secondary); font-size: 0.8rem; }
        .preview-role { color: var(--accent); font-size: 0.85rem; margin-top: 4px; }
        .preview-bio { color: var(--text-secondary); font-size: 0.85rem; line-height: 1.4; margin: 0; }
        .preview-skills { display: flex; flex-wrap: wrap; gap: 6px; justify-content: center; }
        .preview-skill { padding: 4px 10px; font-size: 0.75rem; background: rgba(0,220,130,0.1); color: #00a86b; border-radius: 12px; }
        .submitted-msg { display: flex; align-items: center; gap: 12px; padding: 16px; background: rgba(0,220,130,0.1); color: #00a86b; border: 1px solid rgba(0,220,130,0.3); border-radius: 8px; font-weight: 500; }
        .submitted-icon { font-size: 1.5rem; flex-shrink: 0; }
        .submitted-msg strong { display: block; margin-bottom: 2px; }
        .submitted-msg p { margin: 0; font-size: 0.8rem; opacity: 0.8; font-weight: normal; }
      `}</style>
    </div>
  )
}
