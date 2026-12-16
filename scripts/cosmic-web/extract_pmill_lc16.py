"""Extract the galaxy catalogue behind the site's cosmic-web background.

Source: GALFORM, LC16 model (Lacey et al. 2016), run on the Planck-Millennium
N-body simulation (P-Millennium; Baugh et al. 2019), z = 0 output, run by Oscar
Hickman on COSMA. Box: 542.16 Mpc/h on a side, periodic. The default run
(Galform_Out/L800/lc16) covers all 1024 GALFORM subvolumes, i.e. every halo in
the box. Each subvolume is a random set of whole merger trees spread over the
full box, so a run with fewer subvolumes (--run, e.g. the 64-subvolume
lc16.newmg fiducial run) is a random subsample of the halos.

For every galaxy above a stellar-mass cut (optionally only inside a cube) we keep
  * its z = 0 position,
  * its stellar mass (disk + bulge, Msun/h),
  * an estimate of its Lagrangian (starting) position.

The Lagrangian estimate: follow the galaxy's subhalo down its main-progenitor
branch in the DHalo merger trees to the earliest snapshot where it is resolved
(median z ~ 9 above 3e9 Msun/h), then extrapolate the straight Zel'dovich trajectory through that
point and the z = 0 position back to D = 0:
    x(D) = q + D psi  =>  psi = (x0 - xe) / (1 - De),  q = xe - De psi.
Orphan galaxies (type 2) use the subhalo they were last seen in.

The tree files store each branch as a short contiguous block (at most a few
hundred nodes), so only the node index column is read in full (~1.7 s per file)
and then just the blocks of the selected galaxies. The tree files are read-only.

Subvolumes are independent, so --workers processes them in parallel (each
needs ~2 GB). On a compute node with /cosma5 mounted:

    python3 extract_pmill_lc16.py OUT.npz [--run DIR] [--mstar-min M]
        [--cube X0 Y0 Z0 SIDE] [--workers N]
"""
import argparse
import os
import time
from multiprocessing import Pool

import h5py
import numpy as np

RUN = "/cosma5/data/durham/dc-hick2/Galform_Out/L800/lc16/iz271"
TREE = "/cosma5/data/jch/Galform/Merger_Trees/P-Millennium/Updated_Trees/all_snaps/treedir_269/tree_269.{}.hdf5"
BOX = 542.16  # Mpc/h
OMEGA_M = 0.307
_trapz = getattr(np, "trapezoid", None) or np.trapz


def growth(z):
    """Linear growth factor D(z) for flat LCDM, normalised to D(0) = 1."""
    def unnorm(a):
        aa = np.linspace(1e-5, a, 4000)
        e = np.sqrt(OMEGA_M / aa**3 + 1 - OMEGA_M)
        return 2.5 * OMEGA_M * np.sqrt(OMEGA_M / a**3 + 1 - OMEGA_M) * _trapz(1 / (aa * e) ** 3, aa)
    return np.array([unnorm(1 / (1 + zi)) for zi in np.atleast_1d(z)]) / unnorm(1.0)


_ZGRID = np.linspace(0, 30, 601)
_DGRID = growth(_ZGRID)


def wrap(d):
    return (d + BOX / 2) % BOX - BOX / 2


def in_cube(x, cube):
    if cube is None:
        return np.ones(len(x), bool)
    corner, side = np.asarray(cube[:3]), cube[3]
    return np.all(wrap(x - corner) % BOX < side, axis=1)


