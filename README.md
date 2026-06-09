\# ⚖️ The Tie Breaker - AI-Powered Decision Support SaaS



\*\*The Tie Breaker\*\* is a premium, highly interactive AI-driven decision-making dashboard designed to eliminate cognitive bias and help users evaluate complex dilemmas through objective, data-backed analysis. Built with a modern low-code/low-code hybrid approach and optimized for an exceptional executive user experience (UX).



\---



\## 📸 Media \& Interactive Demo



\### Product Preview

!\[App Screenshot](ekran1.png)



\### Walkthrough Video

> 💡 \*Check out the 1-minute video below to see the interactive sliders, dynamic state updates, and the analytical dashboard layout in action!\*



!\[Demo Video](The Tie Breaker.mp4)



\---



\## 🚀 Key Features



\* \*\*AI-Synthesized Verdicts:\*\* Instantly generates clear recommendations based on user constraints and goals with a calculated confidence indicator (`78% Confidence`).

\* \*\*Weighted Multi-Criteria Decision Grid:\*\* An interactive scorecard featuring functional sliders to adjust evaluation weights and satisfaction scores dynamically.

\* \*\*Interactive Simulation Sandbox (Pros \& Cons):\*\* Dynamic toggle mechanics allowing users to simulate the net balance impact of individual pros and cons.

\* \*\*Strategic SWOT Quadrant:\*\* A beautifully mapped 2x2 grid representing Strengths, Weaknesses, Opportunities, and Threats for selected options.

\* \*\*Cognitive Blindspots \& Risks Detector:\*\* AI analysis highlighting hidden human biases (status-quo bias, loss aversion) affecting the choice.

\* \*\*State Management (Local History Logs):\*\* Fully functional CRUD sidebar showing past decision logs with instant deletion capability and automated counter updates.



\---



\## 🛠️ Tech Stack \& Architecture



\* \*\*Frontend:\*\* React, Next.js / TypeScript, Tailwind CSS

\* \*\*Icons:\*\* Lucide React

\* \*\*AI Core Integration:\*\* Gemini 1.5 Flash (via Google AI Studio) utilizing Structured JSON Output Mode

\* \*\*State Management:\*\* React useState hooks for real-time calculations and live CRUD actions



\---



\## 📐 AI Prompt Architecture (Structured JSON)



The application relies on structured prompt engineering using Google AI Studio's JSON mode. The system instructions enforce the engine to return schema-compliant outputs mapped directly to the dashboard components:



```text

You are the expert decision-making core engine of "The Tie Breaker".

Evaluate the user's dilemma mathematically using a Weighted Scoring Matrix and SWOT structures.

You MUST respond ONLY with a single, valid JSON object matching the requested fields.

