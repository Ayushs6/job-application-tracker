import express from "express";
import cors from "cors";
import "./db.ts"; // initialize DB + schema on boot
import { applicationsRouter } from "./routes/applications.ts";
import { miscRouter } from "./routes/misc.ts";

const app = express();
// Use a dedicated env var (not the generic PORT) so that preview/launch managers
// which inject PORT for the frontend don't make the API bind the client's port.
const PORT = Number(process.env.SERVER_PORT) || 4000;

app.use(cors());
app.use(express.json());

app.get("/api/health", (_req, res) => res.json({ ok: true }));

app.use("/api/applications", applicationsRouter);
app.use("/api", miscRouter);

// Centralized error handler.
app.use((err: unknown, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error(err);
  res.status(500).json({ error: "Internal server error" });
});

app.listen(PORT, () => {
  console.log(`[server] Job tracker API listening on http://localhost:${PORT}`);
});
