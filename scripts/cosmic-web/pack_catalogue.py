"""Pack the extracted galaxy catalogue into the binary files the site loads.

    python3 pack_catalogue.py CATALOGUE.npz OUT_DIR --mstar-min M --n-first N
        [--n-max N] [--cube X0 Y0 Z0 SIDE] [--density-radius R]

Keeps galaxies with M* > M (Msun/h), optionally only inside a cube (corner
X0 Y0 Z0, side SIDE, Mpc/h, wrapping through the periodic box), sorts them by
stellar mass, heaviest first, and keeps at most --n-max. Writes
OUT_DIR/galaxies-1.bin (the N heaviest, all a phone loads) and
OUT_DIR/galaxies-2.bin (the rest, which desktops add).

Each file: a 16-byte little-endian header, then 11 bytes per galaxy.

  header  uint32 magic 0x57434d50 ("PMCW"), uint32 count,
          float32 box (Mpc/h), float32 displacement step (Mpc/h)
  galaxy  uint16 x, y, z     z = 0 position, in units of box / 65536
          int8   dx, dy, dz  displacement from the Lagrangian position, in steps
          uint8  m           log10(M* / Msun h^-1) = LOGM_MIN + m / 255 * (LOGM_MAX - LOGM_MIN)
          uint8  r           local density, log2(rho) = LOG2RHO_MIN + r / 255 * (LOG2RHO_MAX - LOG2RHO_MIN)

rho is the number of other galaxies within the density radius, over the number
expected at the mean density, counted among all galaxies in CATALOGUE.npz
(before any cut) in the full periodic simulation box, and clamped to [1/4, 64].
The site brightens galaxies by it, so groups and filaments stand out from
isolated galaxies.

With --cube, "box" in the header is the cube side and positions are relative to
its corner. The site repeats whatever box it is given, so a cube cut from the
simulation repeats too, with seams at its faces where structure does not match.

The Lagrangian position is x - (dx, dy, dz) * step, wrapped into the box.
"""
import argparse
import os

import numpy as np
from scipy.spatial import cKDTree

MAGIC = 0x57434D50
STEP = 0.25  # Mpc/h per displacement unit; int8 covers +-31.75 Mpc/h
LOGM_MIN, LOGM_MAX = 8.0, 12.5
LOG2RHO_MIN, LOG2RHO_MAX = -2.0, 6.0


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("catalogue")
    ap.add_argument("out_dir")
    ap.add_argument("--mstar-min", type=float, required=True)
    ap.add_argument("--n-first", type=int, required=True)
    ap.add_argument("--n-max", type=int)
    ap.add_argument("--cube", type=float, nargs=4, metavar=("X0", "Y0", "Z0", "SIDE"))
    ap.add_argument("--density-radius", type=float, default=8.0, help="Mpc/h")
    args = ap.parse_args()

    cat = np.load(args.catalogue)
    full_box = float(cat["box"])
    x0, psi, ms = cat["x0"] % full_box, cat["psi"], cat["mstar"]
    # Galaxies whose subhalo has no progenitor have no start position: they stay put
    no_path = ~np.isfinite(psi).all(axis=1)
    psi = np.where(no_path[:, None], 0.0, psi)
    print(f"{no_path.sum()} galaxies have no traced start position and stay put")
    mean_count = len(ms) / full_box**3 * 4 / 3 * np.pi * args.density_radius**3
    neighbours = cKDTree(x0, boxsize=full_box).query_ball_point(
        x0, args.density_radius, return_length=True, workers=4) - 1
    rho = np.clip(neighbours / mean_count, 2.0**LOG2RHO_MIN, 2.0**LOG2RHO_MAX)
    print(f"density: {mean_count:.2f} neighbours expected within {args.density_radius} Mpc/h")

    keep = ms > args.mstar_min
    box = full_box
    if args.cube:
        corner, box = np.asarray(args.cube[:3]), args.cube[3]
        x0 = (x0 - corner) % full_box
        keep &= np.all(x0 < box, axis=1)
    order = np.nonzero(keep)[0]
    order = order[np.argsort(-ms[order], kind="stable")][: args.n_max]
    x0, psi, ms, rho = x0[order], psi[order], ms[order], rho[order]
    print(f"kept {len(ms)} galaxies, lightest {ms[-1]:.3g} Msun/h; "
          f"local density percentiles 10/50/90/99: {np.percentile(rho, [10, 50, 90, 99]).round(2)}")

    clipped = np.mean(np.abs(psi).max(1) > 127 * STEP)
    print(f"{clipped:.2%} have a displacement component clipped at {127 * STEP} Mpc/h")
    rec = np.zeros(len(ms), dtype=[("x", "<u2", 3), ("d", "i1", 3), ("m", "u1"), ("r", "u1")])
    rec["x"] = np.minimum(np.round(x0 % box / box * 65536), 65535).astype(np.uint16)
    rec["d"] = np.clip(np.round(psi / STEP), -127, 127).astype(np.int8)
    rec["m"] = np.clip(np.round((np.log10(ms) - LOGM_MIN) / (LOGM_MAX - LOGM_MIN) * 255), 0, 255).astype(np.uint8)
    rec["r"] = np.round((np.log2(rho) - LOG2RHO_MIN) / (LOG2RHO_MAX - LOG2RHO_MIN) * 255).astype(np.uint8)
    assert rec.dtype.itemsize == 11

    os.makedirs(args.out_dir, exist_ok=True)
    for name, part in (("galaxies-1.bin", rec[: args.n_first]), ("galaxies-2.bin", rec[args.n_first:])):
        header = np.array([MAGIC, len(part)], dtype="<u4").tobytes() + np.array([box, STEP], dtype="<f4").tobytes()
        path = os.path.join(args.out_dir, name)
        with open(path, "wb") as f:
            f.write(header + part.tobytes())
        print(f"wrote {path}: {len(part)} galaxies, {os.path.getsize(path) / 1e6:.2f} MB")


if __name__ == "__main__":
    main()
