# Eizora World Studio

A browser-based 3D world creation environment by Eizora Labs.

## Current foundation

- Realtime 3D viewport powered by React Three Fiber and Three.js
- Orbit, pan, and zoom camera controls
- Primitive object creation: cube, sphere, cylinder, and cone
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

World Studio is being developed in milestones. The foundation establishes scene editing and local project workflows. Future milestones will expand terrain, materials, environment design, asset importing, interaction logic, exploration, and publishing.

All current project data stays in the browser unless the user exports it.
