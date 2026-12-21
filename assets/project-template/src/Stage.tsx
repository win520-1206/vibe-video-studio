import React from 'react';
import {AbsoluteFill, Img, OffthreadVideo, Sequence, staticFile} from 'remotion';
import {sceneViews} from './scenes';
import {layersFor,fileAt,layerOpacity} from '../shared/layers.mjs';

export function Stage({ctx,state,assets}:any) {
  const start = Math.round(ctx.scene.start*ctx.fps);
  const local = ctx.frame-start;
  const stack = layersFor(ctx.scene,assets,ctx.fps);
  return <>{stack.map((layer:any)=>{
    const opacity=layerOpacity(layer,local);
    if(!opacity) return null;
    const {media,renderer,id,from,to,fit}=layer;
    const style={width:'100%',height:'100%',objectFit:fit} as React.CSSProperties;
    const View=sceneViews[renderer];
    if(!media&&!View) throw Error('Missing visual implementation: '+renderer);
    const pose=state.layers?.[id]??{};
    const transform='translate('+ (pose.x??0)*100+'%,'+(pose.y??0)*100+'%) scale('+(pose.scale??1)+') rotate('+(pose.degrees??0)+'deg)';
    return <AbsoluteFill key={id} style={{opacity:opacity*(pose.opacity??1),transform,mixBlendMode:layer.blend??'normal'}}>
      {!media ? <View ctx={{...ctx,layer,layerFrame:local-from}} state={state}/> :
        media.type==='video' ?
        <Sequence from={start+from} durationInFrames={to-from}>
          <OffthreadVideo muted transparent={!!media.alpha} src={staticFile(media.file)} startFrom={media.sourceStartFrame??0} style={style}/>
        </Sequence> : <Img src={staticFile(fileAt(media,local-from))} style={style}/>}
    </AbsoluteFill>;
  })}</>;
}
