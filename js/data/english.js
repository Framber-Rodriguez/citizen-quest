// English test practice. At the interview the officer asks you to:
//   Reading: read 1 of up to 3 sentences out loud correctly.
//   Writing: write 1 of up to 3 sentences correctly after hearing it.
// Every sentence here uses only words from the USCIS reading and writing vocabulary lists.
// Each pair: the question you READ, and the answer you WRITE, with Spanish meanings.

export const PAIRS = [
  { read: "Who was the first President?", write: "Washington was the first President.", es: ["¿Quién fue el primer presidente?", "Washington fue el primer presidente."] },
  { read: "Who is the Father of Our Country?", write: "Washington is the Father of Our Country.", es: ["¿Quién es el Padre de Nuestra Patria?", "Washington es el Padre de Nuestra Patria."] },
  { read: "Who was the second President?", write: "Adams was the second President.", es: ["¿Quién fue el segundo presidente?", "Adams fue el segundo presidente."] },
  { read: "Who was Abraham Lincoln?", write: "Lincoln was President during the Civil War.", es: ["¿Quién fue Abraham Lincoln?", "Lincoln fue presidente durante la Guerra Civil."] },
  { read: "What is the capital of the United States?", write: "Washington, D.C. is the capital of the United States.", es: ["¿Cuál es la capital de los Estados Unidos?", "Washington, D.C. es la capital de los Estados Unidos."] },
  { read: "Where is the White House?", write: "The White House is in Washington, D.C.", es: ["¿Dónde está la Casa Blanca?", "La Casa Blanca está en Washington, D.C."] },
  { read: "Who lives in the White House?", write: "The President lives in the White House.", es: ["¿Quién vive en la Casa Blanca?", "El presidente vive en la Casa Blanca."] },
  { read: "Where does Congress meet?", write: "Congress meets in Washington, D.C.", es: ["¿Dónde se reúne el Congreso?", "El Congreso se reúne en Washington, D.C."] },
  { read: "Who elects Congress?", write: "The people elect Congress.", es: ["¿Quién elige al Congreso?", "El pueblo elige al Congreso."] },
  { read: "How many Senators does Congress have?", write: "Congress has one hundred Senators.", es: ["¿Cuántos senadores tiene el Congreso?", "El Congreso tiene cien senadores."] },
  { read: "How many states are in the United States?", write: "The United States has fifty states.", es: ["¿Cuántos estados hay en los Estados Unidos?", "Los Estados Unidos tiene cincuenta estados."] },
  { read: "Who can vote?", write: "Citizens can vote.", es: ["¿Quién puede votar?", "Los ciudadanos pueden votar."] },
  { read: "Who has the right to vote?", write: "Citizens have the right to vote.", es: ["¿Quién tiene el derecho a votar?", "Los ciudadanos tienen el derecho a votar."] },
  { read: "What is one right in the Bill of Rights?", write: "Freedom of speech is one right.", es: ["¿Cuál es un derecho en la Carta de Derechos?", "La libertad de expresión es un derecho."] },
  { read: "Why do people come to America?", write: "People come here to be free.", es: ["¿Por qué viene la gente a Estados Unidos?", "La gente viene aquí para ser libre."] },
  { read: "Who lived here first?", write: "American Indians lived here first.", es: ["¿Quién vivió aquí primero?", "Los indígenas americanos vivieron aquí primero."] },
  { read: "What are the colors of the American flag?", write: "The flag is red, white, and blue.", es: ["¿Cuáles son los colores de la bandera?", "La bandera es roja, blanca y azul."] },
  { read: "Who is on the dollar bill?", write: "Washington is on the dollar bill.", es: ["¿Quién está en el billete de un dólar?", "Washington está en el billete de un dólar."] },
  { read: "What is the largest state?", write: "Alaska is the largest state.", es: ["¿Cuál es el estado más grande?", "Alaska es el estado más grande."] },
  { read: "What state has the most people?", write: "California has the most people.", es: ["¿Qué estado tiene más gente?", "California tiene más gente."] },
  { read: "What country is north of the United States?", write: "Canada is north of the United States.", es: ["¿Qué país está al norte de los Estados Unidos?", "Canadá está al norte de los Estados Unidos."] },
  { read: "What country is south of the United States?", write: "Mexico is south of the United States.", es: ["¿Qué país está al sur de los Estados Unidos?", "México está al sur de los Estados Unidos."] },
  { read: "What was the first state?", write: "Delaware was the first state.", es: ["¿Cuál fue el primer estado?", "Delaware fue el primer estado."] },
  { read: "What city was the first capital?", write: "New York City was the first capital.", es: ["¿Qué ciudad fue la primera capital?", "Nueva York fue la primera capital."] },
  { read: "When is Presidents’ Day?", write: "Presidents’ Day is in February.", es: ["¿Cuándo es el Día de los Presidentes?", "El Día de los Presidentes es en febrero."] },
  { read: "When is Memorial Day?", write: "Memorial Day is in May.", es: ["¿Cuándo es el Día de los Caídos?", "El Día de los Caídos es en mayo."] },
  { read: "When is Flag Day?", write: "Flag Day is in June.", es: ["¿Cuándo es el Día de la Bandera?", "El Día de la Bandera es en junio."] },
  { read: "When is Independence Day?", write: "Independence Day is in July.", es: ["¿Cuándo es el Día de la Independencia?", "El Día de la Independencia es en julio."] },
  { read: "When is Labor Day?", write: "Labor Day is in September.", es: ["¿Cuándo es el Día del Trabajo?", "El Día del Trabajo es en septiembre."] },
  { read: "When is Columbus Day?", write: "Columbus Day is in October.", es: ["¿Cuándo es el Día de Colón?", "El Día de Colón es en octubre."] },
  { read: "When is Thanksgiving?", write: "Thanksgiving is in November.", es: ["¿Cuándo es el Día de Acción de Gracias?", "El Día de Acción de Gracias es en noviembre."] },
  { read: "What do people pay?", write: "People pay taxes.", es: ["¿Qué paga la gente?", "La gente paga impuestos."] },
  { read: "Who elects the President?", write: "Citizens elect the President.", es: ["¿Quién elige al presidente?", "Los ciudadanos eligen al presidente."] },
  { read: "What do people want?", write: "People want to be free.", es: ["¿Qué quiere la gente?", "La gente quiere ser libre."] },
];

