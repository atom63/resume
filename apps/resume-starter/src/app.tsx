import { ResumeViewer } from '@atom63/resume'
import Cv from '@template/cv.mdx'
import Resume from '@template/resume.mdx'
import { useState } from 'react'

// Renders the create-resume template's own documents. The resume/cv toggle and
// the page-size toggle are harness-only dev affordances — the shipped template
// renders a single document via `src/app.tsx`.
const DOCS = { resume: Resume, cv: Cv } as const
type DocKey = keyof typeof DOCS
type Paper = 'letter' | 'a4'

export function App() {
  const [doc, setDoc] = useState<DocKey>('resume')
  const [paper, setPaper] = useState<Paper>('letter')
  const Content = DOCS[doc]

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100vh' }}>
      <div className="starter-bar">
        <strong className="starter-bar-label">resume-starter</strong>
        <Segment options={['resume', 'cv']} value={doc} onChange={setDoc} />
        <Segment options={['letter', 'a4']} value={paper} onChange={setPaper} />
      </div>
      <div style={{ flex: 1, minHeight: 0 }}>
        <ResumeViewer
          key={`${doc}:${paper}`}
          Content={Content}
          pageSize={paper}
          pdfFilename={doc === 'cv' ? 'CV' : 'Resume'}
        />
      </div>
    </div>
  )
}

function Segment<T extends string>({
  options,
  value,
  onChange,
}: {
  options: readonly T[]
  value: T
  onChange: (next: T) => void
}) {
  return (
    <div className="starter-seg">
      {options.map(opt => (
        <button
          className="starter-seg-btn"
          data-active={value === opt}
          key={opt}
          onClick={() => onChange(opt)}
          type="button"
        >
          {opt}
        </button>
      ))}
    </div>
  )
}
