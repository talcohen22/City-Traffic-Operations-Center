// Windows terminals may start in "c:\...", which makes Vitest load itself twice and fail.
// Start it from the folder name exactly as the disk spells it.
import { spawnSync } from 'node:child_process'
import { realpathSync } from 'node:fs'
import { join } from 'node:path'

const cwd = realpathSync.native(process.cwd())
const vitest = join(cwd, 'node_modules', 'vitest', 'vitest.mjs')
process.exit(spawnSync(process.execPath, [vitest, 'run'], { cwd, stdio: 'inherit' }).status ?? 1)
