import express from "express";
import OpenAI from "openai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const port = process.env.PORT || 3000;

if (!process.env.OPENAI_API_KEY) {
  console.error("Missing OPENAI_API_KEY. Add it to your Replit Secrets or .env file.");
  process.exit(1);
}

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

app.use(express.json({ limit: "1mb" }));
app.use(express.static("public"));

app.post("/api/chat", async (req, res) => {
  try {
    const incoming = req.body?.messages;

    if (!Array.isArray(incoming) || incoming.length === 0) {
      return res.status(400).json({ error: "Please enter a message." });
    }

    const messages = incoming
      .filter((m) =>
        m &&
        ["user", "assistant"].includes(m.role) &&
        typeof m.content === "string" &&
        m.content.trim().length > 0
      )
      .slice(-20)
      .map((m) => ({
        role: m.role,
        content: m.content.slice(0, 8000)
      }));

    if (messages.length === 0 || messages[messages.length - 1].role !== "user") {
      return res.status(400).json({ error: "A user message is required." });
    }

    const response = await openai.responses.create({
      model: process.env.OPENAI_MODEL || "gpt-6.3-astra",
      instructions: `
You are BILAL X AI, a helpful, professional general-purpose AI assistant.
Answer accurately, clearly, and respectfully.
Support English, Urdu, Roman Urdu, Pashto, and other languages.
Help with education, coding, writing, business, science, technology,
and everyday questions. Explain difficult topics step by step.
Be honest when you are uncertain. Do not claim to have performed actions
you have not performed. Format answers for easy reading.
      `.trim(),
      input: messages
    });

    res.json({ reply: response.output_text || "I couldn't generate a text response." });
  } catch (error) {
    console.error("OpenAI request failed:", error);
    res.status(500).json({
      error: "The AI service could not complete your request. Check your API key, model access, and API billing."
    });
  }
});

app.listen(port, "0.0.0.0", () => {
  console.log(`BILAL X AI is running on port ${port}`);
});
