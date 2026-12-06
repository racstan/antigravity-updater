// Fills the Python package (python/) with antigravity-updater, ready for `python -m build python`.
// Run it with `npm run build:python`.
//
// The package carries bin/, src/, package.json and the production node_modules (installed fresh from
// package-lock.json in a temporary folder, so your own node_modules is left alone), and writes the
// version from package.json, converted to Python's spelling.
import { execFileSync } from "node:child_process";
import { cpSync, existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));
const pkg = join(root, "python", "src", "antigravity_updater");
const app = join(pkg, "app");


/** 0.2.0 stays 0.2.0; 0.2.0-beta.1 becomes 0.2.0b1 (Python's spelling). */
function pythonVersion(v) {
  const m = /^(\d+\.\d+\.\d+)(?:-(alpha|beta|rc)\.(\d+))?$/.exec(v);
  if (!m) throw new Error(`build-python: cannot turn version ${v} into a Python version`);
  return m[2] ? `${m[1]}${{ alpha: "a", beta: "b", rc: "rc" }[m[2]]}${m[3]}` : m[1];
}

const version = JSON.parse(readFileSync(join(root, "package.json"), "utf8")).version;
const py = pythonVersion(version);

rmSync(app, { recursive: true, force: true });
cpSync(join(root, "bin"), join(app, "bin"), { recursive: true });
cpSync(join(root, "src"), join(app, "src"), { recursive: true });
cpSync(join(root, "package.json"), join(app, "package.json"));
cpSync(join(root, "LICENSE"), join(app, "LICENSE"));
cpSync(join(root, "LICENSE"), join(root, "python", "LICENSE"));

const deps = mkdtempSync(join(tmpdir(), "antigravity-updater-python-"));
try {
  // The package is marked Linux-only (os), which would stop npm ci on Windows and macOS; its dependencies are plain JavaScript.
  const manifest = JSON.parse(readFileSync(join(root, "package.json"), "utf8"));
  delete manifest.os;
  writeFileSync(join(deps, "package.json"), JSON.stringify(manifest, null, 2));
  cpSync(join(root, "package-lock.json"), join(deps, "package-lock.json"));
  const npm = process.platform === "win32" ? "npm.cmd" : "npm";
  // No node_modules/.bin links: Python's build refuses links to absolute paths in a source package, and the
  // app runs bin/ with Node directly, so it needs none of them.
  execFileSync(npm, ["ci", "--omit=dev", "--ignore-scripts", "--no-audit", "--no-fund", "--no-bin-links"], {
    cwd: deps,
    stdio: "inherit",
    shell: process.platform === "win32",
  });
  cpSync(join(deps, "node_modules"), join(app, "node_modules"), { recursive: true });
  rmSync(join(app, "node_modules", ".bin"), { recursive: true, force: true });
} finally {
  rmSync(deps, { recursive: true, force: true });
}

writeFileSync(join(pkg, "_version.py"), `# Written by scripts/build-python.mjs from package.json (${version}).\n__version__ = "${py}"\n`);
console.log(`build-python: python/ holds antigravity-updater ${version} (Python version ${py}).`);
