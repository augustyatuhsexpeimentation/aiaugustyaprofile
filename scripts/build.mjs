import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { home, casePage, resume, notFound } from '../src/templates.mjs';
import { profile, projects, posts } from '../src/content.mjs';

export const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export async function build() {
  if(profile.siteUrl && !/^https:\/\//.test(profile.siteUrl)) throw new Error('siteUrl must be an absolute HTTPS URL');
  for(const p of posts){if(!/^https:\/\//.test(p.url))throw new Error(`Article URL must use HTTPS: ${p.title}`);}
  const dist=path.join(root,'dist');
  await fs.rm(dist,{recursive:true,force:true});
  await fs.mkdir(dist,{recursive:true});
  await fs.cp(path.join(root,'public'),dist,{recursive:true});
  await fs.writeFile(path.join(dist,'index.html'),home());
  await fs.mkdir(path.join(dist,'resume'),{recursive:true});
  await fs.writeFile(path.join(dist,'resume/index.html'),resume());
  for(const project of projects){const directory=path.join(dist,'projects',project.slug);await fs.mkdir(directory,{recursive:true});await fs.writeFile(path.join(directory,'index.html'),casePage(project));}
  await fs.writeFile(path.join(dist,'404.html'),notFound());
  const routes=['/','/resume/',...projects.map(p=>`/projects/${p.slug}/`)];
  await fs.writeFile(path.join(dist,'robots.txt'),`User-agent: *\nAllow: /\n${profile.siteUrl?`Sitemap: ${new URL('/sitemap.xml',profile.siteUrl).href}\n`:''}`);
  if(profile.siteUrl){await fs.writeFile(path.join(dist,'sitemap.xml'),`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${routes.map(route=>`<url><loc>${new URL(route,profile.siteUrl).href}</loc></url>`).join('')}</urlset>`);}
  console.log(`Built ${routes.length} pages and a custom 404 into dist/.`);
}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url))await build();
