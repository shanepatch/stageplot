# Stageplot

Stage plot, input list and monitor plan for The Get Go, as an offline web app.
See `SPEC.md` for what it does and `CLAUDE.md` for how it's built.

## Run it

Needs Node.js 22 or newer.

```sh
npm install
npm run dev      # opens on http://localhost:5173
npm test         # model tests
npm run build    # production build in dist/
```

Projects are saved as `*.stageplot.json` files. `templates/the-get-go.stageplot.json` is the band's standard rig.
