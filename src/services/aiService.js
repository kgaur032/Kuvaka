// src/services/aiService.js

// Load environment variables
require("dotenv").config();

const OpenAI = require("openai");

const PROMPT_TEMPLATE = `
You are an assistant that classifies a prospect's buying intent for a product/offer.
Offer:
{Name}: {offerName}
Value props: {valueProps}
Ideal use cases: {idealUseCases}

Prospect:
Name: {leadName}
Role: {role}
Company: {company}
Industry: {industry}
Location: {location}
LinkedIn bio: {linkedin_bio}

Task:
1) Classify intent as exactly one of: High, Medium, Low based on fit and interest.
2) Provide a 1-2 sentence reasoning (concise).
Return a JSON object with keys "intent" and "explanation".

Be concise and factual.
`.trim();

async function getAiIntent(offer, lead) {
  // fill prompt
  const prompt = PROMPT_TEMPLATE
    .replace("{offerName}", offer.name || "")
    .replace("{valueProps}", (offer.value_props || []).join(", "))
    .replace("{idealUseCases}", (offer.ideal_use_cases || []).join(", "))
    .replace("{leadName}", lead.name || "")
    .replace("{role}", lead.role || "")
    .replace("{company}", lead.company || "")
    .replace("{industry}", lead.industry || "")
    .replace("{location}", lead.location || "")
    .replace("{linkedin_bio}", lead.linkedin_bio || "");

  // 🧩 Fallback when API key missing
  if (!process.env.OPENAI_API_KEY) {
    const text = `${lead.role} ${lead.industry} ${lead.linkedin_bio}`.toLowerCase();
    const isDecisionMaker = /(head|director|vp|founder|ceo|cto|co-founder|chief|owner)/i.test(lead.role);
    let intent = "Low";
    let explanation = "No API key; fallback heuristic used.";

    if (
      isDecisionMaker &&
      (offer.ideal_use_cases || []).some((ic) =>
        (lead.industry || "").toLowerCase().includes(ic.toLowerCase())
      )
    ) {
      intent = "High";
      explanation = "Role suggests decision maker and industry matches ICP.";
    } else if (
      text.includes("interested") ||
      text.includes("evaluating") ||
      text.includes("looking for")
    ) {
      intent = "Medium";
      explanation = "Bio includes signals of interest.";
    }

    return { intent, explanation };
  }

  // 🧠 Create client lazily — after env is loaded
  const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

  try {
    const resp = await client.responses.create({
      model: process.env.OPENAI_MODEL || "gpt-4o-mini",
      input: prompt,
      max_output_tokens: 150,
    });

    const raw =
      resp.output?.[0]?.content?.[0]?.text ??
      (typeof resp.output === "string" ? resp.output : JSON.stringify(resp));

    let parsed = null;
    try {
      const maybe = raw.trim();
      if (maybe.startsWith("{")) parsed = JSON.parse(maybe);
      else {
        const m = raw.match(/\{[\s\S]*\}/);
        if (m) parsed = JSON.parse(m[0]);
      }
    } catch (e) {
      const intentMatch = raw.match(/\b(High|Medium|Low)\b/i);
      const intent = intentMatch
        ? intentMatch[0].charAt(0).toUpperCase() + intentMatch[0].slice(1).toLowerCase()
        : "Low";
      const explanation = raw.split("\n").slice(0, 2).join(" ").trim();
      return { intent, explanation };
    }

    if (parsed && parsed.intent) {
      return { intent: parsed.intent, explanation: parsed.explanation || "" };
    }

    return { intent: "Low", explanation: "AI returned unexpected format" };
  } catch (err) {
    console.error("AI error", err);
    return { intent: "Low", explanation: "AI call failed" };
  }
}

module.exports = { getAiIntent };
