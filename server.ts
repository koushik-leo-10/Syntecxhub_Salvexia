import express from "express";
import path from "path";
import dotenv from "dotenv";
import { GoogleGenAI } from "@google/genai";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json({ limit: "10mb" }));

// Server-side Gemini AI setup
const getAi = () => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return null;
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
};

// API Endpoint for AI Data Science & Regression Modeling Advice
app.post("/api/ai/explain", async (req, res) => {
  try {
    const { prompt, datasetInfo, modelMetrics } = req.body;
    const ai = getAi();
    if (!ai) {
      return res.status(500).json({
        error: "GEMINI_API_KEY is missing in server environment.",
      });
    }

    const systemInstruction = `You are Salvexia's AI Machine Learning & Data Science Mentor, an expert in regression modeling, scikit-learn, statistics, and salary prediction.
Your tone is encouraging, precise, beginner-friendly, and mathematically grounded.
Answer questions about single vs multiple linear regression, RMSE, R², handling missing values, categorical encoding, feature importance, and model selection.
Keep explanations concise, scannable, and actionable. Use markdown syntax with bold text, bullet points, and code snippets where appropriate.`;

    const contents = `User Context:
Dataset Summary: ${JSON.stringify(datasetInfo || {})}
Model Metrics: ${JSON.stringify(modelMetrics || {})}

User Question/Prompt:
${prompt}`;

    const response = await ai.models.generateContent({
      model: "gemini-3.6-flash",
      contents,
      config: {
        systemInstruction,
        temperature: 0.7,
      },
    });

    res.json({ text: response.text || "No response generated." });
  } catch (error: any) {
    console.error("Error in /api/ai/explain:", error);
    res.status(500).json({ error: error?.message || "Internal server error" });
  }
});

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Salvexia ML Studio server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start server:", err);
});
