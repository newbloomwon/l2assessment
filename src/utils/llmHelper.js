import Groq from 'groq-sdk';

/**
 * LLM Helper for categorizing customer support messages
 * Using Groq API for AI-powered categorization
 */

// Initialize Groq client lazily or safely
let groq = null;
try {
  const apiKey = import.meta.env.VITE_GROQ_API_KEY;
  if (apiKey && apiKey !== 'your_groq_api_key_here') {
    groq = new Groq({
      apiKey: apiKey,
      dangerouslyAllowBrowser: true
    });
  }
} catch (e) {
  console.error('Failed to initialize Groq SDK:', e);
}

/**
 * Categorize a customer support message using Groq AI
 * @param {string} message - The customer support message
 * @returns {Promise<{category: string, reasoning: string, credibility: {score: number, assessment: string}}>}
 */
export async function categorizeMessage(message) {
  try {
    if (!groq) {
      throw new Error('Groq API key not configured or invalid');
    }
    const response = await groq.chat.completions.create({
      model: "llama-3.3-70b-versatile",
      messages: [
        {
          role: "system",
          content: `You are an expert customer support triage assistant. 
          Return a JSON object with:
          - "category": Choose from [Billing Issue, Technical Problem, System-Wide Outage, Feature Request, General Inquiry]
          - "reasoning": Brief explanation of why you chose this category.
          - "credibility": An object with "score" (0-100) and "assessment" (string).
          
          For "System-Wide Outage", only use it if the user claims multiple people/offices are affected or if it's a "total down" situation.
          
          To determine "credibility":
          - High score (80-100): Includes technical details (error codes, specific endpoints, traces, clear reproduction steps).
          - Medium (40-79): Clear description but lacks technical depth.
          - Low (0-39): Vague, overly emotional, or "broken" without any context.
          
          JSON ONLY. No other text.`
        },
        {
          role: "user",
          content: message
        }
      ],
      temperature: 0.1,
      response_format: { type: "json_object" }
    });

    const result = JSON.parse(response.choices[0].message.content);

    return {
      category: result.category || "Unknown",
      reasoning: result.reasoning || "No reasoning provided.",
      credibility: result.credibility || { score: 50, assessment: "Could not assess." }
    };
  } catch (error) {
    console.warn('Groq API failed or returned bad format, using mock response:', error.message);
    return getMockCategorization(message);
  }
}

/**
 * Mock categorization for when API is unavailable
 */
