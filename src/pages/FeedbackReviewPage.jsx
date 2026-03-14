import { useState, useEffect } from 'react'

function FeedbackReviewPage() {
  const [feedback, setFeedback] = useState([])

  useEffect(() => {
    const arr = JSON.parse(localStorage.getItem('triageFeedback') || '[]')
    setFeedback(arr.reverse())
  }, [])

  return (
    <div className="max-w-3xl mx-auto py-10 px-4">
      <h1 className="text-2xl font-bold mb-6">User Feedback Review</h1>
      {feedback.length === 0 ? (
        <div className="text-gray-500">No feedback submitted yet.</div>
      ) : (
        <ul className="space-y-4">
          {feedback.map((fb, i) => (
            <li key={i} className="bg-white border-l-4 border-blue-400 p-4 rounded shadow">
              <div className="text-xs text-gray-500 mb-1">{new Date(fb.timestamp).toLocaleString()}</div>
              <div className="mb-1"><span className="font-semibold">Message:</span> {fb.message}</div>
              <div className="mb-1"><span className="font-semibold">Category:</span> {fb.category}</div>
              <div className="mb-1"><span className="font-semibold">Environment:</span> {fb.environment}</div>
              <div className="mb-1"><span className="font-semibold">Impact Scope:</span> {fb.impactScope}</div>
              <div className="mb-1"><span className="font-semibold">Workaround:</span> {fb.workaround}</div>
              <div className="mb-1"><span className="font-semibold">Feedback:</span> {fb.feedback}</div>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

export default FeedbackReviewPage;
