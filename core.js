// core/core.js
const express = require("express");
const cors = require("cors");
const { launchFrontend, launchBackend, stopAll } = require("./processManager");
const path = require("path");
const fs = require("fs");
const app = express();
app.use(cors());
app.use(express.json());

// core/core.js
app.post("/deploy", async (req, res) => {
  try {
    const { projectPath } = req.body;

    if (!projectPath) {
      throw new Error("projectPath requis");
    }

    const resolved = path.resolve(projectPath);

    if (!fs.existsSync(resolved)) {
      throw new Error("Chemin projet invalide");
    }

    const backend = await launchBackend(resolved);
    const frontend = await launchFrontend(resolved);

  res.json({
  status: "ONLINE",
  project: path.basename(resolved),
  backend,
  frontend
});


  } catch (e) {
    console.error("[CORE ERROR]", e.message);
    res.status(400).json({ error: e.message });
  }
});


/**
 * STOP
 */
app.post("/stop", async (_, res) => {
  await stopAll();
  res.json({ status: "STOPPED" });
});

app.listen(4545, () =>
  console.log("[CORE] StarkWeb Core listening on 4545")
);
