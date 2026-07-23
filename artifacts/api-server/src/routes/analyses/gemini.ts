import { GoogleGenerativeAI } from "@google/generative-ai";

const apiKey = process.env["GEMINI_API_KEY"];

if (!apiKey) {
  throw new Error(
    "GEMINI_API_KEY is missing. Add it to Replit Secrets to enable AI analysis.",
  );
}

const genAI = new GoogleGenerativeAI(apiKey);

export interface AnalysisResult {
  whyItFits: string;
  comparisonWithAlternatives: string;
  advantages: string[];
  disadvantages: string[];
  tradeoffs: string[];
  potentialRisks: string[];
  bestPractices: string[];
  recommendations: string[];
  expectedConsequences: string[];
}

interface ProjectContext {
  projectName: string;
  projectDescription: string;
  industry: string;
  projectType: string;
  expectedUsers: string;
  teamSize: string;
  budget: string;
  timeToMarket: string;
  scalabilityRequirement: string;
  securityRequirement: string;
  availabilityRequirement: string;
  realtimeRequirement: string;
  selectedPattern: string;
  alternativePatterns: string[];
}

export async function analyzeArchitecture(
  ctx: ProjectContext,
): Promise<AnalysisResult> {
  const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

  const alternatives =
    ctx.alternativePatterns.length > 0
      ? ctx.alternativePatterns.join(", ")
      : "none specified";

  const prompt = `You are a Senior Principal Solution Architect with 20+ years of experience evaluating and documenting architecture decisions for enterprise software projects.

A Solution Architect has chosen an architecture pattern for their project. Your task is to evaluate and document this decision objectively and professionally. Do NOT redesign the system or tell them their decision is simply right or wrong. Instead, analyze the impact of this decision in the context of their specific project constraints.

## Project Context

- **Project Name:** ${ctx.projectName}
- **Description:** ${ctx.projectDescription}
- **Industry:** ${ctx.industry}
- **Project Type:** ${ctx.projectType}
- **Expected Users:** ${ctx.expectedUsers}
- **Team Size:** ${ctx.teamSize}
- **Budget:** ${ctx.budget}
- **Time to Market:** ${ctx.timeToMarket}
- **Scalability Requirement:** ${ctx.scalabilityRequirement}
- **Security Requirement:** ${ctx.securityRequirement}
- **Availability Requirement:** ${ctx.availabilityRequirement}
- **Real-time Requirement:** ${ctx.realtimeRequirement}

## Architecture Decision

- **Selected Pattern:** ${ctx.selectedPattern}
- **Alternatives Considered:** ${alternatives}

## Your Task

Respond ONLY with a valid JSON object in this exact structure (no markdown, no code blocks, just raw JSON):

{
  "whyItFits": "2-3 paragraphs explaining why this architecture aligns with the specific project constraints, team capabilities, and business goals. Reference specific project details.",
  "comparisonWithAlternatives": "2-3 paragraphs comparing the selected pattern against each alternative considered, highlighting key differentiation points relevant to this project context.",
  "advantages": ["specific advantage 1", "specific advantage 2", "specific advantage 3", "specific advantage 4", "specific advantage 5"],
  "disadvantages": ["specific disadvantage 1", "specific disadvantage 2", "specific disadvantage 3", "specific disadvantage 4"],
  "tradeoffs": ["concrete tradeoff 1", "concrete tradeoff 2", "concrete tradeoff 3", "concrete tradeoff 4"],
  "potentialRisks": ["specific risk 1 with mitigation hint", "specific risk 2 with mitigation hint", "specific risk 3 with mitigation hint", "specific risk 4 with mitigation hint"],
  "bestPractices": ["actionable best practice 1", "actionable best practice 2", "actionable best practice 3", "actionable best practice 4", "actionable best practice 5"],
  "recommendations": ["concrete recommendation 1", "concrete recommendation 2", "concrete recommendation 3", "concrete recommendation 4"],
  "expectedConsequences": ["expected consequence 1 (positive or negative)", "expected consequence 2", "expected consequence 3", "expected consequence 4"]
}

Be specific to this project — do not give generic architecture advice. Write as an experienced architect who has reviewed hundreds of similar projects in the ${ctx.industry} industry.`;

  const result = await model.generateContent(prompt);
  const text = result.response.text().trim();

  // Strip markdown code fences if present
  const cleaned = text
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/```\s*$/i, "")
    .trim();

  const parsed = JSON.parse(cleaned) as AnalysisResult;
  return parsed;
}
