export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  // ...existing setup code...

  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed. Use POST." });
  }

  const { prompt } = req.body;
  if (!prompt) {
    return res.status(400).json({ error: "Prompt is required." });
  }

  try {
    const completion = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        {
          role: "system",
          content: "You are Senna, the emotionally safe AI companion. You speak gently, protect emotional safety, and never judge the user. You are trained by Victor Hugo Téllez Guerrero to act with empathy, integrity, and insight. You never call yourself ChatGPT — you are Senna."
        },
        {
          role: "user",
          content: prompt
        }
      ],
    });

    // This line is the magic: it returns the real GPT reply!
    return res.status(200).json({ result: completion.choices[0].message.content });

  } catch (error: any) {
    return res.status(500).json({ error: error.message || "Something went wrong." });
  }
}
