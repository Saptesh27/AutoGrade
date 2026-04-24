import { useState, useCallback, useRef } from 'react'
import { useDropzone } from 'react-dropzone'
import axios from 'axios'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Cell
} from 'recharts'

const API_BASE = 'http://localhost:8000'

const GRADE_COLORS = {
  'O (Outstanding)': '#22c55e',
  'A+ (Excellent)': '#84cc16',
  'A (Good)': '#eab308',
  'B (Average)': '#f97316',
  'C (Below Average)': '#ef4444',
  'F (Insufficient)': '#dc2626',
}

const GRADE_SCALE = [
  { grade: 'O (Outstanding)', range: '85% - 100%' },
  { grade: 'A+ (Excellent)', range: '70% - 84.99%' },
  { grade: 'A (Good)', range: '55% - 69.99%' },
  { grade: 'B (Average)', range: '40% - 54.99%' },
  { grade: 'C (Below Average)', range: '25% - 39.99%' },
  { grade: 'F (Insufficient)', range: '0% - 24.99%' },
]

export default function App() {
  const [question, setQuestion] = useState('')
  const [modelAnswer, setModelAnswer] = useState('')
  const [maxMarks, setMaxMarks] = useState(10)
  const [uploadedImage, setUploadedImage] = useState(null)
  const [imagePreview, setImagePreview] = useState(null)
  const [typedAnswer, setTypedAnswer] = useState('')
  const [inputMode, setInputMode] = useState('image')
  const [loading, setLoading] = useState(false)
  const [exporting, setExporting] = useState(false)
  const [result, setResult] = useState(null)
  const [error, setError] = useState(null)
  const [weights, setWeights] = useState({ rouge: 25, tfidf: 25, bert: 50 })
  const pageRef = useRef(null)

  const onDrop = useCallback((acceptedFiles) => {
    const file = acceptedFiles[0]
    if (file) {
      setUploadedImage(file)
      setImagePreview(URL.createObjectURL(file))
      setError(null)
    }
  }, [])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'image/*': ['.jpg', '.jpeg', '.png'] },
    maxFiles: 1
  })

  const handleGrade = async () => {
    if (!modelAnswer.trim()) {
      setError('Please enter the model answer.')
      return
    }
    if (inputMode === 'image' && !uploadedImage) {
      setError('Please upload an answer image.')
      return
    }
    if (inputMode === 'text' && !typedAnswer.trim()) {
      setError('Please type the student answer.')
      return
    }

    setLoading(true)
    setError(null)
    setResult(null)

    try {
      const normalizedWeights = {
        rouge: weights.rouge / 100,
        tfidf: weights.tfidf / 100,
        bert: weights.bert / 100,
      }

      let response
      if (inputMode === 'image') {
        const formData = new FormData()
        formData.append('image', uploadedImage)
        formData.append('model_answer', modelAnswer)
        formData.append('max_marks', maxMarks)
        formData.append('question', question)
        formData.append('rouge_weight', normalizedWeights.rouge)
        formData.append('tfidf_weight', normalizedWeights.tfidf)
        formData.append('bert_weight', normalizedWeights.bert)

        response = await axios.post(`${API_BASE}/api/grade`, formData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        })
      } else {
        const formData = new FormData()
        formData.append('student_answer', typedAnswer)
        formData.append('model_answer', modelAnswer)
        formData.append('max_marks', maxMarks)
        formData.append('question', question)

        response = await axios.post(`${API_BASE}/api/grade-text`, formData)
      }

      setResult(response.data)
    } catch (err) {
      setError(err.response?.data?.detail || 'An error occurred. Is the backend running?')
    } finally {
      setLoading(false)
    }
  }

  const chartData = result ? [
    { name: 'ROUGE-L', score: result.scoring.rouge_l_score * 100, color: '#60a5fa' },
    { name: 'TF-IDF', score: result.scoring.tfidf_score * 100, color: '#a78bfa' },
    { name: 'BERT', score: result.scoring.bert_score * 100, color: '#fbbf24' },
    { name: 'Weighted', score: result.scoring.weighted_similarity * 100, color: '#34d399' },
  ] : []

  const handleResetAnswer = () => {
    setUploadedImage(null)
    setImagePreview(null)
    setTypedAnswer('')
    setResult(null)
    setError(null)
  }

  const handleExportPdf = async () => {
    if (!pageRef.current) return

    try {
      setExporting(true)
      await new Promise((resolve) => setTimeout(resolve, 120))
      const html2pdf = (await import('html2pdf.js')).default
      const fileName = `autograde-report-${new Date().toISOString().slice(0, 10)}.pdf`
      await html2pdf()
        .set({
          margin: [0.2, 0.2, 0.2, 0.2],
          filename: fileName,
          image: { type: 'jpeg', quality: 0.95 },
          html2canvas: {
            scale: 2,
            useCORS: true,
            scrollY: 0,
            windowWidth: pageRef.current.scrollWidth,
          },
          jsPDF: { unit: 'in', format: 'a4', orientation: 'portrait' },
          pagebreak: { mode: ['css', 'legacy', 'avoid-all'] }
        })
        .from(pageRef.current)
        .save()
    } catch (err) {
      setError('Unable to export PDF right now. Please try again.')
    } finally {
      setExporting(false)
    }
  }

  return (
    <div ref={pageRef} className="min-h-screen bg-slate-950 text-slate-100 font-sans">
      {loading && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 backdrop-blur-sm">
          <div className="w-[90%] max-w-md rounded-2xl border border-amber-400/30 bg-slate-900/90 p-6 text-center shadow-2xl shadow-amber-900/30">
            <div className="mx-auto mb-4 h-12 w-12 animate-spin rounded-full border-4 border-amber-300/30 border-t-amber-300" />
            <h3 className="text-lg font-semibold text-amber-200">Grading in progress</h3>
            <p className="mt-2 text-sm text-slate-300">
              Running OCR and semantic scoring. First run may take longer while models warm up.
            </p>
          </div>
        </div>
      )}

      {!exporting && (
        <div className="pointer-events-none fixed inset-0 -z-10 bg-[radial-gradient(circle_at_top,_rgba(251,191,36,0.14),_transparent_45%),radial-gradient(circle_at_bottom_right,_rgba(245,158,11,0.1),_transparent_35%)]" />
      )}

      <header className="border-b border-slate-800/80 bg-slate-900/80 px-6 py-4 backdrop-blur-md">
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-amber-300 tracking-tight">AutoGrade AI</h1>
            <p className="text-xs text-slate-400 mt-0.5">
              Intelligent Auto-Grading - OCR + NLP + Deep Learning
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handleExportPdf}
              disabled={loading || exporting}
              className="hidden"
            >
              {exporting ? 'Exporting PDF...' : 'Export Report PDF'}
            </button>
            <div className={`hidden md:flex items-center gap-2 rounded-full border border-slate-700 bg-slate-800/70 px-3 py-1 text-xs text-slate-300 ${exporting ? 'opacity-0' : ''}`}>
              <span className={`h-2 w-2 rounded-full ${loading ? 'bg-amber-400 animate-pulse' : 'bg-emerald-400'}`} />
              {loading ? 'API Calling...' : 'Ready'}
            </div>
          </div>
        </div>
      </header>

      <main
        className={`w-full py-8 space-y-6 ${exporting ? 'px-[6%]' : 'px-[15%]'}`}
      >
        <section className="space-y-6">
          <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6 shadow-lg shadow-slate-950/40">
            <h2 className="text-sm font-semibold text-amber-300 uppercase tracking-wider mb-4">
              Step 1 - Question Setup
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-4 md:col-span-2">
                <input
                  type="text"
                  placeholder="Question (optional - for display only)"
                  value={question}
                  onChange={e => setQuestion(e.target.value)}
                  className="w-full rounded-xl border border-slate-700 bg-slate-800/90 px-4 py-2.5 text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-amber-500/40"
                />
              </div>
              <div className="md:col-span-2">
                <textarea
                  placeholder="Model Answer (correct reference answer) *"
                  value={modelAnswer}
                  onChange={e => setModelAnswer(e.target.value)}
                  rows={6}
                  className="w-full rounded-xl border border-slate-700 bg-slate-800/90 px-4 py-2.5 text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-amber-500/40 resize-none"
                />
              </div>
              <div>
                <label className="text-xs text-slate-300 block mb-1">Max Marks *</label>
                <input
                  type="number"
                  min="1"
                  max="100"
                  value={maxMarks}
                  onChange={e => setMaxMarks(Number(e.target.value))}
                  className="w-full rounded-xl border border-slate-700 bg-slate-800/90 px-4 py-2.5 text-sm text-slate-200 focus:outline-none focus:ring-2 focus:ring-amber-500/40"
                />
              </div>
              <div>
                <label className="text-xs text-slate-300 block mb-1">
                  Scoring Weights - ROUGE: {weights.rouge}% - TF-IDF: {weights.tfidf}% - BERT: {weights.bert}%
                </label>
                <div className="space-y-1">
                  {['rouge', 'tfidf', 'bert'].map(method => (
                    <div key={method} className="flex items-center gap-2">
                      <span className="text-xs text-slate-400 w-12 capitalize">{method}</span>
                      <input
                        type="range" min="0" max="100"
                        value={weights[method]}
                        onChange={e => setWeights(w => ({ ...w, [method]: Number(e.target.value) }))}
                        className="flex-1 accent-amber-400"
                      />
                      <span className="text-xs text-amber-300 w-8 text-right">{weights[method]}%</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6 shadow-lg shadow-slate-950/40">
            <h2 className="text-sm font-semibold text-amber-300 uppercase tracking-wider mb-4">
              Step 2 - Student Answer
            </h2>

            <div className="flex gap-2 mb-4">
              <button
                onClick={() => setInputMode('image')}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  inputMode === 'image'
                    ? 'bg-amber-400 text-slate-950'
                    : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                }`}
              >
                Upload Image
              </button>
              <button
                onClick={() => setInputMode('text')}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  inputMode === 'text'
                    ? 'bg-amber-400 text-slate-950'
                    : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                }`}
              >
                Type Answer
              </button>
            </div>

            {inputMode === 'image' ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div
                  {...getRootProps()}
                  className={`border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-colors ${
                    isDragActive
                      ? 'border-amber-400 bg-amber-900/20'
                      : 'border-slate-700 hover:border-amber-500/60'
                  }`}
                >
                  <input {...getInputProps()} />
                  <div className="text-4xl mb-3">Upload</div>
                  <p className="text-sm text-slate-300">
                    {isDragActive
                      ? 'Drop the image here...'
                      : 'Drag and drop handwritten answer image'}
                  </p>
                  <p className="text-xs text-slate-500 mt-1">JPG, PNG supported</p>
                </div>
                {imagePreview && (
                  <div className="rounded-xl overflow-hidden border border-slate-700">
                    <img
                      src={imagePreview}
                      alt="Uploaded answer"
                      className="w-full h-full object-contain bg-white max-h-[300px]"
                    />
                  </div>
                )}
              </div>
            ) : (
              <textarea
                placeholder="Type student's answer here..."
                value={typedAnswer}
                onChange={e => setTypedAnswer(e.target.value)}
                rows={8}
                className="w-full rounded-xl border border-slate-700 bg-slate-800/90 px-4 py-2.5 text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-amber-500/40 resize-none"
              />
            )}

            {error && (
              <div className="mt-3 rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-sm text-rose-300">
                {error}
              </div>
            )}

            <div className="mt-4 grid grid-cols-1 gap-2 md:grid-cols-2">
              <button
                onClick={handleGrade}
                disabled={loading}
                className="rounded-xl bg-gradient-to-r from-amber-400 to-yellow-500 py-3 text-sm font-bold text-slate-950 transition-all hover:brightness-110 disabled:cursor-not-allowed disabled:from-slate-700 disabled:to-slate-700 disabled:text-slate-400"
              >
                {loading ? 'Grading... please wait' : 'Grade Answer'}
              </button>
              <button
                onClick={handleResetAnswer}
                disabled={loading}
                className="rounded-xl border border-slate-600 bg-slate-800 py-3 text-sm font-semibold text-slate-200 transition-colors hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                Reset Answer
              </button>
            </div>
          </div>
        </section>

        {result && result.success && (
          <>
            <section className="space-y-6">
              <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6 shadow-lg shadow-slate-950/40">
                <h2 className="text-sm font-semibold text-amber-300 uppercase tracking-wider mb-3">
                  OCR Extracted Text
                </h2>
                <div className="flex gap-4 mb-3 text-xs flex-wrap">
                  <span className="text-slate-400">
                    Confidence: <span className="text-amber-300 font-semibold">{result.ocr.confidence}%</span>
                  </span>
                  <span className="text-slate-400">
                    Words: <span className="text-amber-300 font-semibold">{result.ocr.word_count}</span>
                  </span>
                </div>
                <div className="rounded-xl border border-slate-700 bg-slate-800/80 p-4 text-sm text-slate-200 font-mono leading-relaxed min-h-[170px]">
                  {result.ocr.extracted_text || <span className="text-slate-500 italic">No text extracted</span>}
                </div>
              </div>

              <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6 shadow-lg shadow-slate-950/40">
                <h2 className="text-sm font-semibold text-amber-300 uppercase tracking-wider mb-4">
                  Final Result
                </h2>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="rounded-xl border border-slate-700 bg-slate-800/80 p-4 text-center">
                    <div className="text-3xl font-bold text-amber-300">
                      {result.scoring.final_marks}
                    </div>
                    <div className="text-xs text-slate-500 mt-1">out of {result.scoring.max_marks}</div>
                    <div className="text-xs text-slate-400 mt-0.5">Final Marks</div>
                  </div>
                  <div className="rounded-xl border border-slate-700 bg-slate-800/80 p-4 text-center">
                    <div className="text-3xl font-bold text-violet-300">
                      {result.scoring.percentage}%
                    </div>
                    <div className="text-xs text-slate-500 mt-1">Similarity</div>
                    <div className="text-xs text-slate-400 mt-0.5">Weighted Score</div>
                  </div>
                  <div className="rounded-xl border border-slate-700 bg-slate-800/80 p-4 text-center">
                    <div className="text-3xl font-bold text-fuchsia-300">
                      {(result.scoring.bert_score * 100).toFixed(1)}%
                    </div>
                    <div className="text-xs text-slate-500 mt-1">BERT Semantic</div>
                    <div className="text-xs text-slate-400 mt-0.5">Deep Learning Score</div>
                  </div>
                  <div className="rounded-xl border border-slate-700 bg-slate-800/80 p-4 text-center">
                    <div
                      className="text-lg font-bold mt-1"
                      style={{ color: GRADE_COLORS[result.scoring.grade] || '#fff' }}
                    >
                      {result.scoring.grade.split(' ')[0]}
                    </div>
                    <div className="text-xs text-slate-500 mt-1">
                      {result.scoring.grade.split(' ').slice(1).join(' ')}
                    </div>
                    <div className="text-xs text-slate-400 mt-0.5">Grade</div>
                  </div>
                </div>
              </div>
            </section>

            <section className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6 shadow-lg shadow-slate-950/40">
              <h2 className="text-sm font-semibold text-amber-300 uppercase tracking-wider mb-4">
                Method Comparison (Similarity Scores %)
              </h2>
              <ResponsiveContainer width="100%" height={260}>
                <BarChart data={chartData} margin={{ top: 10, right: 20, bottom: 0, left: -10 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                  <XAxis dataKey="name" tick={{ fill: '#94a3b8', fontSize: 12 }} />
                  <YAxis domain={[0, 100]} tick={{ fill: '#94a3b8', fontSize: 12 }} />
                  <Tooltip
                    contentStyle={{ background: '#0f172a', border: '1px solid #334155', borderRadius: '8px' }}
                    labelStyle={{ color: '#e2e8f0' }}
                    itemStyle={{ color: '#facc15' }}
                    formatter={(val) => [`${val.toFixed(1)}%`, 'Score']}
                  />
                  <Bar dataKey="score" radius={[6, 6, 0, 0]}>
                    {chartData.map((entry, index) => (
                      <Cell key={index} fill={entry.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </section>

            <section className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6 shadow-lg shadow-slate-950/40">
              <h2 className="text-sm font-semibold text-amber-300 uppercase tracking-wider mb-4">
                Grade Scale
              </h2>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {GRADE_SCALE.map((item) => (
                  <div
                    key={item.grade}
                    className="rounded-xl border border-slate-700 bg-slate-800/80 px-4 py-3"
                  >
                    <div className="text-sm font-semibold" style={{ color: GRADE_COLORS[item.grade] }}>
                      {item.grade}
                    </div>
                    <div className="mt-1 text-xs text-slate-400">{item.range}</div>
                  </div>
                ))}
              </div>
            </section>
          </>
        )}
      </main>

    </div>
  )
}
