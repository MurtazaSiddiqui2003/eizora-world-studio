# Eizora World Studio

A browser-based 3D world creation environment by Eizora Labs.

## Current foundation

- Realtime 3D viewport powered by React Three Fiber and Three.js
- Orbit, pan, and zoom camera controls
- Primitive object creation: cube, sphere, cylinder, cone, and torus
- Procedural rolling terrain generation with a subdivided, shaded landscape mesh
- Scene hierarchy and object selection
- Move, rotate, and scale gizmos
- Inspector for names, transforms, and surface colors
- Local project save/open using browser storage
- Export a portable `.eizora-world.json` scene file

## Run locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Project direction

World Studio is being developed in milestones. The foundation establishes scene editing and local project workflows. The terrain milestone has begun with procedural landscape generation. Future milestones will expand terrain sculpting, water, vegetation, materials, environment design, asset importing, interaction logic, exploration, and publishing.

All current project data stays in the browser unless the user exports it.
