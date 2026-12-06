// The Inkwell Alibi — the hand-in program (Node 22, standard library only).
//
// It copies this repository's game/ and screenshots/ beside itself into the
// output directory and writes /output/dossier.json with buildDossier from the
// vendored make.fun library, so the judge can read the game. It never deletes
// anything in the output directory: it only copies into it and writes the
// dossier file. Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output:
//
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
//
// Serve the game locally with `node serve.ts`, then open http://localhost:8080.

import { cpSync, existsSync, lstatSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The scorer's own caps for this bounty: 160 KiB of dossier text, at most 4
// screenshots of at most 256 KiB, game/ at most 993 entries and 48 MiB.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

mkdirSync(outDir, { recursive: true });
cpSync(join(repoRoot, 'game'), join(outDir, 'game'), { recursive: true });
mkdirSync(join(outDir, 'screenshots'), { recursive: true });
if (existsSync(join(repoRoot, 'screenshots'))) {
  cpSync(join(repoRoot, 'screenshots'), join(outDir, 'screenshots'), { recursive: true });
}

try {
  writeFileSync(join(outDir, 'dossier.json'), buildDossier(outDir, caps));
  console.log('dossier written: ' + join(outDir, 'dossier.json'));
} catch (err) {
  if (err instanceof DossierError) {
    console.error(refusalReport(outDir, err));
    process.exitCode = 1;
  } else {
    throw err;
  }
}

// ---- refusal reporting (my own checks, mirroring the scorer's caps) ----

interface FoundFile { rel: string; bytes: number; isDir: boolean; }

// Walk a directory tree, collecting every entry with its size.
function walkTree(root: string, rel: string, found: FoundFile[]): void {
  let entries;
  try {
    entries = readdirSync(rel === '' ? root : join(root, rel), { withFileTypes: true });
  } catch {
    return;
  }
  for (const entry of entries) {
    const path = rel === '' ? entry.name : `${rel}/${entry.name}`;
    const st = lstatSync(join(root, path));
    if (st.isDirectory()) {
      found.push({ rel: path, bytes: 0, isDir: true });
      walkTree(root, path, found);
    } else {
      found.push({ rel: path, bytes: st.size, isDir: false });
    }
  }
}

function fmt(n: number): string {
  return n.toLocaleString('en-US');
}

// Every refusal buildDossier would make, one line each, so a local run shows
// all of them at once instead of stopping at the first.
function refusalReport(dir: string, firstError: Error): string {
  const lines: string[] = [];
  const gameRoot = join(dir, 'game');
  const gameFiles: FoundFile[] = [];
  if (!existsSync(gameRoot)) {
    lines.push('dossier: game/ is missing (it holds the static game files)');
  } else {
    walkTree(gameRoot, '', gameFiles);
    const longPaths = gameFiles.filter((f) => Buffer.byteLength(f.rel) > 1000);
    for (const f of longPaths.slice(0, 5)) {
      lines.push(`dossier cap: game/${f.rel} is a path of ${fmt(Buffer.byteLength(f.rel))} bytes (max 1,000)`);
    }
    if (gameFiles.length > 993) {
      lines.push(`dossier cap: game/ has ${fmt(gameFiles.length)} files and directories (max 993)`);
    }
    const total = gameFiles.reduce((sum, f) => sum + f.bytes, 0);
    if (total > 50331648) {
      lines.push(`dossier cap: game/'s files come to ${fmt(total)} bytes (max 50,331,648)`);
    }
    const index = gameFiles.find((f) => f.rel === 'index.html');
    if (!index) lines.push('dossier: game/index.html is missing (the page a browser opens)');
    else if (index.bytes > 1048576) lines.push(`dossier cap: game/index.html is ${fmt(index.bytes)} bytes (max 1,048,576)`);
    const links = gameFiles.filter((f) => {
      try {
        return lstatSync(join(gameRoot, f.rel)).isSymbolicLink();
      } catch {
        return false;
      }
    });
    for (const f of links) lines.push(`dossier: game/${f.rel} is a symbolic link (game/ holds plain files only)`);
  }

  const shotsDir = join(dir, 'screenshots');
  if (!existsSync(shotsDir)) {
    lines.push('dossier: screenshots/ is missing (it holds the game screenshots)');
  } else {
    const shots = readdirSync(shotsDir, { withFileTypes: true })
      .filter((e) => e.isFile() && !e.name.startsWith('.'))
      .map((e) => e.name)
      .sort();
    if (shots.length === 0) lines.push('dossier: screenshots/ holds no image');
    if (shots.length > 4) lines.push(`dossier cap: screenshots/ has ${shots.length} files (max 4)`);
    const pngHead = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
    for (const name of shots) {
      if (!/^[A-Za-z0-9_][A-Za-z0-9._-]{0,127}$/.test(name)) {
        lines.push(`dossier: screenshots/${name}: a name is letters, digits and . _ -, 1 to 128 characters`);
      }
      const bytes = lstatSync(join(shotsDir, name)).size;
      if (bytes > 262144) lines.push(`dossier cap: screenshots/${name} is ${fmt(bytes)} bytes (max 262,144)`);
      const head = readFileSync(join(shotsDir, name)).subarray(0, 8);
      if (!head.equals(pngHead) && !(head[0] === 0xff && head[1] === 0xd8 && head[2] === 0xff)) {
        lines.push(`dossier: screenshots/${name} is neither a PNG nor a JPEG`);
      }
    }
  }

  const header = 'main.ts: no dossier.json written: buildDossier refuses this entry'
    + (lines.length === 0 ? '' : ` (${lines.length} ${lines.length === 1 ? 'reason' : 'reasons'}):`);
  return [header, ...lines.map((l) => '  ' + l), `(buildDossier stopped at the first it met: ${firstError.message})`].join('\n');
}
