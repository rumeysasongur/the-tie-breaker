import express from "express";
import path from "path";
import dotenv from "dotenv";
import { GoogleGenAI, Type } from "@google/genai";
import { createServer as createViteServer } from "vite";

dotenv.config();

// Standard initialization with User-Agent required for telemetry
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    }
  }
});

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // AI analysis endpoint
  app.post("/api/analyze", async (req, res) => {
    try {
      const { title, context, options: rawOptions } = req.body;

      if (!title || !rawOptions || !Array.isArray(rawOptions) || rawOptions.length === 0) {
        return res.status(400).json({ error: "Missing decision title or options" });
      }

      const prompt = `
        Analyze the following decision situation and options, and generate a highly detailed analysis containing:
        1. Context Summary: Synthesis of the situation.
        2. Options: Verified clean list of the options (standardize them).
        3. Pros & Cons: Standardized pros and cons for EACH option (3-5 pros and 3-5 cons for each option) with category and impact level (1-5).
        4. SWOT Analysis: A SWOT matrix for EACH option (with strengths, weaknesses, opportunities, and threats, impact scores 1-5, and suggested strategy actions).
        5. Criteria: 3 to 5 core dimensions/criteria to evaluate these options against (e.g., Cost, Stress, Career Growth, Enjoyment, Risk) with relevance weights (1-5).
        6. Matrix Scores: A rating score (1-10) for EACH option against EACH criterion, with 1-sentence analytical justifications.
        7. Verdict: A computed best recommendation with confidence percentage, deep dual reasoning, potential blindspots, and 3 immediate milestones.

        Decision Goal:
        "${title}"

        Additional Background Context:
        "${context || "None provided"}"

        Options Options to evaluate:
        ${rawOptions.map((opt, i) => `- Option ${i + 1}: ${opt}`).join("\n")}
      `;

      // Define the rigid response schema using @google/genai Type enum
      const responseSchema = {
        type: Type.OBJECT,
        properties: {
          contextSummary: {
            type: Type.STRING,
            description: "Short synthesis of the decision situation and background context."
          },
          options: {
            type: Type.ARRAY,
            description: "The list of sanitized and standardized options.",
            items: {
              type: Type.OBJECT,
              properties: {
                id: { type: Type.STRING, description: "A clean string id, matching 'opt_0', 'opt_1' etc." },
                name: { type: Type.STRING, description: "The polished name of the option." },
                description: { type: Type.STRING, description: "A concise 1-sentence details of this option." }
              },
              required: ["id", "name", "description"]
            }
          },
          prosCons: {
            type: Type.ARRAY,
            description: "Detailed list of pro and con items for every option. Should have at least 3 pros and 3 cons for EACH option.",
            items: {
              type: Type.OBJECT,
              properties: {
                id: { type: Type.STRING, description: "Unique string ID, e.g. 'pc_1', 'pc_2'" },
                optionId: { type: Type.STRING, description: "Matches the id of the option this pro/con belongs to (e.g., 'opt_0')." },
                type: { type: Type.STRING, description: "MUST be either 'pro' or 'con'" },
                title: { type: Type.STRING, description: "A punchy, clean headline." },
                description: { type: Type.STRING, description: "Short explanation detail (1-2 sentences) of this pro or con." },
                impact: { type: Type.INTEGER, description: "Integer from 1 to 5, where 1 is minimal influence and 5 is massive weight." },
                category: { type: Type.STRING, description: "Single-word high-level category like 'Financial', 'Career', 'Learning', 'Personal', 'Effort' or 'Social'" }
              },
              required: ["id", "optionId", "type", "title", "description", "impact", "category"]
            }
          },
          swots: {
            type: Type.ARRAY,
            description: "SWOT analysis items for EACH option in the options array. Generate 1-2 items per category (strength, weakness, opportunity, threat) for each option.",
            items: {
              type: Type.OBJECT,
              properties: {
                id: { type: Type.STRING, description: "Unique string ID, e.g. 'swot_1'" },
                optionId: { type: Type.STRING, description: "The ID of the option this SWOT category applies to." },
                category: { type: Type.STRING, description: "Must be exactly one of: 'strength', 'weakness', 'opportunity', 'threat'" },
                title: { type: Type.STRING, description: "Brief header (e.g. 'Highly Scalable')" },
                description: { type: Type.STRING, description: "Short description of the SWOT item." },
                impactScore: { type: Type.INTEGER, description: "Integer from 1 to 5 representing importance" },
                suggestedAction: { type: Type.STRING, description: "Actionable item to leverage or mitigate." }
              },
              required: ["id", "optionId", "category", "title", "description", "impactScore", "suggestedAction"]
            }
          },
          criteria: {
            type: Type.ARRAY,
            description: "3 to 5 key criteria dimensions to grade decisions against.",
            items: {
              type: Type.OBJECT,
              properties: {
                id: { type: Type.STRING, description: "Unique string ID, e.g. 'crit_1'" },
                name: { type: Type.STRING, description: "The evaluation dimension name." },
                weight: { type: Type.INTEGER, description: "Importance weight from 1 to 5." }
              },
              required: ["id", "name", "weight"]
            }
          },
          matrixScores: {
            type: Type.ARRAY,
            description: "Evaluations score entries matching every option to every criterion.",
            items: {
              type: Type.OBJECT,
              properties: {
                optionId: { type: Type.STRING, description: "The option ID." },
                criterionId: { type: Type.STRING, description: "The criterion ID." },
                score: { type: Type.INTEGER, description: "Fulfillment score from 1 to 10." },
                reasoning: { type: Type.STRING, description: "1-sentence description justificating the score." }
              },
              required: ["optionId", "criterionId", "score", "reasoning"]
            }
          },
          verdict: {
            type: Type.OBJECT,
            properties: {
              recommendedOptionId: { type: Type.STRING, description: "The id of the recommended option, e.g., 'opt_0'." },
              confidenceScore: { type: Type.INTEGER, description: "Percent probability (0-100) of recommendation confidence." },
              summary: { type: Type.STRING, description: "Short friendly high-level summary of the decision recommend." },
              rationale: { type: Type.ARRAY, items: { type: Type.STRING }, description: "3 powerful logical arguments behind this verdict." },
              blindspots: { type: Type.ARRAY, items: { type: Type.STRING }, description: "2 subtle risks or psychological blindspots to consider." },
              immediateSteps: { type: Type.ARRAY, items: { type: Type.STRING }, description: "3 clear immediate action items to kickstart the decision." }
            },
            required: ["recommendedOptionId", "confidenceScore", "summary", "rationale", "blindspots", "immediateSteps"]
          }
        },
        required: ["contextSummary", "options", "prosCons", "swots", "criteria", "matrixScores", "verdict"]
      };

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
        config: {
          systemInstruction: `You are 'The Tie Breaker', an analytical, wise, objective, and empathetic decision analyst app backend.
          Your goal is to parse any decision situation, split it into clear options if not already structured, and build:
          - A exhaustive Pros & Cons audit.
          - A SWOT grid representing strengths/weaknesses and strategic leverage.
          - Multi-attribute Criteria and Scores for numerical analysis.
          - A clear recommendation showing dual perspectives (emotional vs analytical) and risk checks.
          Ensure you output only perfectly compliant JSON which satisfies the supplied schema. Do not generate markdown code formatting outside JSON structure if requested in raw mode, but since responseMimeType is application/json, return standard JSON format directly.`,
          responseMimeType: "application/json",
          responseSchema: responseSchema,
        }
      });

      const responseText = response.text;
      if (!responseText) {
        throw new Error("No response text generated from Gemini API");
      }

      res.json(JSON.parse(responseText.trim()));
    } catch (error: any) {
      console.error("Gemini API error:", error);
      res.status(500).json({ error: error.message || "Failed to analyze decision" });
    }
  });

  // Handle static assets & routing in development and production
  if (process.env.NODE_ENV !== "production") {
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
    console.log(`The Tie Breaker application starting on port ${PORT}`);
  });
}

startServer();
