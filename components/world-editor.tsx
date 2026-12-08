"use client";

import { Suspense, useCallback, useMemo, useRef, useState } from "react";
import { Canvas } from "@react-three/fiber";
import { Environment, Grid, OrbitControls, TransformControls } from "@react-three/drei";
import * as THREE from "three";
import { Box, Circle, Cone, Cylinder, Download, Eye, EyeOff, FolderOpen, Globe2, Layers3, Move, Mountain, RotateCw, Save, Scan, Scaling, Settings2, Sparkles, Trash2 } from "lucide-react";

type Primitive = "box" | "sphere" | "cylinder" | "cone" | "torus" | "terrain";
type WorldObject = { id: string; name: string; type: Primitive; position: [number,number,number]; rotation: [number,number,number]; scale: [number,number,number]; color: string; visible: boolean };
type TransformMode = "translate" | "rotate" | "scale";
const starter: WorldObject[] = [
  {id:"ground",name:"Ground",type:"box",position:[0,-.18,0],rotation:[0,0,0],scale:[12,.3,12],color:"#182638",visible:true},
  {id:"cube-1",name:"Starter Cube",type:"box",position:[0,.65,0],rotation:[0,.35,0],scale:[1.3,1.3,1.3],color:"#4388ff",visible:true},
  {id:"sphere-1",name:"Orb",type:"sphere",position:[2.3,.8,-1.2],rotation:[0,0,0],scale:[.8,.8,.8],color:"#54d6d0",visible:true},
];
const presets: {type:Primitive;label:string;icon:typeof Box}[] = [
  {type:"box",label:"Cube",icon:Box},{type:"sphere",label:"Sphere",icon:Circle},{type:"cylinder",label:"Cylinder",icon:Cylinder},{type:"cone",label:"Cone",icon:Cone},{type:"terrain",label:"Terrain",icon:Mountain},
];
const uid=()=>Math.random().toString(36).slice(2,9);
function TerrainGeometry(){\n  const geometry=useMemo(()=>{\n    const geo=new THREE.PlaneGeometry(12,12,64,64);\n    geo.rotateX(-Math.PI/2);\n    const positions=geo.attributes.position as THREE.BufferAttribute;\n    for(let i=0;i<positions.count;i++){\n      const x=positions.getX(i), z=positions.getZ(i);\n      const edge=Math.min(1,Math.max(0,(6-Math.max(Math.abs(x),Math.abs(z)))/1.5));\n      const hills=(Math.sin(x*.72)*Math.cos(z*.58)*.72+Math.sin((x+z)*.38)*.42+Math.cos(z*1.15-x*.22)*.18);\n      positions.setY(i,hills*edge);\n    }\n    positions.needsUpdate=true; geo.computeVertexNormals(); return geo;\n  },[]);\n  return <primitive object={geometry} attach="geometry"/>;\n}\nfunction MeshShape({item,selected,onSelect,onChange,mode}:{item:WorldObject;selected:boolean;onSelect:()=>void;onChange:(next:WorldObject)=>void;mode:TransformMode}){
  const mesh=useRef<THREE.Mesh>(null);
  const geometry= item.type==="terrain" ? <TerrainGeometry/> : item.type==="sphere" ? <sphereGeometry args={[.7,32,24]}/> : item.type==="cylinder" ? <cylinderGeometry args={[.65,.65,1.2,32]}/> : item.type==="cone" ? <coneGeometry args={[.7,1.3,32]}/> : item.type==="torus" ? <torusGeometry args={[.58,.2,16,48]}/> : <boxGeometry args={[1,1,1]}/>;
  const content=<mesh ref={mesh} position={item.position} rotation={item.rotation} scale={item.scale} visible={item.visible} castShadow receiveShadow onClick={e=>{e.stopPropagation();onSelect();}}>
    {geometry}<meshStandardMaterial color={item.color} roughness={.48} metalness={.12} />
  </mesh>;
  if(!selected || item.name==="Ground") return content;
  return <TransformControls mode={mode} onMouseUp={()=>{if(mesh.current)onChange({...item,position:mesh.current.position.toArray() as [number,number,number],rotation:mesh.current.rotation.toArray().slice(0,3) as [number,number,number],scale:mesh.current.scale.toArray() as [number,number,number]});}}>{content}</TransformControls>;
}
function Scene({objects,selectedId,setSelectedId,updateObject,mode}:{objects:WorldObject[];selectedId:string|null;setSelectedId:(id:string|null)=>void;updateObject:(item:WorldObject)=>void;mode:TransformMode}){
  return <Canvas shadows camera={{position:[8,7,9],fov:42}} onPointerMissed={()=>setSelectedId(null)} gl={{antialias:true}}>
    <color attach="background" args={["#0b1019"]}/><fog attach="fog" args={["#0b1019",18,38]}/>
    <ambientLight intensity={.7}/><directionalLight position={[7,10,5]} intensity={2.1} castShadow shadow-mapSize={[1024,1024]}/>
    <Suspense fallback={null}><Environment preset="city"/></Suspense>
    <Grid args={[40,40]} position={[0,-.34,0]} cellSize={1} cellThickness={.6} cellColor="#27384e" sectionSize={5} sectionThickness={1.1} sectionColor="#42658c" fadeDistance={28} infiniteGrid/>
    {objects.map(item=><MeshShape key={item.id} item={item} selected={item.id===selectedId} onSelect={()=>setSelectedId(item.id)} onChange={updateObject} mode={mode}/>)}
    <OrbitControls makeDefault minDistance={3} maxDistance={32} maxPolarAngle={Math.PI*.49}/>
  </Canvas>;
}
export default function WorldEditor(){
  const [objects,setObjects]=useState<WorldObject[]>(starter);
  const [selectedId,setSelectedId]=useState<string|null>("cube-1");
  const [mode,setMode]=useState<TransformMode>("translate");
  const [worldName,setWorldName]=useState("Untitled World");
  const [saved,setSaved]=useState(false);
  const selected=objects.find(o=>o.id===selectedId)??null;
  const updateObject=useCallback((next:WorldObject)=>setObjects(prev=>prev.map(o=>o.id===next.id?next:o)),[]);
  const addObject=(type:Primitive)=>{const n=objects.filter(o=>o.type===type).length+1;const item:WorldObject={id:uid(),name:type==="terrain"?"Rolling Terrain":`${type[0].toUpperCase()+type.slice(1)} ${n}`,type,position:type==="terrain"?[0,0,0]:[(Math.random()-.5)*3,1,(Math.random()-.5)*3],rotation:[0,0,0],scale:[1,1,1],color:type==="sphere"?"#57d7d0":type==="terrain"?"#648b55":"#4b8cff",visible:true};setObjects(p=>[...p,item]);setSelectedId(item.id);};
  const save=()=>{try{const raw=localStorage.getItem("eizora-world-projects");const all=raw?JSON.parse(raw) as Record<string,unknown>:{};all[worldName]={objects,updatedAt:new Date().toISOString()};localStorage.setItem("eizora-world-projects",JSON.stringify(all));setSaved(true);setTimeout(()=>setSaved(false),1800);}catch{alert("Could not save this project in local storage.");}};
  const load=()=>{const raw=localStorage.getItem("eizora-world-projects");const all=raw?JSON.parse(raw) as Record<string,{objects:WorldObject[]}>:{};const names=Object.keys(all);if(!names.length){alert("No saved worlds yet. Save this world first.");return;}const chosen=prompt("Enter a saved world name:\n"+names.join("\n"),names[0]);if(chosen&&all[chosen]){setWorldName(chosen);setObjects(all[chosen].objects);setSelectedId(all[chosen].objects[0]?.id??null);}};
  const exportWorld=()=>{const blob=new Blob([JSON.stringify({format:"eizora-world",version:1,name:worldName,objects},null,2)],{type:"application/json"});const url=URL.createObjectURL(blob);const a=document.createElement("a");a.href=url;a.download=`${worldName.toLowerCase().replace(/[^a-z0-9]+/g,"-")||"world"}.eizora-world.json`;a.click();URL.revokeObjectURL(url);};
  const patchSelected=(patch:Partial<WorldObject>)=>{if(selected)updateObject({...selected,...patch});};
  const patchVector=(key:"position"|"rotation"|"scale",index:number,value:number)=>{if(!selected)return;const vector=[...selected[key]] as [number,number,number];vector[index]=value;patchSelected({[key]:vector});};
  return <main className="workspace">
    <header className="topbar">
      <div className="brand"><div className="brand-mark">E</div><div><div className="brand-name">EIZORA <span style={{color:"#72aaff"}}>WORLD STUDIO</span></div><div className="brand-sub">3D world creation environment</div></div></div>
      <div className="top-actions"><span className="status">LOCAL PROJECT</span><button className="btn" onClick={load}><FolderOpen size={13}/> Open</button><button className="btn" onClick={save}><Save size={13}/>{saved?"Saved":"Save"}</button><button className="btn primary" onClick={exportWorld}><Download size={13}/> Export</button></div>
    </header>
    <section className="editor-grid">
      <aside className="sidebar left"><div className="panel-head"><span><Layers3 size={12} style={{display:"inline",verticalAlign:"-2px",marginRight:7}}/>World hierarchy</span><span style={{color:"#62738a"}}>{objects.length}</span></div>
        <div className="panel-body"><div className="section-label">Add to world</div><div className="asset-grid">{presets.map(p=><button key={p.type} className="asset-btn" onClick={()=>addObject(p.type)}><span className="asset-icon"><p.icon size={17}/></span>{p.label}</button>)}</div>
          <div className="section-label">Scene objects</div>{objects.map(o=><button key={o.id} className={`scene-row ${o.id===selectedId?"selected":""}`} onClick={()=>setSelectedId(o.id)}><span className="scene-dot" style={{background:o.color}}/><span style={{flex:1,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{o.name}</span>{!o.visible&&<EyeOff size={12}/>}</button>)}
          {!objects.length&&<div className="scene-empty">Your world is empty. Add a primitive to begin building.</div>}
          <div className="footer-note">SCENE · {objects.length} OBJECTS</div>
        </div>
      </aside>
      <section className="viewport"><div className="viewport-head"><span className="viewport-chip"><Globe2 size={11} style={{display:"inline",verticalAlign:"-2px",marginRight:6}}/>3D WORLD VIEWPORT</span><span className="viewport-chip">PERSPECTIVE · REALTIME</span></div>
        <Scene objects={objects} selectedId={selectedId} setSelectedId={setSelectedId} updateObject={updateObject} mode={mode}/>
        <div className="viewport-tools"><button className={`btn icon ${mode==="translate"?"active":""}`} title="Move" onClick={()=>setMode("translate")}><Move size={14}/></button><button className={`btn icon ${mode==="rotate"?"active":""}`} title="Rotate" onClick={()=>setMode("rotate")}><RotateCw size={14}/></button><button className={`btn icon ${mode==="scale"?"active":""}`} title="Scale" onClick={()=>setMode("scale")}><Scaling size={14}/></button></div>
        <div className="viewport-hint">DRAG TO ORBIT · SCROLL TO ZOOM · SELECT AN OBJECT TO TRANSFORM</div>
      </section>
      <aside className="sidebar right"><div className="panel-head"><span><Settings2 size={12} style={{display:"inline",verticalAlign:"-2px",marginRight:7}}/>Inspector</span>{selected&&<span style={{color:"#6c9fe6"}}>ACTIVE</span>}</div><div className="panel-body">
        <div className="inspector-group"><label className="field-label">World name</label><input className="field-input" value={worldName} onChange={e=>setWorldName(e.target.value)} /></div>
        {selected?<><div className="inspector-group"><label className="field-label">Object name</label><input className="field-input" value={selected.name} onChange={e=>patchSelected({name:e.target.value})}/></div>
          <div className="inspector-group"><label className="field-label">Transform · Position</label><div className="field-grid">{selected.position.map((v,i)=><div key={i}><input className="field-input" type="number" step=".1" value={Number(v.toFixed(2))} onChange={e=>patchVector("position",i,Number(e.target.value))}/><div className="field-caption">{["X","Y","Z"][i]}</div></div>)}</div></div>
          <div className="inspector-group"><label className="field-label">Rotation · Degrees</label><div className="field-grid">{selected.rotation.map((v,i)=><div key={i}><input className="field-input" type="number" step="5" value={Math.round(v*180/Math.PI)} onChange={e=>patchVector("rotation",i,Number(e.target.value)*Math.PI/180)}/><div className="field-caption">{["X","Y","Z"][i]}</div></div>)}</div></div>
          <div className="inspector-group"><label className="field-label">Scale</label><div className="field-grid">{selected.scale.map((v,i)=><div key={i}><input className="field-input" type="number" min=".05" step=".1" value={Number(v.toFixed(2))} onChange={e=>patchVector("scale",i,Math.max(.05,Number(e.target.value)))}/><div className="field-caption">{["X","Y","Z"][i]}</div></div>)}</div></div>
          <div className="inspector-group"><label className="field-label">Surface color</label><div className="color-row"><input className="color-input" type="color" value={selected.color} onChange={e=>patchSelected({color:e.target.value})}/><span style={{font:"10px DM Mono,monospace",color:"#91a2b8"}}>{selected.color.toUpperCase()}</span></div></div>
          <div className="inspector-group" style={{display:"flex",gap:7}}><button className="btn" style={{flex:1,justifyContent:"center"}} onClick={()=>patchSelected({visible:!selected.visible})}>{selected.visible?<Eye size={13}/>:<EyeOff size={13}/>} {selected.visible?"Visible":"Hidden"}</button><button className="btn" style={{color:"#ff9292"}} onClick={()=>{setObjects(p=>p.filter(o=>o.id!==selected.id));setSelectedId(null);}}><Trash2 size={13}/> Delete</button></div>
        </>:<div className="empty-inspector"><Sparkles size={18} style={{color:"#568fe7",marginBottom:9}}/><br/>Select an object in the viewport or hierarchy to edit its properties.</div>}
        <div className="footer-note">EIZORA WORLD ENGINE · FOUNDATION 0.1</div>
      </div></aside>
    </section>
  </main>;
}
