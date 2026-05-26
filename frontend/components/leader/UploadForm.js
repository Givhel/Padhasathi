'use client'
import { useState } from 'react'
import { api } from '@/utils/api'

const SYLLABUS = {
  physics: {
    grade11: [
      { name: "Physical Quantities", topics: ["Fundamental quantities", "Derived quantities", "SI units", "Dimensional analysis"] },
      { name: "Vectors", topics: ["Scalar and vector", "Vector addition", "Resolution of vectors", "Dot product", "Cross product"] },
      { name: "Kinematics", topics: ["Equations of motion", "Projectile motion", "Relative velocity"] },
      { name: "Newton's Laws", topics: ["First law", "Second law F=ma", "Third law", "Friction", "Circular motion"] },
      { name: "Work Energy Power", topics: ["Work done", "Kinetic energy", "Potential energy", "Conservation of energy"] },
      { name: "Gravitation", topics: ["Newton's law of gravitation", "Escape velocity", "Satellites", "Kepler's laws"] },
      { name: "SHM", topics: ["SHM definition", "Spring-mass system", "Simple pendulum", "Energy in SHM"] },
      { name: "Waves", topics: ["Types of waves", "Wave equation", "Standing waves", "Doppler effect"] },
      { name: "Heat and Thermodynamics", topics: ["Thermal expansion", "Specific heat", "Laws of thermodynamics"] },
      { name: "Optics", topics: ["Reflection", "Refraction", "Lenses", "Interference", "Diffraction"] },
    ],
    grade12: [
      { name: "Electric Field", topics: ["Coulomb's law", "Electric field", "Gauss's law", "Electric potential"] },
      { name: "Current Electricity", topics: ["Ohm's law", "Kirchhoff's laws", "Wheatstone bridge"] },
      { name: "Magnetic Field", topics: ["Biot-Savart law", "Ampere's law", "Electromagnetic induction"] },
      { name: "Modern Physics", topics: ["Photoelectric effect", "Bohr model", "Nuclear reactions", "Radioactivity"] },
      { name: "Semiconductors", topics: ["p-n junction", "Diodes", "Transistors", "Logic gates"] },
    ],
  },
  chemistry: {
    grade11: [
      { name: "Basic Concepts", topics: ["Atomic theory", "Mole concept", "Stoichiometry"] },
      { name: "Atomic Structure", topics: ["Bohr model", "Quantum numbers", "Electronic configuration"] },
      { name: "Chemical Bonding", topics: ["Ionic bonding", "Covalent bonding", "VSEPR theory", "Hybridization"] },
      { name: "States of Matter", topics: ["Gas laws", "Kinetic theory", "Ideal gas equation"] },
      { name: "Chemical Equilibrium", topics: ["Le Chatelier's principle", "Equilibrium constant", "Buffer solutions"] },
      { name: "Organic Chemistry Basics", topics: ["IUPAC nomenclature", "Isomerism", "Hydrocarbons"] },
    ],
    grade12: [
      { name: "Electrochemistry", topics: ["Electrolysis", "Galvanic cells", "Nernst equation"] },
      { name: "Chemical Kinetics", topics: ["Rate of reaction", "Order of reaction", "Catalysis"] },
      { name: "Organic Reactions", topics: ["Alcohols", "Aldehydes ketones", "Carboxylic acids", "Amines"] },
    ],
  },
  biology: {
    grade11: [
      { name: "Cell Biology", topics: ["Cell structure", "Cell organelles", "Mitosis", "Meiosis"] },
      { name: "Biomolecules", topics: ["Carbohydrates", "Proteins", "Lipids", "Enzymes"] },
      { name: "Plant Anatomy", topics: ["Tissues", "Root structure", "Stem structure", "Leaf structure"] },
      { name: "Plant Physiology", topics: ["Photosynthesis", "Respiration", "Transpiration"] },
      { name: "Animal Diversity", topics: ["Classification", "Porifera", "Arthropoda", "Chordata"] },
    ],
    grade12: [
      { name: "Human Anatomy", topics: ["Digestive system", "Respiratory system", "Circulatory system", "Nervous system"] },
      { name: "Genetics", topics: ["Mendel's laws", "Monohybrid cross", "DNA structure", "Protein synthesis"] },
      { name: "Evolution", topics: ["Natural selection", "Evidence of evolution", "Human evolution"] },
      { name: "Ecology", topics: ["Ecosystem", "Food chain", "Biogeochemical cycles"] },
    ],
  },
  mathematics: {
    grade11: [
      { name: "Algebra", topics: ["Complex numbers", "Quadratic equations", "Sequences and series", "Binomial theorem"] },
      { name: "Trigonometry", topics: ["Trigonometric ratios", "Identities", "Inverse trigonometry"] },
      { name: "Coordinate Geometry", topics: ["Straight lines", "Circles", "Conic sections"] },
      { name: "Calculus", topics: ["Limits", "Continuity", "Derivatives"] },
      { name: "Statistics", topics: ["Measures of dispersion", "Probability", "Permutation combination"] },
    ],
    grade12: [
      { name: "Matrices and Determinants", topics: ["Matrix operations", "Inverse matrix", "Cramer's rule"] },
      { name: "Vectors", topics: ["Vector algebra", "Scalar product", "Vector product"] },
      { name: "Integration", topics: ["Indefinite integrals", "Definite integrals", "Differential equations"] },
      { name: "3D Geometry", topics: ["Direction cosines", "Plane equations", "Line equations"] },
    ],
  },
}

