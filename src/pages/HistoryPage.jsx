
import { useState, useEffect } from 'react'
import ReactMarkdown from 'react-markdown'

// SeverityBadge component for HistoryPage
const SeverityBadge = ({ level }) => {
  const colors = {
    Critical: "border-l-4 border-red-600 bg-red-50 text-red-700",
    High: "border-l-4 border-orange-500 bg-orange-50 text-orange-700",
    Medium: "border-l-4 border-blue-500 bg-blue-50 text-blue-700",
    Low: "border-l-4 border-gray-300 bg-gray-50 text-gray-700"
  };
  return (
    <div className={`p-1 rounded text-xs font-semibold ${colors[level] || colors.Low}`}>Severity: {level}</div>
  );
};

function HistoryPage() {
  const [history, setHistory] = useState([])
  const [feedbackCount, setFeedbackCount] = useState(0)
  const [trendAlert, setTrendAlert] = useState(null)
  const [filter, setFilter] = useState('all')
  const [expandedIndex, setExpandedIndex] = useState(null)

  // Load history from localStorage on mount
  useEffect(() => {
    const savedHistory = JSON.parse(localStorage.getItem('triageHistory') || '[]')
    setHistory(savedHistory)
  }, [])

  // Update feedback count when history changes
  useEffect(() => {
    const feedbackArr = JSON.parse(localStorage.getItem('triageFeedback') || '[]')
    setFeedbackCount(feedbackArr.length)
  }, [history])

  // Trend detection for Outlook issues in last 10 minutes
  useEffect(() => {
    // Configurable keywords for trend detection
    const TREND_KEYWORDS = [
      'outlook',
      'can’t connect', 'cant connect', "can't connect", 'no internet', 'network down', 'offline', 'server down', 'email down'
    ];
    const now = Date.now();
    const trendIssues = history.filter(item => {
      const t = new Date(item.timestamp).getTime();
      const text = [item.environment, item.message, item.category].join(' ').toLowerCase();
      return isRecent() && TREND_KEYWORDS.some(kw => text.includes(kw));
      function isRecent() {
        return now - t <= 10 * 60 * 1000;
      }
    });
    if (trendIssues.length >= 5) {
      setTrendAlert(`Potential outage: ${trendIssues.length} related reports in the last 10 minutes!`);
    } else {
      setTrendAlert(null);
    }
  }, [history]);

  const clearHistory = () => {
    if (window.confirm('Are you sure you want to clear all history?')) {
      localStorage.setItem('triageHistory', '[]')
      setHistory([])
    }
  }

  const sortedHistory = [...history].sort((a, b) => 
    a.message.localeCompare(b.message)
  )
  
  const filteredHistory = filter === 'all' 
    ? sortedHistory 
    : sortedHistory.filter(item => item.category === filter)

  const categories = [...new Set(history.map(item => item.category))]

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      {/* Feedback count banner */}
      {feedbackCount > 0 && (
        <div className="max-w-6xl mx-auto px-4 mb-4">
          <div className="bg-purple-100 border-l-4 border-purple-500 text-purple-900 p-4 rounded-lg shadow flex items-center gap-2">
            <span className="text-xl">📝</span>
            <span className="font-semibold">{feedbackCount} user feedback entr{feedbackCount === 1 ? 'y' : 'ies'} received</span>
          </div>
        </div>
      )}
      {/* Trend Detection Banner */}
      {trendAlert && (
        <div className="sticky top-0 z-30 max-w-6xl mx-auto px-4 mb-4">
          <div className="bg-red-100 border-l-4 border-red-500 text-red-800 p-4 rounded-lg shadow flex items-center gap-3">
            <span className="text-2xl">🚨</span>
            <span className="font-bold">{trendAlert}</span>
            <span className="ml-auto text-xs text-gray-500">Last updated: {new Date().toLocaleTimeString()}</span>
          </div>
        </div>
      )}
      <div className="max-w-6xl mx-auto px-4">
        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Analysis History</h1>
              <p className="text-gray-600">View and manage past message analyses</p>
            </div>
            {history.length > 0 && (
              <button
                onClick={clearHistory}
                className="bg-red-500 text-white px-4 py-2 rounded-lg hover:bg-red-600 font-semibold"
              >
                Clear All
              </button>
            )}
          </div>

          {/* Filter Buttons */}
          {history.length > 0 && (
            <div className="flex flex-wrap gap-2 mb-6">
              <button
                onClick={() => setFilter('all')}
                className={`px-4 py-2 rounded-lg font-semibold ${
                  filter === 'all'
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                All ({history.length})
              </button>
              {categories.map(category => (
                <button
                  key={category}
                  onClick={() => setFilter(category)}
                  className={`px-4 py-2 rounded-lg font-semibold ${
                    filter === category
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  {category} ({history.filter(h => h.category === category).length})
                </button>
              ))}
            </div>
          )}
        </div>

        {/* History List */}
        {filteredHistory.length === 0 && (
          <div className="bg-white rounded-lg shadow-md p-12 text-center">
            <div className="text-5xl mb-4">📭</div>
            <div className="text-xl text-gray-600 mb-2">No history yet</div>
            <p className="text-gray-500 mb-6">
              Analyzed messages will appear here
            </p>
            <a
              href="/analyze"
              className="inline-block bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 font-semibold"
            >
              Analyze a Message
            </a>
          </div>
        )}

        <div className="space-y-4">
          {filteredHistory.map((item, index) => (
            <div
              key={index}
              className="bg-white rounded-lg shadow-md overflow-hidden"
            >
              <div
                className="p-4 cursor-pointer hover:bg-gray-50"
                onClick={() => setExpandedIndex(expandedIndex === index ? null : index)}
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="text-sm text-gray-500 mb-1">
                      {new Date(item.timestamp).toLocaleString()}
                    </div>
                    <div className="text-gray-800 font-medium mb-2">
                      "{item.message.substring(0, 100)}{item.message.length > 100 ? '...' : ''}"
                    </div>
                    <div className="flex items-center space-x-2">
                      <span className="text-xs bg-blue-100 text-blue-800 px-3 py-1 rounded-full font-semibold">
                        {item.category}
                      </span>
                      <SeverityBadge level={item.severity} />
                      <span className="text-xs bg-green-100 text-green-800 px-2 py-1 rounded">
                        {item.sentiment}
                      </span>
                      <span className="text-xs bg-yellow-100 text-yellow-800 px-2 py-1 rounded">
                        Priority: {item.priority_score}
                      </span>
                      <span className={`text-xs px-3 py-1 rounded-full font-semibold ${
                        item.urgency === 'High' ? 'bg-red-200 text-red-900' :
                        item.urgency === 'Medium' ? 'bg-yellow-200 text-yellow-900' :
                        'bg-green-200 text-green-900'
                      }`}>
                        {item.urgency} Urgency
                      </span>
                    </div>
                  </div>
                  <div className="text-gray-400 ml-4">
                    {expandedIndex === index ? '▲' : '▼'}
                  </div>
                </div>
              </div>

              {expandedIndex === index && (
                <div className="border-t border-gray-200 p-4 bg-gray-50">
                  <div className="space-y-3">
                    <div>
                      <div className="text-xs font-semibold text-gray-600 mb-1">Full Message</div>
                      <div className="text-sm text-gray-800 bg-white p-3 rounded border border-gray-200">
                        {item.message}
                      </div>
                    </div>
                    <div>
                      <div className="text-xs font-semibold text-gray-600 mb-1">Recommended Action</div>
                      <div className="text-sm text-gray-800 bg-purple-50 p-3 rounded border border-purple-200">
                        {item.recommendedAction}
                      </div>
                    </div>
                    <div>
                      <div className="text-xs font-semibold text-gray-600 mb-1">AI Reasoning</div>
                      <div className="bg-white p-3 rounded border border-gray-200">
                        <div className="prose prose-sm max-w-none text-gray-700">
                          <ReactMarkdown>
                            {item.reasoning}
                          </ReactMarkdown>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export default HistoryPage