def one_ivol(run, ivol, mstar_min, cube):
    with h5py.File(f"{run}/ivol{ivol}/galaxies.hdf5", "r") as f:
        o = f["Output001"]
        assert o["redshift"][()] == 0
        ms = o["mstars_disk"][:] + o["mstars_bulge"][:]
        x0 = np.c_[o["xgal"][:], o["ygal"][:], o["zgal"][:]].astype(np.float64)
        sel = (ms > mstar_min) & in_cube(x0, cube)
        x0, ms = x0[sel], ms[sel]
        gnode = o["SubhaloID"][:][sel]
        gtype = o["type"][:][sel].astype(np.int8)
    if not sel.any():
        return None

    with h5py.File(TREE.format(ivol), "r") as f:
        h = f["haloTrees"]
        node = h["nodeIndex"][:]
        first = f["treeIndex/firstNode"][:]
        count = f["treeIndex/numberOfNodes"][:]
        snaps = f["outputTimes/snapshotNumber"][:]
        zsnap = f["outputTimes/redshift"][:]
        order = np.argsort(node)
        k = np.minimum(np.searchsorted(node[order], gnode), len(node) - 1)
        if np.any(node[order][k] != gnode):
            raise RuntimeError(f"ivol {ivol}: galaxies missing from the tree file")
        rows = order[k]
        trees = np.searchsorted(first, rows, side="right") - 1

        xe = np.empty_like(x0)
        ze = np.empty(len(rows))
        for t in np.unique(trees):
            lo, hi = first[t], first[t] + count[t]
            tn = node[lo:hi]
            tp = h["mainProgenitorIndex"][lo:hi]
            ts = h["snapshotNumber"][lo:hi]
            tx = h["position"][lo:hi]
            local = {n: i for i, n in enumerate(tn)}
            for g in np.nonzero(trees == t)[0]:
                i = rows[g] - lo
                while tp[i] in local:
                    i = local[tp[i]]
                xe[g] = tx[i]
                ze[g] = zsnap[np.searchsorted(snaps, ts[i])]

    De = np.interp(ze, _ZGRID, _DGRID)
    # A subhalo with no progenitor at all (earliest node at z = 0, De = 1) has
    # no path to extrapolate: it keeps psi = 0 and simply stays put
    with np.errstate(divide="ignore", invalid="ignore"):
        psi = np.where((De < 1)[:, None], wrap(x0 - xe) / (1 - De)[:, None], 0.0)
    q = (xe - De[:, None] * psi) % BOX
    return dict(x0=x0, q=q, psi=psi, mstar=ms, type=gtype, z_earliest=ze, ivol=np.full(len(ms), ivol, np.int16))


def _one_ivol_star(task):
    return one_ivol(*task)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("out")
    ap.add_argument("--mstar-min", type=float, default=1e8)
    ap.add_argument("--cube", type=float, nargs=4, metavar=("X0", "Y0", "Z0", "SIDE"))
    ap.add_argument("--run", default=RUN)
    ap.add_argument("--workers", type=int, default=1)
    args = ap.parse_args()
    ivols = sorted(int(d[4:]) for d in os.listdir(args.run) if d.startswith("ivol"))
    tasks = [(args.run, ivol, args.mstar_min, args.cube) for ivol in ivols]
    parts, t0 = [], time.time()
    with Pool(args.workers) as pool:
        for k, p in enumerate(pool.imap(_one_ivol_star, tasks), 1):
            if p is not None:
                parts.append(p)
            if k % 32 == 0 or k == len(tasks):
                n = sum(len(p["mstar"]) for p in parts)
                print(f"{k}/{len(ivols)} ivols, {n} galaxies, {time.time() - t0:.0f}s", flush=True)
    cat = {k: np.concatenate([p[k] for p in parts]) for k in parts[0]}
    disp = np.sqrt((cat["psi"] ** 2).sum(1))
    print(f"median z_earliest {np.median(cat['z_earliest']):.2f}, |psi| median {np.median(disp):.2f} "
          f"p99 {np.percentile(disp, 99):.2f} Mpc/h")
    np.savez(args.out, box=BOX, run=args.run, mstar_min=args.mstar_min,
             cube=np.array(args.cube if args.cube else [0, 0, 0, BOX]), ivols=np.array(ivols), **cat)
    print(f"wrote {args.out}: {len(cat['mstar'])} galaxies from {len(ivols)} ivols")


if __name__ == "__main__":
    main()