const SUBJECT_CFG = {
  physics: { icon: '📚', label: 'Physics', color: '#60a5fa' },
  chemistry: { icon: '🧪', label: 'Chemistry', color: '#c084fc' },
  biology: { icon: '🧬', label: 'Biology', color: '#4ade80' },
  mathematics: { icon: '📐', label: 'Mathematics', color: '#f5a623' },
}

export default function UploadForm({ user, onSuccess }) {
  const [step, setStep] = useState(1)
  const [subject, setSubject] = useState(null)
  const [chapter, setChapter] = useState('')
  const [topics, setTopics] = useState([])
  const [formulas, setFormulas] = useState('')
  const [examples, setExamples] = useState('')
  const [notes, setNotes] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [result, setResult] = useState(null)

  const grade = user?.grade === '12' ? 'grade12' : 'grade11'
  const subjects = ['physics', 'chemistry']
  if (user?.stream === 'bio') subjects.push('biology')
  if (user?.stream === 'physical') subjects.push('mathematics')

  const chapters = subject ? (SYLLABUS[subject]?.[grade] || []) : []
  const chapterData = chapters.find(c => c.name === chapter)

  const toggleTopic = (t) => setTopics(prev => prev.includes(t) ? prev.filter(x => x !== t) : [...prev, t])

  const handleSubmit = async () => {
    if (!subject || !chapter || topics.length === 0) return
    setIsSubmitting(true); setStep(3)
    try {
      const data = await api.uploadNotes({ subject, chapter_name: chapter, topics_covered: topics, key_formulas: formulas, class_examples: examples, additional_notes: notes })
      setResult(data); setStep(4); onSuccess?.()
    } catch (err) { console.error(err); setStep(2); alert('Failed: ' + err.message) }
    finally { setIsSubmitting(false) }
  }

  const reset = () => { setStep(1); setSubject(null); setChapter(''); setTopics([]); setFormulas(''); setExamples(''); setNotes(''); setResult(null) }

  // Step 1: Subject
  if (step === 1) return (
    <div style={{ animation: 'slideInUp 0.4s ease' }}>
      <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '18px', fontWeight: 600, marginBottom: '8px' }}>Select Today's Subject</h3>
      <p style={{ color: 'var(--text-muted)', fontSize: '14px', marginBottom: '24px' }}>Which subject did your class cover today?</p>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '16px' }}>
        {subjects.map(s => {
          const c = SUBJECT_CFG[s]
          return (<button key={s} onClick={() => { setSubject(s); setStep(2) }} style={{ padding: '28px 20px', borderRadius: '20px', background: `${c.color}08`, border: `1px solid ${c.color}20`, cursor: 'pointer', textAlign: 'center', transition: 'all 0.3s' }}
            onMouseOver={e => { e.currentTarget.style.transform = 'translateY(-4px)'; e.currentTarget.style.boxShadow = `0 12px 30px ${c.color}15` }}
            onMouseOut={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = 'none' }}>
            <div style={{ fontSize: '40px', marginBottom: '12px' }}>{c.icon}</div>
            <div style={{ fontFamily: 'var(--font-display)', fontSize: '18px', fontWeight: 700, color: c.color }}>{c.label}</div>
          </button>)
        })}
      </div>
    </div>
  )

  // Step 3: Processing
  if (step === 3) return (
    <div style={{ textAlign: 'center', padding: '60px 20px', animation: 'fadeIn 0.3s ease' }}>
      <div style={{ fontSize: '64px', marginBottom: '24px', animation: 'float 2s ease-in-out infinite' }}>✨</div>
      <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '20px', fontWeight: 700, marginBottom: '12px' }}>Generating questions from your notes...</h3>
      <p style={{ color: 'var(--text-muted)', fontSize: '14px', marginBottom: '32px' }}>Creating CEE & IOE level questions from your notes. ~15 seconds...</p>
      <div className="loading-dots" style={{ justifyContent: 'center' }}><span /><span /><span /></div>
    </div>
  )

  // Step 4: Success
  if (step === 4 && result) return (
    <div style={{ textAlign: 'center', padding: '40px 20px', animation: 'scaleIn 0.4s ease' }}>
      <div style={{ fontSize: '64px', marginBottom: '16px' }}>✅</div>
      <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '24px', fontWeight: 800, color: '#00d4aa', marginBottom: '8px' }}>{result.questions_generated_count} Questions Generated!</h3>
      <p style={{ color: 'var(--text-secondary)', fontSize: '15px', marginBottom: '32px', lineHeight: 1.6 }}>Questions are now live for your section students.</p>
      <button onClick={reset} className="btn btn-success btn-lg">Upload Another Subject</button>
    </div>
  )

  // Step 2: Form
  return (
    <div style={{ animation: 'slideInUp 0.4s ease' }}>
      <button onClick={() => setStep(1)} style={{ background: 'none', color: 'var(--text-muted)', fontSize: '14px', marginBottom: '20px', padding: 0, cursor: 'pointer' }}>← Change subject</button>
      <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '6px 14px', borderRadius: '999px', background: `${SUBJECT_CFG[subject].color}12`, color: SUBJECT_CFG[subject].color, fontSize: '13px', fontWeight: 600, marginBottom: '24px', border: `1px solid ${SUBJECT_CFG[subject].color}25` }}>
        {SUBJECT_CFG[subject].icon} {SUBJECT_CFG[subject].label}
      </div>

      <div className="form-group">
        <label className="form-label">Chapter Name *</label>
        <select value={chapter} onChange={e => { setChapter(e.target.value); setTopics([]) }} className="input-field" style={{ appearance: 'auto', cursor: 'pointer' }}>
          <option value="">Select a chapter...</option>
          {chapters.map(ch => <option key={ch.name} value={ch.name} style={{ background: '#1a1a2e', color: '#fff' }}>{ch.name}</option>)}
        </select>
      </div>

      {chapterData && (
        <div className="form-group">
          <label className="form-label">Topics Covered Today *</label>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
            {chapterData.topics.map(t => {
              const sel = topics.includes(t)
              return (<button key={t} onClick={() => toggleTopic(t)} style={{ padding: '8px 16px', borderRadius: '999px', background: sel ? `${SUBJECT_CFG[subject].color}15` : 'rgba(255,255,255,0.03)', border: `1px solid ${sel ? SUBJECT_CFG[subject].color + '40' : 'rgba(255,255,255,0.08)'}`, color: sel ? SUBJECT_CFG[subject].color : 'var(--text-secondary)', fontSize: '13px', fontWeight: sel ? 600 : 400, cursor: 'pointer', transition: 'all 0.2s' }}>{sel ? '✓ ' : ''}{t}</button>)
            })}
          </div>
        </div>
      )}

      <div className="form-group"><label className="form-label">Key Formulas</label><textarea value={formulas} onChange={e => setFormulas(e.target.value)} placeholder="e.g. F = ma, v = u + at" className="textarea-field" rows={3} /></div>
      <div className="form-group"><label className="form-label">Class Examples</label><textarea value={examples} onChange={e => setExamples(e.target.value)} placeholder="Describe examples your teacher solved..." className="textarea-field" rows={3} /></div>
      <div className="form-group"><label className="form-label">Additional Notes</label><textarea value={notes} onChange={e => setNotes(e.target.value)} placeholder="Any additional context or tips..." className="textarea-field" rows={3} /></div>

      <button onClick={handleSubmit} disabled={!chapter || topics.length === 0} style={{ width: '100%', padding: '16px', borderRadius: '12px', background: chapter && topics.length > 0 ? 'var(--gradient-success)' : 'rgba(255,255,255,0.05)', color: chapter && topics.length > 0 ? 'white' : 'var(--text-muted)', fontSize: '16px', fontWeight: 700, fontFamily: 'var(--font-display)', border: 'none', cursor: chapter && topics.length > 0 ? 'pointer' : 'not-allowed', boxShadow: chapter && topics.length > 0 ? '0 4px 20px rgba(0,212,170,0.3)' : 'none', transition: 'all 0.3s' }}>
        ⚡ Generate Questions
      </button>
    </div>
  )
}
