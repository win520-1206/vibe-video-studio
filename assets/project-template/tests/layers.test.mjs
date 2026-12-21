import test from 'node:test';
import assert from 'node:assert/strict';
import {fileAt,layersFor,layerOpacity} from '../shared/layers.mjs';
import {referencedFiles,checkMedia} from '../scripts/assets.mjs';
import {textLayout} from '../shared/presentation.mjs';
import {assetErrors} from '../scripts/common.mjs';

function fixture(){
  return {video:{fps:24},assets:{
    art:{type:'image',file:'bg.png',source:'artist',license:'owned',dependencies:['missing-texture.png'],alpha:true},
    unused:{file:'rejected.png'}
  },episodes:[{id:'A',audio:{required:false},events:[],scenes:[{
    id:'a',start:2,end:4,renderer:'car',layers:[{id:'sky',asset:'art'},{id:'car',renderer:'car',from:4,fadeIn:4}]
  }]}]};
}
test('one timeline controls layer reveal and half-open clip boundaries',()=>{
  const p=fixture(),s=p.episodes[0].scenes[0];
  const layers=layersFor(s,p.assets,24);
  assert.deepEqual([3,4,6,8,48].map(f=>layerOpacity(layers[1],f)),[0,0,.5,1,0]);
  assert.equal(fileAt({type:'sequence',pattern:'a/{frame}.png',sourceStartFrame:1},7),'a/000008.png');
  assert.equal(layersFor({kind:'authored',renderer:'old',start:0,end:1},{},30)[0].renderer,'old');
});
test('only active dependencies enter delivery and missing texture is reported',()=>{
  const p=fixture(),files=referencedFiles(p);
  assert.ok(files.includes('missing-texture.png'));
  assert.ok(!files.includes('rejected.png'));
  assert.ok(assetErrors(p).some(e=>e.includes('missing-texture')));
  p.assets.art.file='../escape';assert.throws(()=>referencedFiles(p),/Invalid/);
});
test('detect missing alpha, invalid asset, source trim and actual video length',()=>{
  const p=fixture();
  assert.match(checkMedia(p,()=>({width:80,height:40,pix_fmt:'rgb24'}))[0],/alpha/);
  const m=p.assets.art;
  Object.assign(m,{type:'video',frames:48,fps:24,sourceStartFrame:2});
  assert.throws(()=>referencedFiles(p),/range/);
  m.frames=50;
  assert.match(checkMedia(p,()=>({width:1,height:1,avg_frame_rate:'24/1',pix_fmt:'rgba',nb_read_frames:'49'}))[0],/mismatch/);
  delete p.assets.art;assert.throws(()=>referencedFiles(p),/unknown asset/);
});
test('auto placement avoids protected region and uses portrait override',()=>{
 const q={placement:'auto',start:0,end:2,portrait:{width:.74},slots:[{x:.1,y:.1},{x:.1,y:.7}]};
 const ctx={width:600,height:1000,time:1,fps:24};
 const box=textLayout(q,ctx,{protectedRegions:[{x:0,y:0,w:1,h:.4}]});
 assert.equal(box.y,700);assert.equal(box.width,444);
});
test('curved entry reaches the authored control arc and settles',()=>{
 const q={placement:'left',x:0,y:0,start:0,end:3,enterSeconds:1,effect:'path',path:[{x:0,y:0},{x:.4,y:.4},{x:0,y:0}]};
 const ctx={width:1000,height:600,time:.5,fps:30};
 assert.equal(textLayout(q,ctx,{}).x,200);
 assert.equal(textLayout(q,{...ctx,time:2},{}).x,0);
});
