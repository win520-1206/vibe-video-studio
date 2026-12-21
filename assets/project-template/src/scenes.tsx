import type {ComponentType} from 'react';
// Layer views receive ctx.layer and ctx.layerFrame. All share the primary model.
export const sceneViews: Record<string, ComponentType<{ctx:any;state:any}>> = {};
