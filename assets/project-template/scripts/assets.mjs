import path from 'node:path';
import {layersFor,fileAt} from '../shared/layers.mjs';

export function referencedFiles(project) {
  const files=new Set();
  function add(file) {
    if(typeof file!=='string'||!file||path.isAbsolute(file)||file.includes(':')||file.split(/[\\/]/).includes('..')) throw Error('Invalid asset path '+file);
    files.add(file.replaceAll('\\','/'));
  }
  if(project.fontFile) add(project.fontFile);
  for(const e of project.episodes) {
    if(e.audio.required!==false && e.audio.file) add(e.audio.file);
    for(const ev of e.events) if(ev.sound?.file) add(ev.sound.file);
    for(const s of e.scenes) {
      for(const layer of layersFor(s,project.assets,project.video.fps)){
        const m=layer.media;
        if(!m) continue;
        for(let i=0;i<(m.type==='sequence'?layer.to-layer.from:1);i++) add(fileAt(m,i));
        for(const file of m.dependencies??[]) add(file);
      }
      for(const id of s.assetIds??[]){
        const m=project.assets?.[id];
        if(!m?.source||!m.license) throw Error('Missing asset or attribution '+id);
        add(m.file);
        for(const file of m.dependencies??[]) add(file);
      }
    }
    for(const suffix of ['music.wav','mix.wav','features.json','music-analysis.json','audio-cache.json']) add('generated/'+e.id+'-'+suffix);
  }
  return [...files].sort();
}
export function checkMedia(project,probe){
  const errors=[];
  for(const e of project.episodes) for(const scene of e.scenes) {
    if(!scene.layers) continue;
    for(const layer of layersFor(scene,project.assets,project.video.fps)){
      const m=layer.media;
      if(!m) continue;
      try {
        const count=m.type==='sequence'?layer.to-layer.from:1;
        for(let i=0;i<count;i++){
          const stream=probe(fileAt(m,i));
          if(!stream?.width||!stream.height) throw Error('unreadable media');
          if(m.alpha&&!/rgba|yuva|argb|bgra|abgr|gbrap|ya8/.test(stream.pix_fmt)) throw Error('missing alpha');
          if(m.type==='video'){
            const [a,b]=stream.avg_frame_rate.split('/').map(Number);
            if(!b||Math.abs(a/b-m.fps)>1e-6||Number(stream.nb_read_frames)!==m.frames) throw Error('actual video fps/frame count mismatch');
          }
        }
      } catch(error){errors.push(scene.id+'/'+layer.id+': '+error.message)}
    }
  }
  return errors;
}
