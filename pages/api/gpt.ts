import type { NextApiRequest, NextApiResponse } from "next";
import { applyHeartcodeFilter } from "./heartcode"; // <-- Adjust path if needed

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  // --- CORS HEADERS (optional, useful for testing) ---
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  // Handle preflight
  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed. Use POST.' });
  }

  const { prompt } = req.body;
  if (!prompt) {
    return res.status(400).json({ error: 'Missing prompt.' });
  }

  try {
    // --- Your OpenAI request logic here ---
    const openaiApiKey = process.env.OPENAI_API_KEY;
    if (!openaiApiKey) throw new Error('OpenAI API key missing.');

    const openaiRes = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${openaiApiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "gpt-4o", // Or whichever model you prefer
        messages: [{ role: "user", content: prompt }],
        max_tokens: 800,
        temperature: 0.7,
      }),
    });

    const openaiData = await openaiRes.json();

    // Get the AI response message
    const rawMessage =
      openaiData.choices?.[0]?.message?.content ||
      openaiData.choices?.[0]?.text ||
      "No response.";

    // --- Apply Heartcode Protocol filter before sending to user ---
    const safeMessage = applyHeartcodeFilter(rawMessage);

    return res.status(200).json({ message: safeMessage });
  } catch (error: any) {
    return res.status(500).json({ error: error.message || "Unknown error." });
  }
}
