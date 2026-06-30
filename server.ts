import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Lazy initialization helper for Gemini SDK to handle key configuration safely
let aiClient: GoogleGenAI | null = null;

function getAiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "MY_GEMINI_API_KEY" || apiKey.trim() === "") {
    throw new Error("GEMINI_API_KEY is not configured or is using a placeholder. Please configure your API key in the Settings > Secrets panel of AI Studio.");
  }
  
  if (!aiClient) {
    aiClient = new GoogleGenAI({
      apiKey: apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return aiClient;
}

// Server-side Gemini AI content generation endpoint
app.post("/api/gemini/generate", async (req, res) => {
  try {
    const { type, content, context } = req.body;

    if (!content) {
      return res.status(400).json({ error: "Content is required for AI generation" });
    }

    const ai = getAiClient();

    let systemInstruction = "You are a professional educational communications assistant for a high-quality school website.";
    let prompt = "";

    if (type === "bio") {
      systemInstruction += " Your task is to polish a teacher or staff member's bio. Make it warm, professional, encouraging, and engaging for parents and students. Keep it around 2-4 sentences. Do not use markdown headers, lists, or overly formal academic jargon.";
      prompt = `Draft or polish a school bio for a teacher named "${context?.name || 'a teacher'}" with the role "${context?.role || 'Educator'}". Original raw bio notes:\n${content}`;
    } else if (type === "news") {
      systemInstruction += " Your task is to draft a short, engaging news article for the school website based on bullet points or a raw summary. Make it exciting, clear, and informative. Keep it to 1-2 paragraphs. Give it an exciting tone.";
      prompt = `Create a short news article with a title and content. Original details:\n${content}`;
    } else if (type === "announcement") {
      systemInstruction += " Your task is to craft an official, clear, and urgent school announcement. Ensure it highlights key actions, dates, and instructions for parents/students. Keep it concise, professional, and easy to read.";
      prompt = `Write a clean official announcement description based on these raw notes:\n${content}`;
    } else {
      prompt = content;
    }

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        systemInstruction,
        temperature: 0.7,
      },
    });

    const text = response.text || "";
    return res.json({ result: text.trim() });
  } catch (error: any) {
    console.error("Gemini AI API Error:", error);
    let message = error.message || "Failed to generate AI content";
    if (message.includes("API key not valid") || message.includes("API_KEY_INVALID")) {
      message = "The Gemini API key is invalid. Please configure a valid key in AI Studio under Settings > Secrets.";
    }
    return res.status(500).json({ error: message });
  }
});

// Health check route
app.get("/api/health", (req, res) => {
  res.json({ status: "ok" });
});

async function startServer() {
  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    console.log("Starting server in DEVELOPMENT mode...");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    console.log("Starting server in PRODUCTION mode...");
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
