// State answers for civics questions 23 (senators), 61 (governor) and 62 (capital).
// Checked December 7, 2026 against Wikipedia's current officeholder lists and 2026 election
// results, with spot checks in news reports. See docs/UPDATING.md before every election.
//
// senators:   in office now, the steadiest one first (used as the quiz answer).
// senators27: in office from SENATE_CHANGE (the 2026 winners), steadiest first.
// governor27: the 2026 winner and the date they take office (dates are from each state's
//             constitution; check the state's site if your interview is close to it).
// city:       a big city that is NOT the capital, used as a tricky wrong answer.
// note27:     extra warning shown in the app.

export const DATA_CHECKED = "2026-12-07";
export const SENATE_CHANGE = "2027-01-03";

const S = (name, es, capital, city, senators, governor, extra = {}) =>
  ({ name, es, capital, city, senators, governor, kind: "state", ...extra });

export const STATES = {
  AL: S("Alabama", "Alabama", "Montgomery", "Birmingham", ["Katie Britt", "Tommy Tuberville"], "Kay Ivey",
    { senators27: ["Katie Britt", "Barry Moore"], governor27: ["Tommy Tuberville", "2027-01-18"] }),
  AK: S("Alaska", "Alaska", "Juneau", "Anchorage", ["Lisa Murkowski", "Dan Sullivan"], "Jonathan Kreiss-Tomkins",
    { senators27: ["Lisa Murkowski", "Mary Peltola"] }),
  AZ: S("Arizona", "Arizona", "Phoenix", "Tucson", ["Mark Kelly", "Ruben Gallego"], "Katie Hobbs"),
  AR: S("Arkansas", "Arkansas", "Little Rock", "Fort Smith", ["John Boozman", "Tom Cotton"], "Sarah Huckabee Sanders"),
  CA: S("California", "California", "Sacramento", "Los Angeles", ["Alex Padilla", "Adam Schiff"], "Gavin Newsom",
    { governor27: ["Xavier Becerra", "2027-01-04"] }),
  CO: S("Colorado", "Colorado", "Denver", "Colorado Springs", ["Michael Bennet", "John Hickenlooper"], "Jared Polis",
    { governor27: ["Phil Weiser", "2027-01-12"] }),
  CT: S("Connecticut", "Connecticut", "Hartford", "Bridgeport", ["Richard Blumenthal", "Chris Murphy"], "Ned Lamont"),
  DE: S("Delaware", "Delaware", "Dover", "Wilmington", ["Lisa Blunt Rochester", "Chris Coons"], "Matt Meyer"),
  FL: S("Florida", "Florida", "Tallahassee", "Miami", ["Rick Scott", "Ashley Moody"], "Ron DeSantis",
    { governor27: ["Byron Donalds", "2027-01-05"] }),
  GA: S("Georgia", "Georgia", "Atlanta", "Savannah", ["Raphael Warnock", "Jon Ossoff"], "Brian Kemp",
    { governor27: ["Keisha Lance Bottoms", "2027-01-11"] }),
  HI: S("Hawaii", "Hawái", "Honolulu", "Hilo", ["Brian Schatz", "Mazie Hirono"], "Josh Green"),
  ID: S("Idaho", "Idaho", "Boise", "Idaho Falls", ["Mike Crapo", "Jim Risch"], "Brad Little"),
  IL: S("Illinois", "Illinois", "Springfield", "Chicago", ["Tammy Duckworth", "Dick Durbin"], "JB Pritzker",
    { senators27: ["Tammy Duckworth", "Juliana Stratton"] }),
  IN: S("Indiana", "Indiana", "Indianapolis", "Fort Wayne", ["Todd Young", "Jim Banks"], "Mike Braun"),
  IA: S("Iowa", "Iowa", "Des Moines", "Cedar Rapids", ["Chuck Grassley", "Joni Ernst"], "Kim Reynolds",
    { senators27: ["Chuck Grassley", "Josh Turek"], governor27: ["Rob Sand", "2027-01-15"] }),
  KS: S("Kansas", "Kansas", "Topeka", "Wichita", ["Jerry Moran", "Roger Marshall"], "Laura Kelly",
    { senators27: ["Jerry Moran", "Adam Hamilton"], governor27: ["Cindy Holscher", "2027-01-11"] }),
  KY: S("Kentucky", "Kentucky", "Frankfort", "Louisville", ["Rand Paul", "Mitch McConnell"], "Andy Beshear",
    { senators27: ["Rand Paul", "Andy Barr"] }),
  LA: S("Louisiana", "Luisiana", "Baton Rouge", "New Orleans", ["John Kennedy", "Bill Cassidy"], "Jeff Landry",
    { senators27: ["John Kennedy", "Julia Letlow"] }),
  ME: S("Maine", "Maine", "Augusta", "Portland", ["Angus King", "Susan Collins"], "Janet Mills",
    { senators27: ["Angus King", "Troy Jackson"], governor27: ["Hannah Pingree", "2027-01-06"] }),
  MD: S("Maryland", "Maryland", "Annapolis", "Baltimore", ["Chris Van Hollen", "Angela Alsobrooks"], "Wes Moore"),
  MA: S("Massachusetts", "Massachusetts", "Boston", "Worcester", ["Elizabeth Warren", "Ed Markey"], "Maura Healey"),
  MI: S("Michigan", "Míchigan", "Lansing", "Detroit", ["Elissa Slotkin", "Gary Peters"], "Gretchen Whitmer",
    { senators27: ["Elissa Slotkin", "Abdul El-Sayed"], governor27: ["Jocelyn Benson", "2027-01-01"] }),
  MN: S("Minnesota", "Minnesota", "Saint Paul", "Minneapolis", ["Amy Klobuchar", "Tina Smith"], "Tim Walz",
    { senators27: ["Peggy Flanagan", "Amy Klobuchar"], governor27: ["Amy Klobuchar", "2027-01-04"],
      note27: ["Amy Klobuchar becomes governor in January 2027 and leaves the Senate. The new governor appoints someone to her seat. Peggy Flanagan is the safest answer.",
               "Amy Klobuchar será gobernadora en enero de 2027 y deja el Senado. El nuevo gobernador nombra a alguien en su lugar. Peggy Flanagan es la respuesta más segura."] }),
  MS: S("Mississippi", "Misisipi", "Jackson", "Gulfport", ["Roger Wicker", "Cindy Hyde-Smith"], "Tate Reeves",
    { senators27: ["Roger Wicker", "Scott Colom"] }),
  MO: S("Missouri", "Misuri", "Jefferson City", "Kansas City", ["Josh Hawley", "Eric Schmitt"], "Mike Kehoe"),
  MT: S("Montana", "Montana", "Helena", "Billings", ["Tim Sheehy", "Steve Daines"], "Greg Gianforte",
    { senators27: ["Tim Sheehy", "Kurt Alme"] }),
  NE: S("Nebraska", "Nebraska", "Lincoln", "Omaha", ["Deb Fischer", "Pete Ricketts"], "Jim Pillen"),
  NV: S("Nevada", "Nevada", "Carson City", "Las Vegas", ["Catherine Cortez Masto", "Jacky Rosen"], "Joe Lombardo",
    { governor27: ["Aaron Ford", "2027-01-04"] }),
  NH: S("New Hampshire", "Nuevo Hampshire", "Concord", "Manchester", ["Maggie Hassan", "Jeanne Shaheen"], "Kelly Ayotte",
    { senators27: ["Maggie Hassan", "Chris Pappas"] }),
  NJ: S("New Jersey", "Nueva Jersey", "Trenton", "Newark", ["Andy Kim", "Cory Booker"], "Mikie Sherrill"),
  NM: S("New Mexico", "Nuevo México", "Santa Fe", "Albuquerque", ["Martin Heinrich", "Ben Ray Luján"], "Michelle Lujan Grisham",
    { governor27: ["Deb Haaland", "2027-01-01"] }),
  NY: S("New York", "Nueva York", "Albany", "New York City", ["Chuck Schumer", "Kirsten Gillibrand"], "Kathy Hochul"),
  NC: S("North Carolina", "Carolina del Norte", "Raleigh", "Charlotte", ["Ted Budd", "Thom Tillis"], "Josh Stein",
    { senators27: ["Ted Budd", "Roy Cooper"] }),
  ND: S("North Dakota", "Dakota del Norte", "Bismarck", "Fargo", ["John Hoeven", "Kevin Cramer"], "Kelly Armstrong"),
  OH: S("Ohio", "Ohio", "Columbus", "Cleveland", ["Bernie Moreno", "Jon Husted"], "Mike DeWine",
    { senators27: ["Bernie Moreno", "Sherrod Brown"], governor27: ["Amy Acton", "2027-01-11"],
      note27: ["Sherrod Brown won the 2026 special election for Jon Husted’s seat. He may be sworn in before January 3 once results are certified. Bernie Moreno is the safest answer.",
               "Sherrod Brown ganó la elección especial de 2026 por el puesto de Jon Husted. Puede jurar antes del 3 de enero cuando se certifiquen los resultados. Bernie Moreno es la respuesta más segura."] }),
  OK: S("Oklahoma", "Oklahoma", "Oklahoma City", "Tulsa", ["James Lankford", "Kevin Hern"], "Kevin Stitt",
    { governor27: ["Mike Mazzei", "2027-01-11"] }),
  OR: S("Oregon", "Oregón", "Salem", "Portland", ["Ron Wyden", "Jeff Merkley"], "Tina Kotek"),
  PA: S("Pennsylvania", "Pensilvania", "Harrisburg", "Philadelphia", ["John Fetterman", "Dave McCormick"], "Josh Shapiro"),
  RI: S("Rhode Island", "Rhode Island", "Providence", "Warwick", ["Sheldon Whitehouse", "Jack Reed"], "Dan McKee",
    { governor27: ["Helena Foulkes", "2027-01-05"] }),
  SC: S("South Carolina", "Carolina del Sur", "Columbia", "Charleston", ["Tim Scott", "Darline Graham"], "Henry McMaster",
    { senators27: ["Tim Scott", "Annie Andrews"], governor27: ["Alan Wilson", "2027-01-13"] }),
  SD: S("South Dakota", "Dakota del Sur", "Pierre", "Sioux Falls", ["John Thune", "Mike Rounds"], "Larry Rhoden"),
  TN: S("Tennessee", "Tennessee", "Nashville", "Memphis", ["Bill Hagerty", "Marsha Blackburn"], "Bill Lee",
    { governor27: ["Marsha Blackburn", "2027-01-16"],
      note27: ["Marsha Blackburn becomes governor in January 2027 and leaves the Senate. The governor appoints someone to her seat. Bill Hagerty is the safest answer.",
               "Marsha Blackburn será gobernadora en enero de 2027 y deja el Senado. El gobernador nombra a alguien en su lugar. Bill Hagerty es la respuesta más segura."] }),
  TX: S("Texas", "Texas", "Austin", "Houston", ["Ted Cruz", "John Cornyn"], "Greg Abbott",
    { senators27: ["Ted Cruz", "James Talarico"], governor27: ["Gina Hinojosa", "2027-01-19"] }),
  UT: S("Utah", "Utah", "Salt Lake City", "Provo", ["Mike Lee", "John Curtis"], "Spencer Cox"),
  VT: S("Vermont", "Vermont", "Montpelier", "Burlington", ["Bernie Sanders", "Peter Welch"], "Phil Scott"),
  VA: S("Virginia", "Virginia", "Richmond", "Virginia Beach", ["Tim Kaine", "Mark Warner"], "Abigail Spanberger"),
  WA: S("Washington", "Washington", "Olympia", "Seattle", ["Patty Murray", "Maria Cantwell"], "Bob Ferguson"),
  WV: S("West Virginia", "Virginia Occidental", "Charleston", "Huntington", ["Jim Justice", "Shelley Moore Capito"], "Patrick Morrisey"),
  WI: S("Wisconsin", "Wisconsin", "Madison", "Milwaukee", ["Tammy Baldwin", "Ron Johnson"], "Tony Evers",
    { governor27: ["David Crowley", "2027-01-04"] }),
  WY: S("Wyoming", "Wyoming", "Cheyenne", "Casper", ["John Barrasso", "Cynthia Lummis"], "Mark Gordon",
    { senators27: ["John Barrasso", "Harriet Hageman"], governor27: ["Eric Barlow", "2027-01-04"] }),

  // Washington, D.C. and the territories: USCIS gives special answers (see js/officials.js).
  DC: { name: "Washington, D.C.", es: "Washington, D.C.", kind: "dc" },
  PR: { name: "Puerto Rico", es: "Puerto Rico", kind: "territory", capital: "San Juan", city: "Ponce", governor: "Jenniffer González-Colón" },
  GU: { name: "Guam", es: "Guam", kind: "territory", capital: "Hagåtña", city: "Dededo", governor: "Lou Leon Guerrero", governor27: ["Vicente Ada", "2027-01-04"] },
  VI: { name: "U.S. Virgin Islands", es: "Islas Vírgenes de EE. UU.", kind: "territory", capital: "Charlotte Amalie", city: "Christiansted", governor: "Albert Bryan Jr.", governor27: ["Stacey Plaskett", "2027-01-04"] },
  MP: { name: "Northern Mariana Islands", es: "Islas Marianas del Norte", kind: "territory", capital: "Saipan", city: "Tinian", governor: "David M. Apatang", governor27: ["Ralph Torres", "2027-01-11"] },
  AS: { name: "American Samoa", es: "Samoa Americana", kind: "territory", capital: "Pago Pago", city: "Tafuna", governor: "Pula Nikolao Pula" },
};

