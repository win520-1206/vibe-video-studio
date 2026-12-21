# 自主导演与视觉合成

## 从文案到镜头

新工程使用 style.styleId = auto。这里的导演是创作时使用 Skill 的 AI。它读取确认稿、受众、已有要求、音乐结构与素材再编写镜头。运行时只重放已确定的配置和代码，不调用生成服务。旧工程沿用其布局，cinematic-spatial 仍可指定。

1. 为关键句写清观众原先怎么看、什么变化会让他改观。先画无字分镜，再决定哪几个词需要强调。分清事实、模型与比喻。
2. 至少比较直接演示与另一种表达的收益。人物犹豫可用手势和距离，交通传播可在同一排车辆上从跟车视角升至俯视。物理现象可由生活尺度切入剖面，再回到原物。避免把这些例子变成固定片头或风格菜单。
3. 在 creative-plan.json 的 shots 逐镜填写 composition（视线、留白和景别）、motionDesign（预备、动作、落定及接续）、assetStrategy（素材、生成或计算方法）、polishReason（哪里值得精做及理由）。保留已有引用，时间以项目事件为准。运行 npm run check:creative。
4. 选择画面变化最大的部分先做短测。音乐起音前可减速或收束空间，落点让关键关系第一次清晰，之后留出观察时间。用 ctx.accent(eventId) 驱动局部动作。审听后再确定，换曲需重新分析。
5. 在同一作品中可以切换媒介。用相同对象、色彩含义、视线方向或动作结果引导变化。跨项目复核主体与运动是否重复。文案移除后若只剩背景漂动，重新设计动作。

## 运行接口

在 shared/scene-registry.mjs 注册主模型，在 src/scenes.tsx 注册同名视图及其他图层视图。使用共享帧、种子和事件，模型提供主体状态、保护区域和锚点。Stage 按数组顺序由后往前绘制，下例为项目字段与单镜字段片段，需分别合入配置。

```json
{"assets":{"paper":{"type":"image","file":"art/paper.png","source":"自制纸纹","license":"原创"}}}
```

```json
{"renderer":"fold","layers":[{"id":"ground","asset":"paper","fit":"cover"},{"id":"action","renderer":"fold","fadeIn":4}]}
```

先放好 public/art/paper.png 并实现 fold。省略 layers 时自动使用原视图或 Blender 片段。显式数组需列出所有可见层。每层使用独立 id，选择 renderer 或 asset。from 与 to 使用镜内帧，包含开始，不包含结束，默认整镜。fadeIn、fadeOut 为帧数。视图读取 ctx.layerFrame 与共享 state，state.layers.action 可提供 x、y（画幅比例）、scale、degrees、opacity。叠图后重新核对屏幕空间的保护区。

视频 type 为 video，指定 file、fps、frames、sourceStartFrame，默认静音。序列 type 为 sequence，指定 pattern 如 fx/{frame}.png、padding、首帧、fps 与可用帧数。透明素材声明 alpha。素材帧率与项目一致。自绘视图读取的外部模型用 scene.assetIds 登记，关联贴图写入 dependencies。核对来源、许可、可公开范围与相对路径，避免把私人素材带入分发包。

## 质量投入

优先用最简单且能表现机制的方式做运动草稿。图表用 SVG 或 Canvas，复杂实体与真实遮挡可选择 Three.js 或 Blender，生成图和实拍用作有授权的环境或图层。外部工具缺失时记录受影响镜头及替代方案。预计算重型模拟，按帧寻址，不依赖播放历史。检查成本时分别记录首次加载和稳定每帧用时。

文字 placement 为 auto 时按稳定阅读起点的 protectedRegions 比较 slots 候选框并固定位置。按横竖屏调整候选位置、字宽和 zoneHeight。动态遮挡仍需逐帧检查。样式与动效见[动态文案](dynamic-text-and-motion.md)。

交付前执行 typecheck、check:creative、check:music、stills、render、check 与 package。检查转场前后、静音观看、遮字观看和正常速度审听，分别记录技术证据和人工结论。参见[验收](verification.md)。
