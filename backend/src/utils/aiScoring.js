const OpenAI = require("openai");

let client = null;

function getClient() {
  if (!client) {
    client = new OpenAI({
      apiKey:  process.env.DO_AI_API_KEY,
      baseURL: process.env.DO_AI_BASE_URL || "https://api.digitalocean.com/v1/gen_ai",
    });
  }
  return client;
}

/**
 * Compute AI stock score for a component.
 *
 * Score 0-100:  higher = more urgent to restock.
 * Formula weights:  frequency(40%) + lead_time(25%) + criticality(25%) + stock_margin(10%)
 *
 * Falls back to a heuristic calculation if the AI call fails.
 */
async function scoreComponent({ component, frequencyPerMonth, transactionHistory }) {
  const {
    id,
    name,
    current_stock,
    safety_threshold,
    lead_time_days,
  } = component;

  // ── Stock margin ratio (0 = critical, 1 = very safe)
  const marginRatio = safety_threshold > 0
    ? Math.min(1, current_stock / (safety_threshold * 2))
    : 1;

  // ── Try AI scoring
  try {
    const ai = getClient();

    const prompt = `
You are a PCB inventory AI. Compute a stock priority score (0-100) for the component below.
Higher score = more urgent to restock.

Component:
- ID: ${id}
- Name: ${name}
- Current Stock: ${current_stock} units
- Safety Threshold: ${safety_threshold} units
- Lead Time: ${lead_time_days} days
- Usage Frequency: ${frequencyPerMonth.toFixed(1)} times/month
- Recent transactions (last 5): ${JSON.stringify(transactionHistory?.slice(0,5) || [])}

Scoring weights:
- Frequency of use: 40%
- Lead time: 25%
- Criticality (below or near threshold): 25%
- Stock margin: 10%

Respond with ONLY a JSON object, no extra text:
{
  "score": <number 0-100>,
  "frequency_score": <0-100>,
  "lead_time_score": <0-100>,
  "criticality_score": <0-100>,
  "reasoning": "<1-2 sentences>"
}
`.trim();

    const response = await ai.chat.completions.create({
      model:      "gpt-4o-mini",
      messages:   [{ role: "user", content: prompt }],
      max_tokens: 200,
      temperature: 0.2,
    });

    const raw  = response.choices[0].message.content.trim();
    const json = JSON.parse(raw.replace(/```json|```/g, ""));

    return {
      computedScore:  Math.min(100, Math.max(0, Math.round(json.score))),
      frequencyScore: json.frequency_score,
      leadTimeScore:  json.lead_time_score,
      criticality:    json.criticality_score,
      reasoning:      json.reasoning,
      source:         "ai",
    };

  } catch (err) {
    // ── Heuristic fallback
    console.warn(`AI scoring unavailable for ${id}, using heuristic:`, err.message);
    return heuristicScore({ current_stock, safety_threshold, lead_time_days, frequencyPerMonth });
  }
}

function heuristicScore({ current_stock, safety_threshold, lead_time_days, frequencyPerMonth }) {
  const freqNorm   = Math.min(100, (frequencyPerMonth / 50) * 100);
  const leadNorm   = Math.min(100, (lead_time_days   / 30) * 100);
  const critScore  = current_stock <= safety_threshold
    ? 100
    : Math.max(0, 100 - ((current_stock - safety_threshold) / (safety_threshold || 1)) * 50);
  const marginScore = current_stock === 0
    ? 100
    : Math.max(0, 100 - (current_stock / ((safety_threshold * 2) || 1)) * 100);

  const score = Math.round(
    freqNorm  * 0.40 +
    leadNorm  * 0.25 +
    critScore * 0.25 +
    marginScore * 0.10
  );

  return {
    computedScore:  Math.min(100, Math.max(0, score)),
    frequencyScore: freqNorm,
    leadTimeScore:  leadNorm,
    criticality:    critScore,
    reasoning:      "Heuristic calculation (AI unavailable)",
    source:         "heuristic",
  };
}

module.exports = { scoreComponent };