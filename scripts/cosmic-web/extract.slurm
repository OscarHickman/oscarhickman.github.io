#!/bin/bash
# Trace every LC16 P-Millennium z=0 galaxy above 3e9 Msun/h back to its
# Lagrangian position (all 1024 subvolumes), for the website background.
# Reads /cosma5 only (GALFORM run + DHalo trees, read-only) and writes one npz
# to /cosma5, so it can run on any node that mounts /cosma5.
#SBATCH --job-name=webgal
#SBATCH --account=durham
#SBATCH --partition=cosma5,cosma8-shm,cosma8-shm2,cosma8-shm3,cosma8-ska,cosma8-ska2,cosma7-shm
#SBATCH --exclude=mad01
#SBATCH --nodes=1
#SBATCH --ntasks=1
#SBATCH --cpus-per-task=8
#SBATCH --mem=32G
#SBATCH --time=02:30:00
#SBATCH --output=/cosma5/data/durham/dc-hick2/website_cosmic_web/logs/webgal.%j.out
#SBATCH --error=/cosma5/data/durham/dc-hick2/website_cosmic_web/logs/webgal.%j.err
##SBATCH --dependency=afterok:<jobid>
##SBATCH --kill-on-invalid-dep=yes

set -euo pipefail
# One thread per worker process; the workers fill the allocation
export OMP_NUM_THREADS=1 OPENBLAS_NUM_THREADS=1 MKL_NUM_THREADS=1 RAYON_NUM_THREADS=1 NUMBA_NUM_THREADS=1

OUT=/cosma5/data/durham/dc-hick2/website_cosmic_web
echo "host $(hostname), start $(date)"
/usr/bin/python3 /cosma/apps/durham/dc-hick2/oscarhickman.github.io/scripts/cosmic-web/extract_pmill_lc16.py \
    "$OUT/lc16_z0_fullbox_m3e9.npz" --mstar-min 3e9 --workers "${SLURM_CPUS_PER_TASK}" 2>&1 | tail -n 200
echo "end $(date)"