// Short local facts shown under "In easy words" for learners in that state. Add your own!
export const STATE_TIPS = {
  AL: {
    81: ["Alabama is not one of the 13. It became a state in 1819.", "Alabama no es uno de los 13. Se hizo estado en 1819."],
    92: ["Alabama was on the South’s side.", "Alabama estuvo del lado del Sur."],
    98: ["In 1965, marchers walked from Selma to Montgomery, Alabama, for the right to vote.", "En 1965, la gente marchó de Selma a Montgomery, Alabama, por el derecho al voto."],
    112: ["Much of it happened in Alabama: Montgomery, Birmingham and Selma.", "Mucho pasó en Alabama: Montgomery, Birmingham y Selma."],
    117: ["The Poarch Band of Creek Indians lives in Alabama today.", "La Banda Poarch de Indios Creek vive en Alabama hoy."],
    118: ["The rockets that took people to the Moon were built in Huntsville, Alabama.", "Los cohetes que llevaron gente a la Luna se construyeron en Huntsville, Alabama."],
    126: ["Mardi Gras is a big party in Mobile, but it is not a national holiday.", "Mardi Gras es una gran fiesta en Mobile, pero no es un día festivo nacional."],
  },
  LA: {
    90: ["Your state got its name from the Louisiana Territory.", "Tu estado tomó su nombre del Territorio de Luisiana."],
    126: ["Mardi Gras is a big party in New Orleans, but it is not a national holiday.", "Mardi Gras es una gran fiesta en Nueva Orleans, pero no es un día festivo nacional."],
  },
  TX: {
    118: ["Texas is home to NASA’s Mission Control in Houston.", "En Houston, Texas, está el Control de Misión de la NASA."],
  },
  FL: {
    118: ["Rockets to the Moon launched from Cape Canaveral, Florida.", "Los cohetes a la Luna despegaron de Cabo Cañaveral, Florida."],
  },
  NY: {
    120: ["The Statue of Liberty is in your state!", "¡La Estatua de la Libertad está en tu estado!"],
  },
  PA: {
    82: ["The Constitution was written in Philadelphia, Pennsylvania.", "La Constitución se escribió en Filadelfia, Pensilvania."],
    93: ["The Battle of Gettysburg was fought in your state.", "La Batalla de Gettysburg fue en tu estado."],
  },
  VA: {
    80: ["The Battle of Yorktown was fought in Virginia.", "La Batalla de Yorktown fue en Virginia."],
  },
  HI: {
    106: ["Pearl Harbor is in Hawaii.", "Pearl Harbor está en Hawái."],
  },
  GA: {
    113: ["Dr. Martin Luther King, Jr. was born in Atlanta, Georgia.", "El Dr. Martin Luther King, Jr. nació en Atlanta, Georgia."],
  },
};
