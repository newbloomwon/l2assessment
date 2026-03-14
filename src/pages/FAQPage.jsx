import React, { useState, useMemo } from "react";

// Simple similarity function (Levenshtein distance based)
function stringSimilarity(a, b) {
  if (!a || !b) return 0;
  a = a.toLowerCase();
  b = b.toLowerCase();
  if (a === b) return 1;
  const longer = a.length > b.length ? a : b;
  const shorter = a.length > b.length ? b : a;
  const longerLength = longer.length;
  if (longerLength === 0) return 1;
  let cost = Array(shorter.length + 1).fill(0).map((_, i) => i);
  for (let i = 1; i <= longer.length; i++) {
    let prevCost = i - 1;
    cost[0] = i;
    for (let j = 1; j <= shorter.length; j++) {
      let newCost = cost[j];
      cost[j] = Math.min(
        cost[j] + 1,
        cost[j - 1] + 1,
        prevCost + (longer[i - 1] === shorter[j - 1] ? 0 : 1)
      );
      prevCost = newCost;
    }
  }
  const levDist = cost[shorter.length];
  return 1 - levDist / longerLength;
}

const FAQPage = () => {
  // FAQ data structure
  const faqData = [
    {
      category: "Network/Internet Problem",
      id: "network",
      qas: [
        {
          question: "Can't connect to the internet",
          answer: "Check if your Wi-Fi or Ethernet cable is properly connected. Restart your router and your computer. If other devices are also unable to connect, the issue may be with your internet service provider. Contact IT support if the problem persists."
        },
        {
          question: "Wi-Fi keeps disconnecting",
          answer: "Move closer to the router and remove any physical obstructions. Try reconnecting to the Wi-Fi network or forget and re-add the network. If the issue continues, restart your router."
        },
        {
          question: "Slow internet speed",
          answer: "Close unused applications or browser tabs that may be using bandwidth. Run a speed test and compare with your expected speed. If speeds are much lower, contact your ISP or IT support."
        },
        {
          question: "VPN not connecting",
          answer: "Ensure your internet connection is working first. Try reconnecting to the VPN or restarting your device. If you still can't connect, contact your IT department for VPN troubleshooting."
        }
      ]
    },
    {
      category: "Hardware Problem",
      id: "hardware",
      qas: [
        {
          question: "My computer won't turn on",
          answer: "Ensure the power cable is securely connected and the outlet is working. Try pressing and holding the power button for 10 seconds. If the computer still does not turn on, unplug it for 30 seconds, then try again. If the issue persists, contact IT support or your device manufacturer."
        },
        {
          question: "Monitor is not displaying anything",
          answer: "Check that the monitor is powered on and the cable is securely connected to both the monitor and the computer. Try a different cable or port if available."
        },
        {
          question: "Keyboard or mouse not working",
          answer: "Unplug the device and plug it back in. Try a different USB port. If wireless, check the batteries or recharge the device."
        },
        {
          question: "Computer is making unusual noises",
          answer: "Unusual noises may indicate a hardware issue. Save your work, shut down the computer, and contact IT support for further assistance."
        }
      ]
    },
    {
      category: "Technical Problem",
      id: "technical",
      qas: [
        {
          question: "App won’t load or crashes",
          answer: "Try clearing your browser cache and cookies, then reload the page. If the issue persists, check for updates or try a different browser."
        },
        {
          question: "Can’t log in",
          answer: "Ensure your username and password are correct. If you forgot your password, use the ‘Forgot Password’ link to reset it."
        },
        {
          question: "Feature not working as expected",
          answer: "Refresh the page and try again. If the problem continues, document the steps and contact support with screenshots if possible."
        },
        {
          question: "Performance is slow",
          answer: "Close unused tabs or applications, check your internet connection, and try again. Persistent slowness may indicate a service issue—check our status page for updates."
        }
      ]
    },
    {
      category: "Billing Issue",
      id: "billing",
      qas: [
        {
          question: "Payment failed",
          answer: "Double-check your card details and ensure your payment method is valid. If the issue continues, contact your bank or try a different card."
        },
        {
          question: "Invoice not received",
          answer: "Check your spam or junk folder. You can also download invoices from your account dashboard under ‘Billing.’"
        },
        {
          question: "Refund request",
          answer: "Submit a support ticket with your order number and reason for the refund. Our team will review and respond within 2 business days."
        },
        {
          question: "Subscription cancellation",
          answer: "Go to your account settings, select ‘Manage Subscription,’ and follow the prompts to cancel. You’ll receive a confirmation email."
        }
      ]
    },
    {
      category: "General Inquiry",
      id: "general",
      qas: [
        {
          question: "How do I contact support?",
          answer: "Use the ‘Contact Us’ form on our website or email support@example.com. Our team responds within 24 hours."
        },
        {
          question: "Where can I find documentation?",
          answer: "Visit our Help Center for guides, tutorials, and FAQs on all features."
        },
        {
          question: "How do I update my profile?",
          answer: "Log in, go to your account settings, and edit your profile information. Don’t forget to save changes."
        },
        {
          question: "What browsers are supported?",
          answer: "We recommend the latest versions of Chrome, Firefox, Safari, or Edge for the best experience."
        }
      ]
    },
    {
      category: "Feature Request",
      id: "features",
      qas: [
        {
          question: "How do I request a new feature?",
          answer: "Submit your idea through our feedback form or community forum. We review all suggestions monthly."
        },
        {
          question: "Can I track feature progress?",
          answer: "Major feature requests and their status are posted on our public roadmap page."
        },
        {
          question: "How are features prioritized?",
          answer: "We prioritize based on user demand, business impact, and technical feasibility. Your feedback matters!"
        },
        {
          question: "Will I be notified if my request is implemented?",
          answer: "If you submit via your account, you’ll receive an email update when your request is released."
        }
      ]
    }
  ];

  const [search, setSearch] = useState("");

  // Flatten all QAs for search
  const allQAs = useMemo(() => faqData.flatMap(cat => cat.qas.map(qa => ({ ...qa, category: cat.category, id: cat.id }))), [faqData]);

  // AI-powered similarity match for search
  const filteredQAs = useMemo(() => {
    if (!search.trim()) return allQAs;
    const s = search.toLowerCase();
    // Score each QA by max similarity to question, answer, or category
    const scored = allQAs.map(qa => {
      const simQ = stringSimilarity(s, qa.question);
      const simA = stringSimilarity(s, qa.answer);
      const simC = stringSimilarity(s, qa.category);
      return { ...qa, score: Math.max(simQ, simA, simC) };
    });
    // Only show those with reasonable similarity, sorted by score
    const threshold = 0.3; // can adjust for strictness
    return scored.filter(qa => qa.score >= threshold).sort((a, b) => b.score - a.score);
  }, [search, allQAs]);

  return (
    <div className="max-w-2xl mx-auto py-10 px-4">
      <h1 className="text-3xl font-bold mb-6">Frequently Asked Questions</h1>
      <div className="mb-6">
        <input
          type="text"
          className="w-full border border-gray-300 rounded-lg p-3"
          placeholder="Search or paste your question here..."
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
      </div>
      {search.trim() ? (
        <div>
          <h2 className="text-xl font-semibold mb-4">Relevant Answers</h2>
          {filteredQAs.length === 0 ? (
            <div className="text-gray-500">No relevant FAQs found.</div>
          ) : (
            <ul className="space-y-6">
              {filteredQAs.map((qa, i) => (
                <li key={i} className="border-l-4 border-blue-400 bg-blue-50 p-4 rounded">
                  <div className="text-sm text-blue-700 font-bold mb-1">{qa.category} (Relevance: {(qa.score * 100).toFixed(0)}%)</div>
                  <div className="font-semibold mb-1">Q: {qa.question}</div>
                  <div className="text-gray-800">A: {qa.answer}</div>
                </li>
              ))}
            </ul>
          )}
        </div>
      ) : (
        faqData.map(cat => (
          <div className="mb-8" id={cat.id} key={cat.id}>
            <h2 className="text-xl font-semibold mb-2">{cat.category}</h2>
            <ul className="list-disc pl-6 space-y-2">
              {cat.qas.map((qa, i) => (
                <li key={i}><strong>{qa.question}:</strong> {qa.answer}</li>
              ))}
            </ul>
          </div>
        ))
      )}
    </div>
  );
};

export default FAQPage;
