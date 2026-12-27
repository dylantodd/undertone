// Export a standalone site and a drop-in update for the personal portfolio.
import { mkdir, copyFile, readFile, writeFile, rm } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const base=fileURLToPath(new URL('../',import.meta.url));
const shared=[
  'js/orbit.js','js/light.js','js/solo.js','css/undertone.css','img/orbit.webp',
  ...['scenes','water','canopy','storm','ember','earth'].map(name=>'audio/'+name+'.js')
];
const identity=[
  'img/stamp.png',
  'fonts/Cormorant_400Regular.woff','fonts/DMSans_400Regular.woff','fonts/DMMono_400Regular.woff',
  'fonts/OFL-cormorant.txt','fonts/OFL-dm-sans.txt','fonts/OFL-dm-mono.txt'
];
const page=await readFile(join(base,'index.html'),'utf8');
const portfolio=page.replaceAll('"assets/','"../assets/').replace('https://dylanmichaeltodd.com/#lab','../index.html#lab');
for(const [folder,entry,markup,paths] of [
  ['dist','index.html',page,[...shared,...identity]],
  ['portfolio','undertone/index.html',portfolio,shared]
]){
  const target=join(base,folder);
  await rm(target,{recursive:true,force:true});
  await mkdir(dirname(join(target,entry)),{recursive:true});
  await writeFile(join(target,entry),markup);
  for(const p of paths){
    const path=join('assets',p);
    await mkdir(dirname(join(target,path)),{recursive:true});
    await copyFile(join(base,path),join(target,path));
  }
  console.log(folder+' built with '+paths.length+' local assets');
}
