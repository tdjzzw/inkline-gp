// INKLINE GP is a drift-painting kart race where rivals steal your line.
// Ink dries in 12 seconds, with 8 karts, 3 laps, and 3 tracks.
// Run it with Node 22 using `node main.ts`.

import { cp, mkdir, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier, DossierError } from "./vendor/makefun-game.ts";

const rootDir = dirname(fileURLToPath(import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
const dossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

async function handInGame(): Promise<void> {
  await mkdir(outputDir, { recursive: true });
  await Promise.all([
    cp(join(rootDir, "game"), join(outputDir, "game"), { recursive: true }),
    cp(join(rootDir, "screenshots"), join(outputDir, "screenshots"), { recursive: true }),
  ]);

  try {
    const dossier = buildDossier(outputDir, dossierCaps);
    await writeFile(join(outputDir, "dossier.json"), dossier);
  } catch (error) {
    if (error instanceof DossierError) {
      console.error(`Dossier creation failed: ${error.message}`);
      process.exitCode = 1;
      return;
    }
    throw error;
  }
}

await handInGame();
