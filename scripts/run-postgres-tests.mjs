import {spawnSync} from 'node:child_process';import {fileURLToPath} from 'node:url';
if(!process.env.TEST_DATABASE_URL){console.error('TEST_DATABASE_URL is required. Use a disposable PostgreSQL database, never the live inventory. No PostgreSQL checks were run.');process.exitCode=1;}
else {const result=spawnSync(process.execPath,['--test','apps/api/test/postgres.integration.mjs','apps/api/test/staff-postgres.mjs'],{cwd:fileURLToPath(new URL('../',import.meta.url)),stdio:'inherit',env:process.env});process.exitCode=result.status??1;}
