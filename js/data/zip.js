// ZIP code -> state, using the first three digits (USPS 3-digit ZIP prefixes).
// Works fully offline: the ZIP never leaves the device.
// Each row: [first prefix, last prefix, state code]. Exceptions come first.
const RANGES = [
  [55, 55, "MA"], [733, 733, "TX"], [885, 885, "TX"], [569, 569, "DC"], [201, 201, "VA"],
  [6, 7, "PR"], [8, 8, "VI"], [9, 9, "PR"],
  [10, 27, "MA"], [28, 29, "RI"], [30, 38, "NH"], [39, 49, "ME"], [50, 59, "VT"],
  [60, 69, "CT"], [70, 89, "NJ"], [5, 5, "NY"], [100, 149, "NY"], [150, 196, "PA"],
  [197, 199, "DE"], [200, 205, "DC"], [206, 219, "MD"], [220, 246, "VA"], [247, 268, "WV"],
  [270, 289, "NC"], [290, 299, "SC"], [300, 319, "GA"], [398, 399, "GA"], [320, 349, "FL"],
  [350, 369, "AL"], [370, 385, "TN"], [386, 397, "MS"], [400, 427, "KY"], [430, 459, "OH"],
  [460, 479, "IN"], [480, 499, "MI"], [500, 528, "IA"], [530, 549, "WI"], [550, 567, "MN"],
  [570, 577, "SD"], [580, 588, "ND"], [590, 599, "MT"], [600, 629, "IL"], [630, 658, "MO"],
  [660, 679, "KS"], [680, 693, "NE"], [700, 714, "LA"], [716, 729, "AR"], [730, 749, "OK"],
  [750, 799, "TX"], [800, 816, "CO"], [820, 831, "WY"], [832, 838, "ID"], [840, 847, "UT"],
  [850, 865, "AZ"], [870, 884, "NM"], [889, 898, "NV"], [900, 961, "CA"], [967, 968, "HI"],
  [970, 979, "OR"], [980, 994, "WA"], [995, 999, "AK"],
];
// Pacific territories: 969xx is Guam except the Northern Mariana Islands; American Samoa is 96799.
const PACIFIC = { "96799": "AS", "96950": "MP", "96951": "MP", "96952": "MP" };

/** Returns a state code such as "TX", or "" when the ZIP is unknown or military (AA/AE/AP). */
export function stateFromZip(zip) {
  const z = String(zip || "").replace(/\D/g, "").slice(0, 5);
  if (z.length !== 5) return "";
  if (PACIFIC[z]) return PACIFIC[z];
  if (z.startsWith("969")) return "GU";
  const p = Number(z.slice(0, 3));
  const row = RANGES.find(([a, b]) => p >= a && p <= b);
  return row ? row[2] : "";
}
