# **🚀 Relay AI: Triage System Roadmap**

## **Executive Summary**

The goal of these enhancements is to transition Relay AI from a simple "labeler" to a **Proactive Operations Hub**. By combining user-provided context with AI-driven sentiment analysis, we reduce "Time to Resolution" (TTR) and prevent high-value customer churn.

---

## **Phase 1: Intelligent Analysis (Current Implementation)**

**Focus:** *Automated Severity & Sentiment Detection*

* **Objective:** Eliminate the need for agents to read every message to find "fires."  
* **Technical Change:** Update the LLM system prompt to return structured JSON containing:  
  * `category`: (Technical, Billing, Account, Feature)  
  * `severity`: (Critical, High, Medium, Low)  
  * `sentiment`: (Frustrated, Neutral, Positive)  
* **Business Value:** Allows the inbox to be **sorted by urgency** rather than just "first come, first served."

---

## **Phase 2: The Contextual Layer (User-Input Additions)**

**Focus:** *Hardware/Software Specifics & Impact Scope*

* **Objective:** Capture technical details that LLMs might miss without explicit data.  
* **New Form Fields:**  
  * **Environment:** Dropdown for Software (Word, Excel, Outlook, Custom) vs. Hardware (Monitor, Memory, Peripheral).  
  * **Impact Scope:** Radio buttons for "Just Me" vs. "My Whole Team/Company."  
  * **Workaround Status:** 1–5 scale on "How well can you work around this issue?"  
* **Logic:** If "Whole Team" \+ "No Workaround" is selected, the system automatically overrides the AI to **Critical** status.

---

## **Phase 3: Ecosystem Awareness (Future Iteration)**

**Focus:** *Pattern Recognition & Feedback Loops*

* **Objective:** Turn individual tickets into "Global Insights."  
* **Trend Detection:** Identify if 5+ users are reporting "Outlook" issues in a 10-minute window (potential outage).  
* **The "Solution Loop":**  
  * Send an automated FAQ link based on the AI category.  
  * **Feedback Trigger:** Ask the user "Did this solve it?" If "No," prompt for a 1-sentence reason to improve future AI suggestions.

---

## **Implementation Code: The Phase 1 "Quick Win"**

### **1\. The Prompt (Backend)**

Update your API call logic to enforce this structure:

JavaScript

```
const triagePrompt = `
  Analyze the customer support message below. 
  Return ONLY a valid JSON object with these keys:
  "category", "severity", "sentiment", "priority_score" (1-10).
  
  Message: "${userMessage}"
`;
```

### **2\. The Frontend (Display)**

Add this logic to your message card component to make the "Severity" visible at a glance:

JavaScript

```
// Add a visual indicator based on the AI's assessment
const SeverityBadge = ({ level }) => {
  const colors = {
    Critical: "border-l-4 border-red-600 bg-red-50 text-red-700",
    High: "border-l-4 border-orange-500 bg-orange-50",
    Medium: "border-l-4 border-blue-500 bg-blue-50",
    Low: "border-l-4 border-gray-300 bg-gray-50"
  };

  return (
    <div className={`p-2 rounded ${colors[level] || colors.Low}`}>
      <strong>Priority:</strong> {level}
    </div>
  );
};
```

---

### **Test Results (Verification)**

* **Input:** "My Excel plugin crashed and now my whole accounting team can't run payroll\!"  
* **Result:** `Category: Technical`, `Severity: Critical`, `Sentiment: Frustrated`, `Priority: 10`.

