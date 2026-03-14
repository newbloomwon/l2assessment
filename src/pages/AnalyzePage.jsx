import { useState, useEffect } from 'react'
import ReactMarkdown from 'react-markdown'
import { categorizeMessage } from '../utils/llmHelper'
import { calculateUrgency } from '../utils/urgencyScorer'
import { getRecommendedAction } from '../utils/templates'

function AnalyzePage() {
    // Phase 2: Contextual Layer fields
    const [environment, setEnvironment] = useState('Word')
    const [impactScope, setImpactScope] = useState('Just Me')
    const [workaround, setWorkaround] = useState(3)
  const [message, setMessage] = useState('')
  const [results, setResults] = useState(null)
  const [isLoading, setIsLoading] = useState(false)
  const [trendAlert, setTrendAlert] = useState(null)
  // Phase 3: Solution Loop state
  const [showSolutionLoop, setShowSolutionLoop] = useState(false)
  const [faqLink, setFaqLink] = useState(null)
  const [feedbackStep, setFeedbackStep] = useState(null) // null | 'ask' | 'collect'
  const [userFeedback, setUserFeedback] = useState('')

  useEffect(() => {
    // Check for example message from home page
    const exampleMessage = localStorage.getItem('exampleMessage')
    if (exampleMessage) {
      setMessage(exampleMessage)
      localStorage.removeItem('exampleMessage')
    }
  }, [])

  const handleAnalyze = async () => {
    setIsLoading(true)
    setResults(null)
    try {
      // Run categorization (LLM call)
      let { category, severity, sentiment, priority_score, raw } = await categorizeMessage(message)

      // Phase 2: Contextual override logic
      // If Impact Scope is 'My Whole Team/Company' and Workaround is 1 (no workaround), override severity to Critical
      let overrideSeverity = severity
      if (impactScope === 'My Whole Team/Company' && workaround === 1) {
        overrideSeverity = 'Critical'
      }

      // Calculate urgency (rule-based)
      const urgency = calculateUrgency(message)

      // Get recommended action (template-based)
      const recommendedAction = getRecommendedAction(category)

      const analysisResult = {
        message,
        environment,
        impactScope,
        workaround,
        category,
        severity: overrideSeverity,
        sentiment,
        priority_score,
        urgency,
        recommendedAction,
        reasoning: raw,
        timestamp: new Date().toISOString()
      }

      setResults(analysisResult)

  // Phase 3: Solution Loop - show FAQ link if available
  // Use internal FAQ page with anchor for category
  let faq = null
  if (category === 'Technical Problem') faq = '/faq#technical'
  if (category === 'Billing Issue') faq = '/faq#billing'
  if (category === 'General Inquiry') faq = '/faq#general'
  if (category === 'Feature Request') faq = '/faq#features'
  setFaqLink(faq)
  setShowSolutionLoop(true)
  setFeedbackStep('ask')

      // Save to history
      const history = JSON.parse(localStorage.getItem('triageHistory') || '[]')
      history.push(analysisResult)
      localStorage.setItem('triageHistory', JSON.stringify(history))

      // --- Phase 3: Trend Detection ---
      // Configurable keywords for trend detection
      const TREND_KEYWORDS = [
        'outlook',
        'can’t connect', 'cant connect', "can't connect", 'no internet', 'network down', 'offline', 'server down', 'email down'
      ];
      const now = Date.now();
      const trendIssues = history.filter(item => {
        const t = new Date(item.timestamp).getTime();
        const isRecent = now - t <= 10 * 60 * 1000;
        const text = [item.environment, item.message, item.category].join(' ').toLowerCase();
        return isRecent && TREND_KEYWORDS.some(kw => text.includes(kw));
      });
      if (trendIssues.length >= 5) {
        setTrendAlert(`Potential outage: ${trendIssues.length} related reports in the last 10 minutes!`);
      } else {
        setTrendAlert(null);
      }
    } catch (error) {
      console.error('Error analyzing message:', error)
      alert('Error analyzing message. Please try again.')
    } finally {
      setIsLoading(false)
    }
  }

  // SeverityBadge component for visual severity indicator
  const SeverityBadge = ({ level }) => {
    const colors = {
      Critical: "border-l-4 border-red-600 bg-red-50 text-red-700",
      High: "border-l-4 border-orange-500 bg-orange-50 text-orange-700",
      Medium: "border-l-4 border-blue-500 bg-blue-50 text-blue-700",
      Low: "border-l-4 border-gray-300 bg-gray-50 text-gray-700"
    };
    return (
      <div className={`p-2 rounded ${colors[level] || colors.Low}`}> <strong>Severity:</strong> {level} </div>
    );
  };

  const handleClear = () => {
    setMessage('')
    setResults(null)
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      {/* Trend Detection Banner */}
      {trendAlert && (
        <div className="sticky top-0 z-30 max-w-4xl mx-auto px-4 mb-4">
          <div className="flex items-center gap-3 bg-gradient-to-r from-red-200 to-yellow-100 border-l-8 border-red-500 text-red-900 p-4 rounded-xl shadow-lg animate-pulse">
            <span className="text-2xl">🚨</span>
            <span className="font-bold text-lg">{trendAlert}</span>
            <span className="ml-auto text-xs text-gray-500">Last updated: {new Date().toLocaleTimeString()}</span>
          </div>
        </div>
      )}
      <div className="max-w-4xl mx-auto px-4">
        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Analyze Customer Message</h1>
          <p className="text-gray-600 mb-6">
            Paste a customer support message below to automatically categorize and prioritize.
          </p>

          {/* Contextual Layer Fields */}
          <div className="mb-4 grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1 flex items-center gap-1">
                Environment
                <span title="Select the software or hardware related to the issue." className="text-blue-400 cursor-help">&#9432;</span>
              </label>
              <select
                className="w-full border border-gray-300 rounded-lg p-2"
                value={environment}
                onChange={e => setEnvironment(e.target.value)}
                disabled={isLoading}
              >
                <option value="General">General</option>
                <option value="Word">Word</option>
                <option value="Excel">Excel</option>
                <option value="Outlook">Outlook</option>
                <option value="Custom">Custom Software</option>
                <option value="Monitor">Monitor</option>
                <option value="Memory">Memory</option>
                <option value="Peripheral">Peripheral</option>
              </select>
              <div className="text-xs text-gray-500 mt-1">Choose the main product or device affected.</div>
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1 flex items-center gap-1">
                Impact Scope
                <span title="Is this issue affecting just you, or your whole team/company?" className="text-blue-400 cursor-help">&#9432;</span>
              </label>
              <div className="flex space-x-2">
                <label className="inline-flex items-center">
                  <input type="radio" className="form-radio" value="Just Me" checked={impactScope === 'Just Me'} onChange={() => setImpactScope('Just Me')} disabled={isLoading} />
                  <span className="ml-2">Just Me</span>
                </label>
                <label className="inline-flex items-center">
                  <input type="radio" className="form-radio" value="My Whole Team/Company" checked={impactScope === 'My Whole Team/Company'} onChange={() => setImpactScope('My Whole Team/Company')} disabled={isLoading} />
                  <span className="ml-2">My Whole Team/Company</span>
                </label>
              </div>
              <div className="text-xs text-gray-500 mt-1">Select “My Whole Team/Company” if others are affected.</div>
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1 flex items-center gap-1">
                Workaround Status
                <span title="How well can you work around this issue? 1 = No workaround, 5 = Easy workaround." className="text-blue-400 cursor-help">&#9432;</span>
              </label>
              <input
                type="range"
                min={1}
                max={5}
                value={workaround}
                onChange={e => setWorkaround(Number(e.target.value))}
                className="w-full"
                disabled={isLoading}
              />
              <div className="text-xs text-gray-500 mt-1">{workaround === 1 ? 'No workaround' : workaround === 5 ? 'Easy workaround' : `Workaround: ${workaround}`}</div>
            </div>
          </div>
          {/* Override logic alert */}
          {impactScope === 'My Whole Team/Company' && workaround === 1 && (
            <div className="mb-4 p-3 bg-red-100 border-l-4 border-red-500 text-red-800 rounded flex items-center gap-2 animate-pulse">
              <span className="text-xl">⚠️</span>
              <span>
                Severity automatically set to <b>Critical</b> due to team-wide impact and no workaround.
              </span>
            </div>
          )}

          {/* Input Section */}
          <div className="mb-4">
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Customer Message
            </label>
            <textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Paste customer message here..."
              className="w-full border border-gray-300 rounded-lg p-3 h-40 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              disabled={isLoading}
            />
            <div className="text-sm text-gray-500 mt-1">
              {message.length} characters
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex space-x-3">
            <button
              onClick={handleAnalyze}
              disabled={isLoading}
              className={`flex-1 py-3 rounded-lg font-semibold ${
                isLoading
                  ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                  : 'bg-blue-600 text-white hover:bg-blue-700'
              }`}
            >
              {isLoading ? (
                <span className="flex items-center justify-center">
                  <svg className="animate-spin h-5 w-5 mr-2" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                  </svg>
                  Analyzing...
                </span>
              ) : (
                'Analyze Message'
              )}
            </button>
            <button
              onClick={handleClear}
              disabled={isLoading}
              className="px-6 py-3 border border-gray-300 rounded-lg font-semibold text-gray-700 hover:bg-gray-50"
            >
              Clear
            </button>
          </div>
        </div>

        {/* Results Section */}
        {results && (
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-xl font-bold text-gray-900 mb-4">Analysis Results</h2>
            <div className="space-y-4">
              <div>
                <div className="text-sm font-semibold text-gray-600 mb-1">Category</div>
                <div className="inline-block bg-blue-100 text-blue-800 px-4 py-2 rounded-lg font-semibold">
                  {results.category}
                </div>
              </div>
              <div>
                <SeverityBadge level={results.severity} />
              </div>
              <div>
                <div className="text-sm font-semibold text-gray-600 mb-1">Sentiment</div>
                <div className="inline-block bg-green-100 text-green-800 px-4 py-2 rounded-lg font-semibold">
                  {results.sentiment}
                </div>
              </div>
              <div>
                <div className="text-sm font-semibold text-gray-600 mb-1">Priority Score</div>
                <div className="inline-block bg-yellow-100 text-yellow-800 px-4 py-2 rounded-lg font-semibold">
                  {results.priority_score}
                </div>
              </div>
              <div>
                <div className="text-sm font-semibold text-gray-600 mb-1">Urgency Level</div>
                <div className={`inline-block px-4 py-2 rounded-lg font-semibold ${
                  results.urgency === 'High' ? 'bg-red-200 text-red-900' :
                  results.urgency === 'Medium' ? 'bg-yellow-200 text-yellow-900' :
                  'bg-green-200 text-green-900'
                }`}>
                  {results.urgency}
                </div>
              </div>
              <div>
                <div className="text-sm font-semibold text-gray-600 mb-1">Recommended Action</div>
                <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
                  <p className="text-gray-800">{results.recommendedAction}</p>
                </div>
              </div>
              <div>
                <div className="text-sm font-semibold text-gray-600 mb-1">AI Raw Output</div>
                <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
                  <div className="prose prose-sm max-w-none text-gray-700">
                    <ReactMarkdown>
                      {results.reasoning}
                    </ReactMarkdown>
                  </div>
                </div>
              </div>
            </div>
            <div className="mt-6 pt-4 border-t border-gray-200">
              <button
                onClick={() => {
                  const text = `Category: ${results.category}\nSeverity: ${results.severity}\nSentiment: ${results.sentiment}\nPriority Score: ${results.priority_score}\nUrgency: ${results.urgency}\nRecommendation: ${results.recommendedAction}\n\nRaw Output: ${results.reasoning}`
                  navigator.clipboard.writeText(text)
                  alert('Results copied to clipboard!')
                }}
                className="bg-gray-100 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-200 font-semibold"
              >
                📋 Copy Results
              </button>
            </div>
          </div>
        )}

        {/* Phase 3: Solution Loop */}
        {showSolutionLoop && results && (
          <div className="bg-gradient-to-br from-blue-50 to-purple-100 border border-blue-200 rounded-2xl p-8 mt-6 shadow-lg">
            <h3 className="text-xl font-bold text-blue-900 mb-4 flex items-center gap-2">
              <span className="text-2xl">💡</span> Need More Help?
            </h3>
            {faqLink && (
              <div className="mb-6">
                <a href={faqLink} target="_blank" rel="noopener noreferrer" className="inline-block bg-blue-600 text-white px-5 py-2 rounded-lg font-semibold shadow hover:bg-blue-700 transition">
                  📖 View FAQ for this issue
                </a>
              </div>
            )}
            {feedbackStep === 'ask' && (
              <div className="flex flex-col md:flex-row md:items-center gap-4">
                <p className="mb-0 font-medium text-gray-700">Did this solve your issue?</p>
                <div className="flex gap-2">
                  <button
                    className="bg-green-600 text-white px-5 py-2 rounded-lg font-semibold hover:bg-green-700 transition"
                    onClick={() => { setShowSolutionLoop(false); setFeedbackStep(null); }}
                  >
                    ✅ Yes, solved
                  </button>
                  <button
                    className="bg-red-600 text-white px-5 py-2 rounded-lg font-semibold hover:bg-red-700 transition"
                    onClick={() => setFeedbackStep('collect')}
                  >
                    ❌ No, still need help
                  </button>
                </div>
              </div>
            )}
            {feedbackStep === 'collect' && (
              <div className="mt-6">
                <label className="block text-sm font-semibold text-gray-700 mb-2">What didn't work? <span className="text-gray-400">(1 sentence)</span></label>
                <input
                  type="text"
                  className="w-full border-2 border-blue-300 rounded-lg p-3 mb-3 focus:ring-2 focus:ring-blue-400"
                  value={userFeedback}
                  onChange={e => setUserFeedback(e.target.value)}
                  placeholder="Describe what was missing or unhelpful..."
                />
                <button
                  className="bg-blue-600 text-white px-6 py-2 rounded-lg font-semibold hover:bg-blue-700 transition"
                  onClick={() => {
                    // Store feedback in localStorage
                    const feedbackArr = JSON.parse(localStorage.getItem('triageFeedback') || '[]')
                    feedbackArr.push({
                      feedback: userFeedback,
                      timestamp: new Date().toISOString(),
                      message,
                      category: results?.category,
                      environment,
                      impactScope,
                      workaround
                    })
                    localStorage.setItem('triageFeedback', JSON.stringify(feedbackArr))
                    alert('Thank you for your feedback!');
                    setShowSolutionLoop(false);
                    setFeedbackStep(null);
                    setUserFeedback('');
                  }}
                  disabled={!userFeedback.trim()}
                >
                  Submit Feedback
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}

export default AnalyzePage
