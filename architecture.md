# Architecture — cinematic living diary rebuild

## Approved aesthetic
Photo-first fine-art family album: warm parchment sheets, soft linen cover, natural side light, subtle physical depth and restrained serif labels. The book is the stage; family photos dominate both pages. No invented diary essays, route maps, tape, stickers, stock scenery, sepia filters, black slideshow panels, or blank turn leaves.

## Implementation
Managed static React/Vite/TypeScript project. Three.js WebGL book scene with subdivided paper geometry, two-sided textured leaf material, hard-cover meshes and modest perspective camera; canvas-composed page textures use original photo pixels in proportional mounts. One timeline owner handles opening, within-chapter beat crossfades, chapter-only curl turn and closing. Physical page mesh identity remains unchanged during photo beats. Pause freezes all timeline progress. Renderer pixel ratio capped; textures 1024x1365, dynamic refresh at 20-30 fps. DOM controls outside film, hidden in immersive mode. Music module uses one replaceable audio element.

## Module contracts
- client/src/diary/chapters.ts: DiaryPhoto {src,w,h,stamp}; DiaryBeat {left:DiaryPhoto[],right:DiaryPhoto[]}; DiaryChapter {id,title,date,beats:DiaryBeat[]}; export chapters:DiaryChapter[]. All src /photos/<filename>; source timestamp order.
- client/src/diary/pagePainter.ts: export createPageCanvas():HTMLCanvasElement and paintPage(canvas,chapter,side:'left'|'right',beatIndex,beatProgress,images:Map<string,HTMLImageElement>):void. Pure original-photo compositing; constant page layouts per chapter; page label tiny and sparse. Repaint same physical spread, never turn on photo change.
- client/src/diary/bookGeometry.ts: export createLeafGeometry(width,height):THREE.BufferGeometry; updateLeafGeometry(geometry,width,height,progress,direction?):void. Page starts x=0 and extends right to width, y centered. Curve sweeps right to left anchored at spine, 3D z rises during turn, ends x negative. Dense horizontal subdivisions, recompute normals. Exports pure position helper for tests.
- client/src/diary/audio.ts: replaceable audio controller; one source music.mp3; play/pause/mute/volume fades/cleanup.
- client/src/diary/BookScene.tsx: default React forwardRef with props {playing:boolean,muted:boolean,onState:(state)=>void}; handle {start():void,replay():void,next():void,previous():void}. State callback {phase:string,chapter:number,beat:number,progress:number,ready:boolean,error?:string}. Handles its own Three scene and timeline, no dependency on Home UI.
- client/src/pages/Home.tsx + client/src/diary/diary.css: integration UI imports BookScene and chapters. Minimal editorial controls and start prompt, no generic dashboard.

## Team boundaries
Story owns chapters + storyboard. Art owns painter + visual design system. Media owns curated metadata/inventory (no mutation to art/story files). Motion owns geometry + tests. Audio owns audio module. Director owns consolidated creative approval documents after specialists finish. Engineer integrates book runtime after director; Production Manager integrates Home UI after engine; independent QA reads requirements and actually tests running localhost:3000 and produces evidence. Parent controls managed runtime, installation, checkpoint, fixes only confirmed defects.
