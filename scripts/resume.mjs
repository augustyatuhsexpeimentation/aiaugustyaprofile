import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { profile, projects, skills } from '../src/content.mjs';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const result=spawnSync(process.env.PYTHON||'python3',[path.join(root,'scripts/resume.py')],{input:JSON.stringify({profile,projects,skills}),encoding:'utf8',cwd:root});
if(result.status!==0){console.error(result.stderr||'PDF generation failed. Install Python 3 and reportlab (python3 -m pip install reportlab).');process.exit(1);}
console.log(result.stdout.trim());
