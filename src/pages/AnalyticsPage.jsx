import { useEffect, useState } from 'react'

function AnalyticsPage() {
  const [history, setHistory] = useState([])
  const [feedback, setFeedback] = useState([])

  useEffect(() => {
    setHistory(JSON.parse(localStorage.getItem('triageHistory') || '[]'))
    setFeedback(JSON.parse(localStorage.getItem('triageFeedback') || '[]'))
  }, [])

  // Aggregate stats
  const total = history.length
  const byCategory = history.reduce((acc, h) => {
    acc[h.category] = (acc[h.category] || 0) + 1
    return acc
  }, {})
  const byEnvironment = history.reduce((acc, h) => {
    acc[h.environment] = (acc[h.environment] || 0) + 1
    return acc
  }, {})
  const feedbackCount = feedback.length
  const feedbackByCategory = feedback.reduce((acc, f) => {
    acc[f.category] = (acc[f.category] || 0) + 1
    return acc
  }, {})

  return (
    <div className="max-w-4xl mx-auto py-10 px-4">
      <h1 className="text-2xl font-bold mb-6">Admin Analytics</h1>
      <div className="grid grid-cols-2 gap-6 mb-8">
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
          <div className="text-3xl font-bold text-blue-600">{total}</div>
          <div className="text-sm text-gray-600">Total Messages Analyzed</div>
        </div>
        <div className="bg-purple-50 border border-purple-200 rounded-lg p-6">
          <div className="text-3xl font-bold text-purple-600">{feedbackCount}</div>
          <div className="text-sm text-gray-600">Feedback Entries</div>
        </div>
      </div>
      <div className="mb-8">
        <h2 className="text-lg font-semibold mb-2">Messages by Category</h2>
        <ul className="list-disc pl-6">
          {Object.entries(byCategory).map(([cat, count]) => (
            <li key={cat}><b>{cat}:</b> {count}</li>
          ))}
        </ul>
      </div>
      <div className="mb-8">
        <h2 className="text-lg font-semibold mb-2">Messages by Environment</h2>
        <ul className="list-disc pl-6">
          {Object.entries(byEnvironment).map(([env, count]) => (
            <li key={env}><b>{env}:</b> {count}</li>
          ))}
        </ul>
      </div>
      <div className="mb-8">
        <h2 className="text-lg font-semibold mb-2">Feedback by Category</h2>
        <ul className="list-disc pl-6">
          {Object.entries(feedbackByCategory).map(([cat, count]) => (
            <li key={cat}><b>{cat}:</b> {count}</li>
          ))}
        </ul>
      </div>
    </div>
  )
}

export default AnalyticsPage;
