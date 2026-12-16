# Cosmic-web background data

The home-page background flies through real simulated galaxies: GALFORM, LC16 model, run on the
Planck-Millennium simulation (all 1024 subvolumes, i.e. every halo in the box), z = 0.
The browser loads `public/cosmic-web/galaxies-1.bin` (phones) and `galaxies-2.bin` (desktops add it);
`src/logics/galaxy-catalogue.ts` reads them.

References (shown in the ⓘ popup, `src/components/CosmicWebInfo.vue`):

- Lacey et al. 2016, MNRAS 462, 3854 — LC16 GALFORM model ([doi:10.1093/mnras/stw1888](https://doi.org/10.1093/mnras/stw1888))
- Baugh et al. 2019, MNRAS 483, 4922 — Planck-Millennium simulation ([doi:10.1093/mnras/sty3427](https://doi.org/10.1093/mnras/sty3427))

## Rebuilding the files (on COSMA, needs `/cosma5`)

```bash
# 1. Galaxies above 3e9 Msun/h in all 1024 subvolumes, with Lagrangian positions.
#    ~18 s and ~2 GB per subvolume (reads the DHalo trees read-only, ~165 GB in all),
#    so it runs as a batch job with 8 workers: ~40-60 min.
sbatch scripts/cosmic-web/extract.slurm
#    -> /cosma5/data/durham/dc-hick2/website_cosmic_web/lc16_z0_fullbox_m3e9.npz

# 2. Pick the galaxies the site ships, heaviest first; the first --n-first go to phones.
#    See pack_catalogue.py for --n-max (cap), --cube (a sub-cube) and --density-radius.
#    What the site ships: every galaxy above 3e9 Msun/h (2,642,862 in the box) inside a
#    210 Mpc/h cube centred on the box's heaviest galaxy, at (512.6, 427.1, 537.2) Mpc/h:
#    148,529 galaxies, 1.6 MB. A full-box selection needs a cut near 4e10 to fit, which keeps
#    mostly cluster galaxies and loses the filaments (checked 2026-12-15).
python3 scripts/cosmic-web/pack_catalogue.py \
    /cosma5/data/durham/dc-hick2/website_cosmic_web/lc16_z0_fullbox_m3e9.npz public/cosmic-web \
    --mstar-min 3e9 --n-first 60000 --cube 407.6 322.1 432.2 210 --density-radius 4
```

The site repeats the cube, so there are seams where copies meet. `CosmicWebInfo.vue` states the
count, mass cut and cube size: update it whenever these change (masses there are in Msun, i.e.
divided by h = 0.6777).

## What the numbers mean

- **Positions** are the galaxies' z = 0 positions in the 542.16 Mpc/h (800 Mpc) periodic box (relative to the cube corner when `--cube` is used).
- **Dot size** grows as (M\*)^(1/3) (`sizeForLogMass` in `galaxy-catalogue.ts`).
- **Brightness** follows each galaxy's local density: the number of other galaxies within the
  density radius (4 Mpc/h on the site; counted among all galaxies above 3e9 Msun/h in the full periodic box) over the number expected at
  the mean density, clamped to 1/4–64. It feeds the renderer's existing density term, rising from 1
  at the start of the animation to today's value, so groups and filaments brighten as they form.
- **Lagrangian positions**: each galaxy's subhalo is followed down its main-progenitor branch to the
  earliest snapshot where it is resolved (median z ≈ 9 for these masses), and the straight
  Zel'dovich path through that point and today's position is extrapolated back to the start
  (growth factor D = 0). The site's animation moves each galaxy along that line between z = 10 (D = 0.12) and today (D = 1), forwards and back on a loop (`src/logics/cosmic-timeline.ts`).
- **Sampling**: GALFORM splits the trees into 1024 subvolumes, each a random set of whole merger trees
  over the full box. The default run has all 1024, so every halo is present. A run with fewer
  subvolumes (`--run`, e.g. the 64-subvolume `lc16.newmg` fiducial run) is a random subsample of the
  halos, which thins out the filaments.
