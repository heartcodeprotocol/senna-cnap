// /pages/api/gpt.ts

import type { NextApiRequest, NextApiResponse } from 'next';
import OpenAI from 'openai';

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
    const completion = await openai.chat.completions.create({
      model: 'gpt-4', // Or 'gpt-4o' if you're using OpenAI's latest model
      messages: [{ role: 'user', content: prompt }],
    });

    const message = completion.choices[0].message.content;
    res.status(200).json({ message });
  } catch (error: any) {
    console.error('OpenAI error:', error);
    res.status(500).json({ error: 'Error from OpenAI API', detail: error.message });
  }
}
