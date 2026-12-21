// A scene owns its local frame range. Event times always stay episode-relative.
export function layersFor(scene, assets, fps) {
  const duration = Math.round((scene.end - scene.start) * fps);
  const primary = scene.kind === 'blender'
    ? {id:'primary', media:scene.media}
    : {id:'primary', renderer:scene.renderer};
  const stack = scene.layers ?? [primary];
  if (!Array.isArray(stack)) throw Error('Expected scene.layers array');
  const ids = new Set();
  return stack.map(layer => {
    const {id, asset, renderer, from=0, to=duration, fit='contain', fadeIn=0, fadeOut=0} = layer;
    const fail = reason => { throw Error(scene.id + '/' + id + ': ' + reason); };
    if (!id || ids.has(id)) fail('missing or duplicate layer ID');
    ids.add(id);
    const media = asset ? assets?.[asset] : layer.media;
    if (asset && (!media || !Object.hasOwn(assets,asset))) fail('unknown asset ' + asset);
    if (!!renderer === !!media) fail('choose one renderer or media');
    if (![from,to,fadeIn,fadeOut].every(Number.isInteger) || from<0 || to>duration ||
        from>=to || Math.min(fadeIn,fadeOut)<0 || fadeIn+fadeOut>to-from) fail('invalid layer range');
    if (!['cover','contain','fill'].includes(fit)) fail('invalid fit');
    if (media) {
      if (!['image','video','sequence'].includes(media.type)) fail('invalid media type');
      if (asset && (!media.source || !media.license)) fail('record source and license');
      if (media.type==='sequence' ? !media.pattern?.includes('{frame}') : !media.file) fail('missing media path');
      if (media.type!=='image') {
        const start = media.sourceStartFrame ?? 0;
        if (media.fps!==fps || !Number.isInteger(start) || start<0 || !Number.isInteger(media.frames) ||
            to-from+(media.type==='video'?start:0)>media.frames) fail('source frames or fps out of range');
      }
    }
    return {...layer,media,fit,from,to,fadeIn,fadeOut};
  });
}
export function fileAt(media, frame) {
  return media.type==='sequence'
    ? media.pattern.replace('{frame}',String((media.sourceStartFrame??0)+frame).padStart(media.padding??6,'0'))
    : media.file;
}
export function layerOpacity(layer, frame) {
  const {from,to,fadeIn,fadeOut} = layer;
  if(frame<from || frame>=to) return 0;
  return Math.min(1,fadeIn?(frame-from)/fadeIn:1,fadeOut?(to-frame)/fadeOut:1);
}
