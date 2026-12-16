export interface TalkPresentation {
  date: string
  endDate?: string
  time?: string
  institution?: string
  location?: string
  conference: string
  conferenceUrl?: string
  room?: string
  abstract?: string
  pdf?: string
  recording?: string
  description?: string
}

export interface Talk {
  title: string
  series?: string
  description?: string
  presentations: TalkPresentation[]
}

export interface TalkCategory {
  name: string
  talks: Talk[]
}

export const talkCategories: TalkCategory[] = [
  {
    name: 'External',
    talks: [],
  },
  {
    name: 'Internal',
    talks: [
      {
        title: 'What Does Small-Scale Galaxy Clustering Actually Tell Us About Galaxy Formation and Cosmology?',
        presentations: [
          {
            date: '2027-01-15',
            time: '13:00',
            conference: 'FLAT Talk',
            location: 'Durham University',
            room: 'OCW017',
          },
        ],
      },
      {
        title: 'Galaxy Clustering With Fewer Galaxies',
        presentations: [
          {
            date: '2026-05-08',
            time: '13:00',
            conference: 'FLAT Talk',
            location: 'Durham University',
            room: 'OCW017',
            abstract: `Galaxy clustering depends on the processes that decide which dark-matter haloes host which galaxies, yet it is rarely used to test physical models of galaxy formation. The reason is cost: measuring clustering in the large catalogues that semi-analytic and empirical models produce is too slow to repeat for the many models a calibration has to try.

We show that clustering can be recovered accurately from a sparsely sampled catalogue, as long as a correction accounts for the lower sampling rate, and demonstrate this with GALFORM run on the P-Millennium simulation. The saving is large enough to use clustering when calibrating a semi-analytic model.

Finally, we show how the sampling rate needed depends on scale and on the galaxy population, and where the method can be trusted.`,
            pdf: '/talks/FLAT.pdf',
            recording: '/talks/Oscar_FLAT.mp4',
          },
        ],
      },
    ],
  },
  {
    name: 'Conferences and Fieldwork',
    talks: [
      {
        title: 'DESI Summer 2026 Collaboration Meeting',
        presentations: [
          {
            date: '2026-07-12',
            endDate: '2026-07-16',
            conference: 'DESI Durham 2026',
            conferenceUrl: 'https://pay.durham.ac.uk/event-durham/desi-summer-2026-collaboration-meeting',
            institution: 'Durham University',
            location: 'The Ogden Centre for Fundamental Physics West, South Rd, Durham DH1 3LE, UK',
          },
        ],
      },
      {
        title: 'Simulation Based Inference for Galaxy Evolution 2026',
        presentations: [
          {
            date: '2026-06-23',
            endDate: '2026-06-26',
            conference: 'SBI GALEV 2026',
            conferenceUrl: 'https://sbi-galev.github.io/2026/#dates',
            institution: 'University of Cambridge',
            location: 'Kavli Institute for Cosmology, Madingley Rd, Cambridge CB3 0HA, UK',
          },
        ],
      },
      {
        title: 'DESI Support Observing',
        presentations: [
          {
            date: '2026-02-23',
            endDate: '2026-02-27',
            conference: 'Kitt Peak National Observatory',
            institution: 'Kitt Peak National Observatory',
            location: 'Kitt Peak National Observatory, Tohono O\'odham Nation, AZ 85634, USA',
          },
        ],
      },
      {
        title: 'DEX-XXII: 22nd Durham-Edinburgh eXtragalactic Workshop',
        presentations: [
          {
            date: '2026-01-08',
            endDate: '2026-01-09',
            conference: 'DEX 2026',
            conferenceUrl: 'https://indico.ph.ed.ac.uk/event/389/',
            institution: 'University of Edinburgh',
            location: 'James Clerk Maxwell Building (JCMB), Peter Guthrie Tait Rd, Edinburgh EH9 3FD, UK',
          },
        ],
      },
    ],
  },
]
