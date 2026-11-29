import {spawnSync} from 'node:child_process';import {fileURLToPath} from 'node:url';import {mkdirSync,writeFileSync} from 'node:fs';
const root=new URL('../',import.meta.url);mkdirSync(new URL('test-results/browser/',root),{recursive:true});let failed=false;const logs=[];
for(const file of ['storefront','staff','footer','popup','scroll']){const result=spawnSync(process.execPath,[fileURLToPath(new URL('tests/browser/'+file+'.mjs',root))],{cwd:root,encoding:'utf8',env:process.env});const output='\n'+file+'\n'+(result.stdout||'')+(result.stderr||'')+(result.error?.message||'');process.stdout.write(output);logs.push(output);if(result.status!==0){failed=true;break;}}
writeFileSync(new URL('test-results/browser/results.txt',root),logs.join('\n'));process.exitCode=failed?1:0;
