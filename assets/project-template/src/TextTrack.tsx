import React from 'react';
import {cuesFor,cueWindow,textLayout} from '../shared/presentation.mjs';
import {sceneState} from '../shared/scene-state.mjs';

function Phrase({cue,ctx,state}:any){
  const q=ctx.height>ctx.width?{...cue,...cue.portrait}:cue;
  const window=cueWindow(q,ctx.fps);
  const freeze=q.placement==='auto'||(q.placement==='anchor'&&q.role!=='label');
  const reference=freeze?sceneState(ctx,window.readStart):state;
  const box=textLayout(q,ctx,state,reference);
  if(box.opacity<.001) return null;
  const active=!q.eventId||ctx.time>=ctx.event(q.eventId).atSeconds;
  const terms:string[]=(q.emphasis??[]).filter((v:unknown)=>typeof v==='string'&&v.length);
  const parts:React.ReactNode[]=[];
  for(let i=0;i<q.text.length;){
    const term=terms.find(word=>q.text.startsWith(word,i));
    if(!term){parts.push(q.text[i++]);continue}
    parts.push(<span key={i} style={{fontWeight:q.bold??600,color:active?(q.accent??ctx.style.warm):'inherit'}}>{term}</span>);
    i+=term.length;
  }
  const style:React.CSSProperties={
    position:'absolute',left:box.x,top:box.y,width:box.width,fontSize:box.fontSize,
    textAlign:box.align as React.CSSProperties['textAlign'],lineHeight:q.leading??1.35,
    opacity:box.opacity,transform:'scale('+box.scale+')',transformOrigin:'left top',
    clipPath:box.clip?'inset(0 '+box.clip+'% 0 0)':undefined,pointerEvents:'none',
    color:q.color,fontFamily:q.family,fontWeight:q.weight,letterSpacing:(q.tracking??0)+'em',
    textShadow:q.shadow,writingMode:q.vertical?'vertical-rl':undefined
  };
  return <div style={style}><span data-label={q.id} data-role={q.role??'main'}
    data-phase={box.phase} data-anchor={q.anchor?.id??''} data-overlap={q.overlapGroup??''}
    style={{display:'inline-block',maxWidth:'100%',whiteSpace:'pre-wrap'}}>{parts}</span></div>;
}

export function TextTrack({ctx,state}:any){
  return <>{cuesFor(ctx.scene,ctx.fps)
    .filter((cue:any)=>ctx.time>=cue.start&&ctx.time<cue.end)
    .map((cue:any)=><Phrase key={cue.id} cue={cue} ctx={ctx} state={state}/>)}</>;
}
