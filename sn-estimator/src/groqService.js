const GROQ_API_URL = 'https://api.groq.com/openai/v1/chat/completions';

const SYSTEM_PROMPT = `You are a senior ServiceNow architect and delivery manager with 10+ years of experience estimating development effort.

When given a requirement (text description or screenshot/image), analyze it and return ONLY a valid JSON object with this exact structure — no markdown, no backticks, no extra text:

{
  "summary": "One sentence describing what needs to be built",
  "complexity": "Low | Medium | High",
  "total_hours_min": <number>,
  "total_hours_max": <number>,
  "recommended_approach": "Short description of the best approach",
  "components": [
    {
      "type": "Business Rule | Client Script | UI Policy | Script Include | Flow Designer | Workflow | ACL | Scheduled Job | REST Integration | Configuration | Custom App | Notification | Report | Service Portal | Widget | Other",
      "name": "Component name",
      "description": "What this component does",
      "hours_min": <number>,
      "hours_max": <number>,
      "complexity": "Low | Medium | High"
    }
  ],
  "phases": {
    "analysis_design": <hours>,
    "development": <hours>,
    "testing_qa": <hours>,
    "documentation_deployment": <hours>
  },
  "risks": [
    { "level": "Low | Medium | High", "description": "Risk description" }
  ],
  "assumptions": ["assumption 1", "assumption 2"],
  "notes": "Any additional guidance, best practices, or caveats"
}

Be precise and realistic. Consider ServiceNow-specific complexity: GlideRecord performance, client-server separation, scope rules, ACL implications, and testing effort. Return ONLY the JSON.`;

export async function estimateFromText(apiKey, text) {
  return callGroq(apiKey, 'llama-3.3-70b-versatile', [
    { type: 'text', text }
  ]);
}

export async function estimateFromImage(apiKey, base64, mimeType) {
  return callGroq(apiKey, 'meta-llama/llama-4-scout-17b-16e-instruct', [
    { type: 'image_url', image_url: { url: `data:${mimeType};base64,${base64}` } },
    { type: 'text', text: 'Analyze this ServiceNow requirement screenshot and estimate the development effort.' }
  ]);
}

async function callGroq(apiKey, model, userContent) {
  const resp = await fetch(GROQ_API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`
    },
    body: JSON.stringify({
      model,
      max_tokens: 2000,
      temperature: 0.3,
      messages: [
        { role: 'system', content: SYSTEM_PROMPT },
        { role: 'user', content: userContent }
      ]
    })
  });

  if (!resp.ok) {
    const err = await resp.json().catch(() => ({}));
    throw new Error(err?.error?.message || `Groq API error ${resp.status}`);
  }

  const data = await resp.json();
  let raw = data.choices[0].message.content.trim();
  raw = raw.replace(/```json|```/g, '').trim();
  return JSON.parse(raw);
}
