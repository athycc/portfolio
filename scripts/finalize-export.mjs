import { readdir, readFile, writeFile, rm } from 'node:fs/promises';
import { join } from 'node:path';
import { createHash } from 'node:crypto';

// Static exports need hashes for Next's inline hydration data, not unsafe-inline.
async function visit(directory) {
  for (const entry of await readdir(directory, {withFileTypes:true})) {
    const path = join(directory,entry.name);
    if(entry.isDirectory()) await visit(path);
    else if(entry.name.endsWith('.html')) {
      const html = await readFile(path,'utf8');
      const hashes = [...html.matchAll(/<script\b(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/g)]
        .map(match => "'sha256-"+createHash('sha256').update(match[1]).digest('base64')+"'");
      const policy = "default-src 'self'; script-src 'self' "+[...new Set(hashes)].join(' ')+"; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self'; media-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'none'; form-action 'none'";
      await writeFile(path, html.replace('<head>','<head><meta http-equiv="Content-Security-Policy" content="'+policy+'">'));
    }
  }
}
await visit('out');
// This isolated study does not publish unreviewed dashboard/company media.
// Original files stay in public/ and Git for the later content migration.
const studyMedia = new Set(['character/cath-cutout.png','projects/scd-south-highlights.webp','projects/scd-mega-highlights.webp']);
async function excludeUnusedMedia(directory, relative = '') {
  for (const entry of await readdir(directory,{withFileTypes:true})) {
    const name = relative ? relative+'/'+entry.name : entry.name;
    if(entry.isDirectory()) await excludeUnusedMedia(join(directory,entry.name),name);
    else if(!studyMedia.has(name)) await rm(join('out',name),{force:true});
  }
}
await excludeUnusedMedia('public');
console.log('Static hydration script hashes added.');
