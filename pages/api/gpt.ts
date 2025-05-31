{
  "prompt": "Hola Senna, ¿quién eres?"
}
Hoppscotch Desktop Download


TypeError: Configuration is not a constructor

import type { NextApiRequest, NextApiResponse } from "next";
import OpenAI from "openai";

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  // Allow only POST requests
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed. Use POST." });
  }

  const { prompt } = req.body;
  if (!prompt) {
    return res.status(400).json({ error: "Prompt is required." });
  }

  try {
    const completion = await openai.chat.completions.create({
      model: "gpt-4o", // You can use "gpt-3.5-turbo" if you want
      messages: [{ role: "user", content: prompt }],
    });

    return res.status(200).json({ result: completion.choices[0].message.content });
  } catch (error: any) {
    return res.status(500).json({ error: error.message || "Something went wrong." });
  }
}