// Official vocabulary, grouped as on the USCIS lists, with Spanish meanings.
export const READING_WORDS = {
  People: ["Abraham Lincoln", "George Washington"],
  Civics: ["American flag", "Bill of Rights", "capital", "citizen", "city", "Congress", "country", "Father of Our Country", "government", "President", "right", "Senators", "state/states", "White House"],
  Places: ["America", "United States", "U.S."],
  Holidays: ["Presidents’ Day", "Memorial Day", "Flag Day", "Independence Day", "Labor Day", "Columbus Day", "Thanksgiving"],
  "Question words": ["How", "What", "When", "Where", "Who", "Why"],
  Verbs: ["can", "come", "do/does", "elects", "have/has", "is/are/was/be", "lives/lived", "meet", "name", "pay", "vote", "want"],
  "Other words": ["a", "for", "here", "in", "of", "on", "the", "to", "we", "colors", "dollar bill", "first", "largest", "many", "most", "north", "one", "people", "second", "south"],
};
export const WRITING_WORDS = {
  People: ["Adams", "Lincoln", "Washington"],
  Civics: ["American Indians", "capital", "citizens", "Civil War", "Congress", "Father of Our Country", "flag", "free", "freedom of speech", "President", "right", "Senators", "state/states", "White House"],
  Places: ["Alaska", "California", "Canada", "Delaware", "Mexico", "New York City", "United States", "Washington", "Washington, D.C."],
  Months: ["February", "May", "June", "July", "September", "October", "November"],
  Holidays: ["Presidents’ Day", "Memorial Day", "Flag Day", "Independence Day", "Labor Day", "Columbus Day", "Thanksgiving"],
  Verbs: ["can", "come", "elect", "have/has", "is/was/be", "lives/lived", "meets", "pay", "vote", "want"],
  "Other words": ["and", "during", "for", "here", "in", "of", "on", "the", "to", "we", "blue", "dollar bill", "fifty/50", "first", "largest", "most", "north", "one", "one hundred/100", "people", "red", "second", "south", "taxes", "white"],
};
export const GROUP_ES = { People: "Personas", Civics: "Civismo", Places: "Lugares", Holidays: "Días festivos", "Question words": "Palabras de pregunta", Verbs: "Verbos", "Other words": "Otras palabras", Months: "Meses" };
export const WORD_ES = {
  "American flag": "bandera de EE. UU.", "Bill of Rights": "Carta de Derechos", capital: "capital", citizen: "ciudadano", citizens: "ciudadanos", city: "ciudad",
  Congress: "Congreso", country: "país", "Father of Our Country": "Padre de Nuestra Patria", government: "gobierno", President: "presidente", right: "derecho",
  Senators: "senadores", "state/states": "estado/estados", "White House": "Casa Blanca", America: "América", "United States": "Estados Unidos", "U.S.": "EE. UU.",
  "Presidents’ Day": "Día de los Presidentes", "Memorial Day": "Día de los Caídos", "Flag Day": "Día de la Bandera", "Independence Day": "Día de la Independencia",
  "Labor Day": "Día del Trabajo", "Columbus Day": "Día de Colón", Thanksgiving: "Acción de Gracias", How: "cómo", What: "qué", When: "cuándo", Where: "dónde",
  Who: "quién", Why: "por qué", can: "poder", come: "venir", "do/does": "hacer", elects: "elige", elect: "elegir", "have/has": "tener/tiene",
  "is/are/was/be": "es/son/fue/ser", "is/was/be": "es/fue/ser", "lives/lived": "vive/vivió", meet: "reunirse", meets: "se reúne", name: "nombrar", pay: "pagar",
  vote: "votar", want: "querer", a: "un/una", for: "para", here: "aquí", in: "en", of: "de", on: "sobre/en", the: "el/la/los/las", to: "a/para", we: "nosotros",
  and: "y", during: "durante", colors: "colores", "dollar bill": "billete de un dólar", first: "primero", largest: "el más grande", many: "muchos", most: "la mayoría/más",
  north: "norte", one: "uno", people: "gente", second: "segundo", south: "sur", "American Indians": "indígenas americanos", "Civil War": "Guerra Civil", flag: "bandera",
  free: "libre", "freedom of speech": "libertad de expresión", Canada: "Canadá", Mexico: "México", "New York City": "ciudad de Nueva York", Washington: "Washington",
  "Washington, D.C.": "Washington, D.C.", February: "febrero", May: "mayo", June: "junio", July: "julio", September: "septiembre", October: "octubre",
  November: "noviembre", blue: "azul", "fifty/50": "cincuenta", "one hundred/100": "cien", red: "rojo", taxes: "impuestos", white: "blanco",
};