function getMockCategorization(message) {
  const lowerMessage = message.toLowerCase();

  // Array of possible reasoning variations for each category
  const reasoningVariations = {
    billing: [
      "Based on keywords related to payments and billing, this appears to be a billing-related inquiry. The customer may need assistance with account charges or payment issues.",
      "This message contains billing terminology. The customer is likely experiencing issues with payments, invoices, or account charges.",
      "The message references financial matters related to the customer's account. This suggests a billing or payment concern that requires attention.",
    ],
    technical: [
      "This message describes technical difficulties or system errors. The customer is reporting functionality issues that may require engineering review.",
      "Based on error-related keywords, this appears to be a technical support issue. The customer is experiencing problems with product functionality.",
      "The message indicates a technical problem or bug. This requires investigation from the technical support team.",
      "System-related issues are mentioned in this message. The customer needs technical assistance to resolve functionality problems.",
    ],
    feature: [
      "This message suggests improvements or new functionality. The customer is providing product feedback and feature suggestions.",
      "The customer is requesting enhancements to the product. This appears to be a feature request that should be reviewed by the product team.",
      "Based on the language used, this seems to be a suggestion for product improvements rather than a support issue.",
    ],
    inquiry: [
      "This appears to be a general question about the product or service. The customer is seeking information or clarification.",
      "The message contains questions that don't indicate a specific problem. This is likely a general inquiry requiring informational support.",
      "Based on the question format, this seems to be an information request rather than a technical or billing issue.",
    ],
    positive: [
      "This message contains positive sentiment and appreciation. While not a support request, it may warrant acknowledgment.",
      "The customer is expressing satisfaction or gratitude. This doesn't appear to require immediate support action.",
    ],
    ambiguous: [
      "The message content is unclear or doesn't match standard support categories. Manual review may be needed for proper categorization.",
      "This message doesn't contain clear indicators for automatic categorization. Human review recommended.",
    ]
  };

  // Helper to get random reasoning
  const getRandomReasoning = (category) => {
    const reasons = reasoningVariations[category];
    return reasons[Math.floor(Math.random() * reasons.length)];
  };

  // System-Wide Outage detection
  if (lowerMessage.includes('everyone') || lowerMessage.includes('all users') ||
    (lowerMessage.includes('down') && (lowerMessage.includes('office') || lowerMessage.includes('company')))) {
    return {
      category: "System-Wide Outage",
      reasoning: "User reporting large-scale impact affecting multiple users or systems.",
      credibility: { score: 75, assessment: "Reasonable claim of widespread impact, needs verification." }
    };
  }

  // Helper to determine credibility
  const getCredibility = (msg) => {
    if (msg.includes('error code') || msg.includes('endpoint') || msg.includes('v1/')) {
      return { score: 95, assessment: "High credibility due to specific technical details." };
    }
    if (msg.length > 100) {
      return { score: 70, assessment: "Detailed description provided." };
    }
    return { score: 30, assessment: "Vague or short message, hard to verify." };
  };

  const credibility = getCredibility(lowerMessage);

  // Billing-related detection
  if (lowerMessage.includes('bill') || lowerMessage.includes('payment') ||
    lowerMessage.includes('charge') || lowerMessage.includes('invoice') ||
    lowerMessage.includes('credit card') || lowerMessage.includes('subscription') ||
    lowerMessage.includes('refund') || lowerMessage.includes('cancel') && lowerMessage.includes('account')) {
    return {
      category: "Billing Issue",
      reasoning: getRandomReasoning('billing'),
      credibility
    };
  }

  // Technical problem detection
  if (lowerMessage.includes('bug') || lowerMessage.includes('error') ||
    lowerMessage.includes('broken') || lowerMessage.includes('not working') ||
    lowerMessage.includes('crash') || lowerMessage.includes('down') ||
    lowerMessage.includes('server') || lowerMessage.includes('loading') ||
    lowerMessage.includes('slow') || lowerMessage.includes('issue') ||
    lowerMessage.includes('problem') && !lowerMessage.includes('no problem')) {
    return {
      category: "Technical Problem",
      reasoning: getRandomReasoning('technical'),
      credibility
    };
  }

  // Feature request detection
  if (lowerMessage.includes('feature') || lowerMessage.includes('add') && (lowerMessage.includes('please') || lowerMessage.includes('could')) ||
    lowerMessage.includes('improve') || lowerMessage.includes('would like to see') ||
    lowerMessage.includes('suggestion') || lowerMessage.includes('wish') ||
    lowerMessage.includes('could you') && lowerMessage.includes('add') ||
    lowerMessage.includes('enhancement') || lowerMessage.includes('would be great')) {
    return {
      category: "Feature Request",
      reasoning: getRandomReasoning('feature'),
      credibility
    };
  }

  // Positive feedback detection
  if ((lowerMessage.includes('thank') || lowerMessage.includes('thanks') || lowerMessage.includes('appreciate')) &&
    !lowerMessage.includes('but') && !lowerMessage.includes('however')) {
    return {
      category: "General Inquiry",
      reasoning: getRandomReasoning('positive'),
      credibility
    };
  }

  // Question/inquiry detection
  if (lowerMessage.includes('how') || lowerMessage.includes('what') ||
    lowerMessage.includes('when') || lowerMessage.includes('where') ||
    lowerMessage.includes('can i') || lowerMessage.includes('is there') ||
    lowerMessage.includes('?')) {
    return {
      category: "General Inquiry",
      reasoning: getRandomReasoning('inquiry'),
      credibility
    };
  }

  // Fallback for ambiguous messages
  return {
    category: "General Inquiry",
    reasoning: getRandomReasoning('ambiguous'),
    credibility
  };
}
