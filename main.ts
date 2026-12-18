// Lanternfall hand-in: copy the static game and its screenshots into the
// output folder, then let the kit library write the dossier beside them.
// Runs twice in the grader and must produce identical bytes both times,
// so nothing here depends on clocks, randomness or directory order.

import { cpSync, existsSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-game.ts";

const root = dirname(fileURLToPath(import.meta.url));
const output = process.env.MAKEFUN_OUTPUT_DIR || "/output";

// The caps this bounty grades with: dossier text, screenshot count and
// size, and the game tree's file count, total bytes and path length.
const CAPS = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function handIn(): void {
  mkdirSync(output, { recursive: true });
  for (const part of ["game", "screenshots"]) {
    const from = join(root, part);
    if (!existsSync(from)) throw new Error(`missing ${part}/ beside main.ts`);
    const to = join(output, part);
    rmSync(to, { recursive: true, force: true });
    cpSync(from, to, { recursive: true });
  }
  mkdirSync(output, { recursive: true });
  const dossier = buildDossier(output, CAPS);
  writeFileSync(join(output, "dossier.json"), dossier);
  console.log(`lanternfall: game + screenshots copied, dossier ${dossier.length} bytes`);
}

handIn();
