import { Router, type IRouter } from "express";
import { eq, sql, desc } from "drizzle-orm";
import { db, analysesTable } from "@workspace/db";
import {
  CreateAnalysisBody,
  GetAnalysisParams,
  DeleteAnalysisParams,
  ListAnalysesResponse,
  CreateAnalysisResponse,
  GetAnalysisResponse,
  GetAnalysisStatsResponse,
} from "@workspace/api-zod";
import { analyzeArchitecture } from "./gemini";
import { logger } from "../../lib/logger";

const router: IRouter = Router();

// GET /analyses/stats — must be defined before /analyses/:id
router.get("/analyses/stats", async (req, res): Promise<void> => {
  const rows = await db
    .select({
      selectedPattern: analysesTable.selectedPattern,
      industry: analysesTable.industry,
      createdAt: analysesTable.createdAt,
    })
    .from(analysesTable);

  const total = rows.length;

  const byPattern: Record<string, number> = {};
  const byIndustry: Record<string, number> = {};

  for (const row of rows) {
    byPattern[row.selectedPattern] = (byPattern[row.selectedPattern] ?? 0) + 1;
    byIndustry[row.industry] = (byIndustry[row.industry] ?? 0) + 1;
  }

  const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
  const recentCount = rows.filter((r) => r.createdAt >= sevenDaysAgo).length;

  res.json(
    GetAnalysisStatsResponse.parse({ total, byPattern, byIndustry, recentCount }),
  );
});

// GET /analyses
router.get("/analyses", async (req, res): Promise<void> => {
  const rows = await db
    .select({
      id: analysesTable.id,
      projectName: analysesTable.projectName,
      selectedPattern: analysesTable.selectedPattern,
      industry: analysesTable.industry,
      projectType: analysesTable.projectType,
      createdAt: analysesTable.createdAt,
    })
    .from(analysesTable)
    .orderBy(desc(analysesTable.createdAt));

  res.json(ListAnalysesResponse.parse(rows));
});

// POST /analyses
router.post("/analyses", async (req, res): Promise<void> => {
  const parsed = CreateAnalysisBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const input = parsed.data;

  req.log.info(
    { project: input.projectName, pattern: input.selectedPattern },
    "Running architecture analysis",
  );

  let result;
  try {
    result = await analyzeArchitecture(input);
  } catch (err) {
    req.log.error({ err }, "Gemini analysis failed");
    // Surface quota errors as 429 so the client can handle them distinctly
    const isQuota =
      typeof err === "object" &&
      err !== null &&
      "status" in err &&
      (err as { status: number }).status === 429;
    if (isQuota) {
      res.status(429).json({ error: "quota_exceeded" });
      return;
    }
    res.status(500).json({ error: "AI analysis failed. Please retry." });
    return;
  }

  // Analysis history is stored in the browser (localStorage) — no DB insert.
  // Synthesise a full Analysis object and return it; the frontend saves it locally.
  const synthesized = {
    id: Date.now(),
    projectName: input.projectName,
    projectDescription: null,
    industry: input.industry,
    projectType: input.projectType ?? "",
    expectedUsers: input.expectedUsers,
    teamSize: null,
    budget: null,
    timeToMarket: null,
    scalabilityRequirement: input.scalabilityRequirement,
    securityRequirement: null,
    availabilityRequirement: input.availabilityRequirement,
    realtimeRequirement: input.realtimeRequirement,
    selectedPattern: input.selectedPattern,
    alternativePatterns: input.alternativePatterns,
    result,
    createdAt: new Date(),
  };

  res.status(201).json(CreateAnalysisResponse.parse(synthesized));
});

// GET /analyses/:id
router.get("/analyses/:id", async (req, res): Promise<void> => {
  const params = GetAnalysisParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [row] = await db
    .select()
    .from(analysesTable)
    .where(eq(analysesTable.id, params.data.id));

  if (!row) {
    res.status(404).json({ error: "Analysis not found" });
    return;
  }

  res.json(GetAnalysisResponse.parse(row));
});

// DELETE /analyses — delete all
router.delete("/analyses", async (req, res): Promise<void> => {
  await db.delete(analysesTable);
  res.sendStatus(204);
});

// DELETE /analyses/:id
router.delete("/analyses/:id", async (req, res): Promise<void> => {
  const params = DeleteAnalysisParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [deleted] = await db
    .delete(analysesTable)
    .where(eq(analysesTable.id, params.data.id))
    .returning();

  if (!deleted) {
    res.status(404).json({ error: "Analysis not found" });
    return;
  }

  res.sendStatus(204);
});

export default router;
