import { useEffect, useState } from 'react'

function TrendDebug() {
  const [trendCount, setTrendCount] = useState(0)
  const [trendMessages, setTrendMessages] = useState([])

  useEffect(() => {
    const TREND_KEYWORDS = [
      'outlook',
      'can’t connect', 'cant connect', "can't connect", 'no internet', 'network down', 'offline', 'server down', 'email down'
    ];
    const now = Date.now();
    const history = JSON.parse(localStorage.getItem('triageHistory') || '[]');
    const trendIssues = history.filter(item => {
      const t = new Date(item.timestamp).getTime();
      const text = [item.environment, item.message, item.category].join(' ').toLowerCase();
      return now - t <= 10 * 60 * 1000 && TREND_KEYWORDS.some(kw => text.includes(kw));
    });
    setTrendCount(trendIssues.length)
    setTrendMessages(trendIssues.map(i => i.message))
  }, [])

  return (
    <div className="bg-blue-50 border-l-4 border-blue-500 p-4 my-4 text-sm text-blue-900 rounded shadow">
      <div className="font-semibold mb-1">Trend Analytics</div>
      <div className="mb-1">{trendCount} matching messages in last 10 minutes.</div>
      {trendMessages.length > 0 && (
        <ul className="list-disc pl-6 mt-2">
          {trendMessages.map((msg, i) => <li key={i}>{msg}</li>)}
        </ul>
      )}
    </div>
  )
}

export default TrendDebug;
