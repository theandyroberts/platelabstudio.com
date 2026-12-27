// Study14 Reflections, 24 fps. Keys are [media seconds, x, y] on a 320 × 180
// reference frame. The first and last keys also delimit the label's fades.
type Key = [seconds: number, x: number, y: number];
export type ReelCue = {
  feature: string;
  caption: string;
  dock: [x: number, y: number];
  keys: Key[];
  extra?: boolean;
};

export const labReelCues: ReelCue[] = [
  {
    feature: "Vehicle model", caption: "Choose your picture car", dock: [259, 62],
    keys: [[0.25,174,91],[2,179,89],[4,187,86],[6,194,82],[7.6,192,80]],
  },
  {
    feature: "Lab 360", caption: "Preview the LED wall", dock: [58, 91],
    keys: [[1.65,99,56],[3,90,49],[4,79,39],[4.96,68,36]],
  },
  {
    feature: "Reflections", caption: "See streetlights on the paint", dock: [59, 50],
    keys: [[5.3,100,106],[6,95,105],[8,92,111],[10,104,117],[11.8,107,123]],
  },
  {
    feature: "Camera angle", caption: "Orbit the vehicle", dock: [254, 45],
    keys: [[8.15,221,91],[10,259,85],[11,276,85],[12,285,80],[13,281,84],[14,267,80],[14.55,248,79]],
  },
  {
    feature: "Side view", caption: "Check the side mirror", dock: [63, 43],
    keys: [[12.25,186,108],[13,154,114],[14,108,115],[15,62,114],[16,30,117],[17,20,116],[18,49,111],[18.8,78,106]],
  },
  {
    feature: "Body color", caption: "Change the paint color", dock: [260, 55],
    keys: [[15.05,241,105],[16,224,108],[17,194,113],[18,171,122],[19,155,133],[19.7,133,134]],
  },
  {
    feature: "Camera tour", caption: "Move into the cabin", dock: [61, 49],
    keys: [[19.15,110,88],[20,116,79],[21,117,75],[22,114,69],[22.55,112,69]],
  },
  {
    feature: "Panoramic view", caption: "Explore the full 360° plate", dock: [260, 48],
    keys: [[20.35,156,62],[22,159,58],[23,166,78],[24,170,76],[25,176,73],[26.15,183,72]],
  },
  {
    feature: "GPS + IMU", caption: "Check the route, pitch and roll", dock: [61, 51],
    // Follow the instrument cluster as the camera passes the seat backs.
    keys: [[23.05,130,104],[24,127,105],[25,117,106],[26,105,114],[27,101,126],[28,94,132],[29,90,133],[30,87,134],[31,81,137],[32,61,130]],
  },
  {
    feature: "Driver POV", caption: "Frame the road ahead", dock: [256, 40],
    keys: [[26.6,165,72],[29,171,70],[31,184,69],[32,221,70],[32.45,242,66]],
  },
  {
    feature: "Interior view", caption: "Look across the cabin", dock: [57, 46],
    keys: [[32.35,89,132],[33,114,131],[33.5,144,115],[34,158,119],[35,118,111],[36,93,104],[37.3,79,101],[38,75,102]],
  },
  {
    feature: "Save a still", caption: "Download a branded screenshot", dock: [254, 54],
    keys: [[32.95,177,117],[33.5,221,133],[34,200,132],[34.5,176,126],[35,158,121],[35.8,142,117]],
  },
  {
    feature: "Brand flags", caption: "Review detected brands and logos", dock: [252, 34],
    // Storefront lettering sweeps right to left behind the Mustang.
    keys: [[36.15,306,44],[36.5,278,50],[36.75,248,53],[37,213,57],[37.25,181,59],[37.5,154,62],[37.75,126,65],[38,103,67],[38.25,88,70],[38.5,74,73],[38.9,57,77]],
  },
  {
    feature: "Camera presets", caption: "Try a front ¾ view", dock: [58, 43],
    keys: [[38.56,92,112],[39,87,109],[40,81,107],[41,76,108],[42,74,110],[43,99,110],[44,100,110],[44.8,106,109]],
  },
  {
    feature: "Full frame", caption: "Reveal the uncropped panorama", dock: [252, 96],
    keys: [[39.38,194,50],[40.5,174,55],[41.6,152,56],[42,172,59],[42.5,206,43],[43,233,45],[43.8,254,51]],
  },
  {
    feature: "Paint finish", caption: "Check highlights on the hood", dock: [257, 118], extra: true,
    keys: [[43.05,183,134],[44,165,141],[45,155,142],[46,156,140],[47,152,138],[48.35,142,141]],
  },
  {
    feature: "Point of view", caption: "Choose your camera angle", dock: [257, 39],
    keys: [[44.2,153,83],[45,160,82],[46,168,81],[47,183,79],[48,190,72],[49,204,66],[50,211,63],[51,229,49]],
  },
  {
    feature: "Full Lab · Trim", caption: "Set in and out points", dock: [60, 50],
    keys: [[45.35,126,128],[46,101,125],[47,87,125],[48,97,119],[49,107,112],[50,113,111],[51,103,120],[52,97,130],[53.3,112,114]],
  },
  {
    feature: "Save clip", caption: "Save the range to a scene", dock: [254, 58],
    keys: [[51.55,236,137],[52,239,125],[53,258,119],[54,276,114],[55,253,114],[56,242,115],[57,230,113],[57.8,198,112]],
  },
  {
    feature: "Frame stepping", caption: "Step forward or back one frame", dock: [60, 46],
    keys: [[53.9,143,139],[55,130,137],[56,121,135],[57,107,124],[58,107,116],[59,109,107],[59.65,115,103]],
  },
  {
    feature: "Lighting", caption: "Watch the body catch the sun", dock: [257, 51],
    keys: [[58.25,235,71],[59,245,86],[59.5,202,95],[60,171,106],[60.5,157,106],[61,143,102],[61.5,139,105],[62,147,111],[63,167,110],[64,188,107],[65,197,104]],
  },
  {
    feature: "Rear view", caption: "Inspect the rear sightline", dock: [60, 43],
    keys: [[60.25,164,92],[61,165,91],[62,161,89],[63,152,89],[64,145,91],[65,141,91],[65.8,150,93]],
  },
  {
    feature: "Camera orbit", caption: "Move from rear to profile", dock: [259, 42],
    keys: [[65.45,206,107],[66,206,103],[67,184,98],[68,151,94],[69,150,95],[70,150,96],[70.65,150,96]],
  },
  {
    feature: "Stage presets", caption: "Match the wall to your stage", dock: [59, 103],
    keys: [[68.95,77,48],[70,76,56],[71,75,64],[72,70,65],[73.8,60,69]],
  },
  {
    feature: "Wall size", caption: "Set the diameter and height", dock: [258, 107],
    keys: [[71.15,231,68],[72,227,70],[73.25,229,75]],
  },
];

export function cuePosition({ keys, dock }: ReelCue, time: number, minY = 0) {
  const [start, x0, y0] = keys[0];
  const end = keys[keys.length - 1][0];
  if (!(time > start && time < end)) return null;

  const i = keys.findIndex(([t]) => t >= time);
  const [a, ax, ay] = keys[i - 1];
  const [b, bx, by] = keys[i];
  const mix = (time - a) / (b - a);
  const x = ax + mix * (bx - ax);
  const y = ay + mix * (by - ay);
  // The pin follows the footage exactly. Let the caption drift a little with
  // it, keeping the copy readable even when a sign passes at speed.
  const follow = (delta: number) => 9 * Math.tanh(delta / 80);
  const labelX = Math.min(256, Math.max(64, dock[0] + follow(x - x0)));
  const labelY = Math.max(minY, dock[1] + follow(y - y0));
  const fade = Math.min(1, (time - start) / 0.42, (end - time) / 0.32);
  return { x, y, labelX, labelY, opacity: fade * fade * (3 - 2 * fade) };
}
