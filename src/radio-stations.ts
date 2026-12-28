export interface Track {
  title: string;
  file: string;
  seconds: number;
}

function track(title: string, file: string, seconds: number): Track {
  return { title, file: "/sounds/radio/" + file + ".mp3", seconds };
}

export const stations = [
  {
    name: "88.3 Shift",
    genre: "Trap",
    tracks: [
      track("Cut Through", "trench", 100),
      track("Overpass", "overpass", 81),
      track("Satellite", "satellite", 108),
      track("Switchyard", "switchyard", 49.4),
      track("Cinder", "cinder", 96),
      track("Blue Hour", "bluehour", 72),
    ],
  },
  {
    name: "96.5 Drift",
    genre: "Chill house",
    tracks: [
      track("Night Bus", "nightbus", 105),
      track("Low Beam", "lowbeam", 58),
      track("Citrus", "citrus", 59.5),
      track("Prism", "prism", 80),
      track("King Tide", "estuary", 108),
    ],
  },
  {
    name: "103.1 Trail",
    genre: "Country",
    tracks: [
      track("Haywire", "thresher", 97),
      track("Gravel Road", "gravel", 85),
      track("Porch Light", "lantern", 103),
      track("Through the Pines", "pines", 81),
      track("Orchard Run", "orchard", 101),
    ],
  },
  {
    name: "107.7 Grand",
    genre: "Classical",
    tracks: [
      track("Arcade in D", "atrium", 102),
      track("Glasshouse", "glasshouse", 90),
      track("Riverbend", "riverbend", 110),
      track("Meadow Rondo", "meadow", 84),
      track("First Snow", "snowfall", 112),
    ],
  },
];

export const storePlaylist = [
  track("After Hours", "afterhours", 79),
  track("Market Day", "market", 81),
];
