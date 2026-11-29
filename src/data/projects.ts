export interface ProjectItem {
  name: string
  link: string
  desc: string
}

// Only list projects whose code is public. Private research code stays off the site.
export const projects: ProjectItem[] = [
  {
    name: 'SaUCE',
    link: 'https://github.com/OscarHickman/SaUCE',
    desc: 'The code behind my first paper. It counts pairs, triplets and larger groups of galaxies when only some of a simulation\'s merger trees have been run, and corrects for the trees that are missing. Written in Rust, with a Python package, pysauce.',
  },
  {
    name: 'galform_execution',
    link: 'https://github.com/OscarHickman/galform_execution',
    desc: 'Sets up GALFORM runs on N-body merger trees and submits them to the COSMA cluster at Durham.',
  },
  {
    name: 'galform_analysis',
    link: 'https://github.com/OscarHickman/galform_analysis',
    desc: 'Reads GALFORM galaxy catalogues and measures mass and luminosity functions, halo occupation and clustering.',
  },
]
