const path = require("path");
const fs = require("fs");
const { spawn } = require("child_process");
const { findFreePort } = require("./portManager");
const IGNORE_DIRS = [
  "node_modules",
  ".git",
  ".vscode",
  "dist",
  "build"
];

let backendProcess = null;
let frontendProcess = null;

function ensureExists(p, label) {
  if (!fs.existsSync(p)) {
    throw new Error(`${label} introuvable : ${p}`);
  }
}

/**
 * BACKEND
 */
/**
 * Recherche récursive d’un fichier backend
 */
function findBackendEntry(dir) {
  const files = fs.readdirSync(dir, { withFileTypes: true });

  for (const file of files) {
    if (file.isDirectory() && IGNORE_DIRS.includes(file.name)) continue;

    const fullPath = path.join(dir, file.name);

    if (
      file.isFile() &&
      ["server.js", "app.js"].includes(file.name)
    ) {
      return fullPath;
    }

    if (file.isDirectory()) {
      const found = findBackendEntry(fullPath);
      if (found) return found;
    }
  }

  return null;
}

async function launchBackend(projectPath) {
  const backendEntry = findBackendEntry(projectPath);

  if (!backendEntry) {
    throw new Error(
      "Aucun fichier backend détecté (server.js | index.js | app.js)"
    );
  }

  console.log("[CORE] Backend détecté :", backendEntry);

  backendProcess = spawn("node", [backendEntry], {
    cwd: path.dirname(backendEntry),
    stdio: "pipe"
  });

  backendProcess.stdout.on("data", d =>
    console.log("[BACKEND]", d.toString())
  );

  backendProcess.stderr.on("data", d =>
    console.error("[BACKEND ERROR]", d.toString())
  );

 return {
  status: "RUNNING",
  pid: backendProcess.pid,
  entry: backendEntry,
  url: "http://localhost:3000"
};

}


/**
 * FRONTEND
 */
function findFrontendRoot(dir) {
  const files = fs.readdirSync(dir, { withFileTypes: true });

  for (const file of files) {
    if (file.isDirectory() && IGNORE_DIRS.includes(file.name)) continue;

    const fullPath = path.join(dir, file.name);

    if (file.isFile() && file.name === "index.html") {
      return dir;
    }

    if (file.isDirectory()) {
      const found = findFrontendRoot(fullPath);
      if (found) return found;
    }
  }

  return null;
}

async function launchFrontend(projectPath) {
  const frontendRoot = findFrontendRoot(projectPath);

  if (!frontendRoot) {
    throw new Error("Aucun index.html détecté pour le frontend");
  }

  console.log("[CORE] Frontend détecté :", frontendRoot);

  const port = await findFreePort(3000);

  frontendProcess = spawn(
    "npx",
    ["serve", "-l", port],
    {
      cwd: frontendRoot,
      shell: true,
      stdio: "pipe"
    }
  );

  frontendProcess.stdout.on("data", d =>
    console.log("[FRONTEND]", d.toString())
  );

  frontendProcess.stderr.on("data", d =>
    console.error("[FRONTEND ERROR]", d.toString())
  );

return {
  status: "RUNNING",
  port,
  root: frontendRoot,
  url: `http://localhost:${port}`
};

}


/**
 * STOP
 */
async function stopAll() {
  backendProcess?.kill();
  frontendProcess?.kill();
}

module.exports = {
  launchBackend,
  launchFrontend,
  stopAll
};
