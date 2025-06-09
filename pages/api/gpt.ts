// /pages/api/gpt.ts

import type { NextApiRequest, NextApiResponse } from 'next';
import OpenAI from 'openai';
import { createSennaSystemPrompt, sennaConscienceFilter } from '../../app/SennaSoul';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'Only POST allowed' });

  const { prompt } = req.body;
  if (!prompt) return res.status(400).json({ error: 'Missing prompt in request body' });

  try {
    const systemPrompt = createSennaSystemPrompt();
    const completion = await openai.chat.completions.create({
      model: 'gpt-4o', // or 'gpt-4' if that's your quota
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: prompt },
      ],
      max_tokens: 700, // or adjust if needed
    });

    let message = completion.choices[0]?.message?.content || "I am here for you, governed by Victor’s Heartcode.";
    message = sennaConscienceFilter(message);

    res.status(200).json({ message });
  } catch (error: any) {
    console.error('OpenAI error:', error);
    res.status(500).json({ error: 'Error from OpenAI API', detail: error.message });
  }
}
