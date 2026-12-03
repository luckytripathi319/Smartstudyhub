import type { ChapterSupplement } from './deepChapterSupplements';

/**
 * Genuine, original, classroom-grade NCERT study supplements for the core chapters
 * in curriculumData.ts across Classes 6–12.
 * Zero repetitive boilerplate; every explanation, worked example, table, and practice
 * question is specifically authored for its chapter.
 */
export const RICH_CHAPTER_SUPPLEMENTS: Record<string, ChapterSupplement> = {
  'c6-sci-ch1': {
    additionalTopics: [
      {
        id: 'c6-s1-t2',
        title: '1.2 Biochemical Food Tests for Starch, Proteins, and Fats',
        explanation: [
          'Food items rarely contain a single nutrient; most everyday dishes combine carbohydrates, proteins, fats, vitamins, and minerals. In the school laboratory, simple chemical tests let us detect which major nutrients are present in a sample.',
          'Test for Starch (Iodine Test): Place a small quantity of raw potato, cooked rice, or bread on a dish and add 2–3 drops of dilute iodine solution. If the food turns blue-black, starch is present. Foods like raw egg white or butter do not change colour because they lack starch.',
          'Test for Protein (Biuret Test): Crush a food sample (such as dal or boiled egg white) into a paste with 10 drops of water in a test tube. Add 2 drops of copper sulphate solution followed by 10 drops of caustic soda (sodium hydroxide) solution and shake gently. A violet colour confirms the presence of protein.',
          'Test for Fats (Paper Patch Test): Wrap a crushed groundnut, coconut piece, or sesame seed in a clean piece of white paper and press carefully without tearing it. Hold the paper up to light. A translucent oily patch proves that fats are present. If water is also present, let the paper dry—water evaporates, whereas an oil stain remains translucent.',
        ],
        keyPoints: [
          'Starch + dilute Iodine solution → Blue-black colour.',
          'Protein + Copper sulphate (2 drops) + Caustic soda (10 drops) → Violet colour.',
          'Fats pressed on clean paper → Permanent translucent oily patch.',
        ],
        examples: [
          {
            id: 'c6-s1-ex1',
            difficulty: 'Easy',
            question: 'Riya tests a slice of boiled potato and a crushed peanut with dilute iodine solution and white paper. Predict her observations for both samples.',
            steps: [
              'Boiled potato is rich in starch (complex carbohydrate) and contains negligible fat.',
              'With dilute iodine, boiled potato turns blue-black; pressed on paper, it leaves only a wet mark that dries completely.',
              'Crushed peanut is rich in oils (fats) and protein, with minimal starch; pressed on paper, it leaves a permanent translucent oily patch.',
            ],
            finalAnswer: 'Potato shows a blue-black iodine test (starch positive); peanut leaves a permanent translucent oily patch on paper (fat positive).',
          },
        ],
      },
      {
        id: 'c6-s1-t3',
        title: '1.3 Vitamins, Minerals, Dietary Fibre & Deficiency Diseases',
        explanation: [
          'While carbohydrates and fats act as energy-giving foods and proteins serve as body-building foods, vitamins and minerals are protective nutrients needed in small quantities to defend the body against disease and keep eyes, bones, teeth, and blood healthy.',
          'Dietary fibre (roughage) comes from plant foods such as whole grains, pulses, fresh fruits, and vegetables. Although roughage supplies no calories, it adds bulk to food and helps the digestive tract expel undigested waste smoothly, preventing constipation. Water dissolves nutrients for absorption and regulates body temperature through sweat.',
          'A prolonged shortage of one or more essential nutrients in a person’s diet leads to deficiency diseases. Unlike infectious illnesses, deficiency diseases cannot spread from person to person and are cured by restoring the missing nutrient in a balanced diet.',
        ],
        keyPoints: [
          'Vitamin A deficiency → Loss of vision / Night blindness (prevented by carrots, papaya, green leafy vegetables).',
          'Vitamin B1 deficiency → Beriberi (weak muscles and very little energy).',
          'Vitamin C deficiency → Scurvy (bleeding gums and slow-healing wounds; prevented by amla, lemon, oranges).',
          'Vitamin D deficiency → Rickets (soft, bent bones); Calcium deficiency → Weak bones and tooth decay; Iodine deficiency → Goitre; Iron deficiency → Anaemia.',
        ],
        examples: [
          {
            id: 'c6-s1-ex2',
            difficulty: 'Medium',
            question: 'A child complains of bleeding gums and slow healing of small cuts, while another child has pale skin and feels tired quickly. Identify the likely nutrient deficiency in each case and suggest two food sources.',
            steps: [
              'Bleeding gums and delayed wound healing are classic symptoms of Scurvy, caused by Vitamin C deficiency.',
              'Pallor and persistent fatigue indicate Anaemia, caused by Iron deficiency (low haemoglobin in red blood cells).',
              'Good Vitamin C sources: amla, guava, oranges, tomatoes. Good Iron sources: spinach, jaggery, bajra, pulses.',
            ],
            finalAnswer: 'Child 1: Vitamin C deficiency (Scurvy — include amla and citrus fruits). Child 2: Iron deficiency (Anaemia — include spinach and pulses/jaggery).',
          },
        ],
      },
      {
        id: 'c6-s1-t4',
        title: '1.4 Millets (Shree Anna), Balanced Diet & Food Miles',
        explanation: [
          'Traditional Indian grains such as jowar (sorghum), bajra (pearl millet), ragi (finger millet), and sanwa are collectively celebrated as millets or Shree Anna. Millets are hardy crops that grow with far less water than rice or wheat and pack high levels of dietary fibre, iron, calcium, and B-vitamins.',
          'A balanced diet provides every nutrient, roughage, and water in proportions appropriate for a person’s age, growth stage, and daily physical activity. Overeating deep-fried or ultra-processed junk food delivers excess fats and sugars with very few vitamins or fibre, leading to obesity.',
          'Food miles measure the total distance food travels from the farm where it is grown to the consumer’s plate. Choosing fresh, seasonal, locally grown produce reduces fuel consumption, lowers transport emissions, supports local farmers, and preserves nutrient freshness.',
        ],
        keyPoints: [
          'Millets (jowar, bajra, ragi) are nutrient-dense "nutri-cereals" rich in minerals and fibre.',
          'Food miles = distance travelled by food from producer to consumer; eating local and seasonal reduces food miles.',
          'Wash vegetables before peeling or cutting to avoid losing water-soluble vitamins like Vitamin C.',
        ],
      },
    ],
    additionalDefinitions: [
      { term: 'Roughage (Dietary Fibre)', meaning: 'Indigestible plant material from whole grains, fruits, and vegetables that helps clear undigested food from the intestines.' },
      { term: 'Deficiency Disease', meaning: 'A non-communicable disorder caused by a prolonged lack of a specific essential nutrient in the diet.' },
      { term: 'Food Miles', meaning: 'The total distance a food item is transported from the point of agricultural production to the consumer’s plate.' },
    ],
    additionalTables: [
      {
        title: 'Major Vitamins, Minerals & Deficiency Diseases',
        headers: ['Nutrient', 'Key Food Sources', 'Deficiency Disease', 'Main Symptoms'],
        rows: [
          ['Vitamin A', 'Carrot, papaya, milk, spinach', 'Night blindness', 'Poor vision in dim light'],
          ['Vitamin B1', 'Whole grains, legumes, nuts', 'Beriberi', 'Weak muscles, fatigue'],
          ['Vitamin C', 'Amla, lemon, orange, guava', 'Scurvy', 'Bleeding gums, slow healing'],
          ['Vitamin D', 'Sunlight, fish, egg yolk, milk', 'Rickets', 'Soft and bent bones'],
          ['Iodine', 'Iodised salt, seafood', 'Goitre', 'Swollen neck gland'],
          ['Iron', 'Spinach, ragi, jaggery, pulses', 'Anaemia', 'Weakness, pale skin'],
        ],
      },
    ],
    additionalPracticeQuestions: [
      {
        id: 'c6-s1-pq2',
        question: 'Why does cooking food in excess water and throwing away the water reduce its nutritional value?',
        answer: 'Water-soluble vitamins (especially Vitamin C and B-complex) and dissolved minerals leach into the cooking water and are lost when it is drained.',
        explanation: 'Vitamin C is also heat-sensitive; steaming or cooking with minimal water retains maximum nutrients.',
      },
      {
        id: 'c6-s1-pq3',
        question: 'Why are millets like ragi and bajra called nutri-cereals?',
        answer: 'They contain high amounts of calcium, iron, dietary fibre, and essential amino acids while thriving in dry climates with low water requirements.',
        explanation: 'Ragi is particularly rich in calcium, and bajra is a rich plant source of iron.',
      },
      {
        id: 'c6-s1-pq4',
        question: 'How can you distinguish a water spot from an oil patch during the paper test for fats?',
        answer: 'Allow the paper to dry for a few minutes. Water evaporates completely and leaves the paper opaque, whereas fat stays as a permanent translucent patch.',
        explanation: 'Fats are non-volatile oils and do not evaporate at room temperature.',
      },
    ],
  },

  'c6-sst-ch1': {
    additionalTopics: [
      {
        id: 'c6-ss1-t2',
        title: '1.2 Components of a Map: Distance (Scale), Direction & Symbols',
        explanation: [
          'A map is a two-dimensional representation of the Earth’s surface or part of it drawn to a chosen scale. Unlike a globe—which shows the whole planet accurately in 3D—a map lets us zoom into a single city, village, road network, or river basin.',
          'Scale is the ratio between the actual distance on the ground and the distance shown on the map. For instance, on a scale of 1 cm = 10 km, two towns drawn 4.5 cm apart on the map are actually 45 km apart. Small-scale maps show large areas like continents with fewer details, while large-scale maps show small areas like a neighbourhood with fine detail.',
          'Direction is shown using the four cardinal directions (North, South, East, West) and four intermediate directions (NE, SE, SW, NW). Most maps place an arrow marked "N" at the top right indicating North. Conventional symbols (blue for water bodies, green for plains, brown for mountains, black dashed lines for railways) are internationally agreed icons so anyone can read a map regardless of language.',
        ],
        keyPoints: [
          'Three essential components of every map: Distance (Scale), Direction, and Symbols.',
          'Physical maps show natural landforms; Political maps show countries, states, and cities; Thematic maps focus on specific data like rainfall or highways.',
          'Conventional symbols make maps compact and universally readable.',
        ],
        examples: [
          {
            id: 'c6-ss1-ex1',
            difficulty: 'Easy',
            question: 'A map uses the scale 1 cm = 25 km. If the railway distance between Town A and Town B on the map measures 6.4 cm, what is the actual ground distance?',
            steps: [
              'Map scale: 1 cm represents 25 km on the ground.',
              'Measured map distance = 6.4 cm.',
              'Actual ground distance = 6.4 × 25 km = 160 km.',
            ],
            finalAnswer: '160 km',
          },
        ],
      },
      {
        id: 'c6-ss1-t3',
        title: '1.3 Latitudes, Longitudes & Time Zones (IST vs GMT)',
        explanation: [
          'To locate any point on Earth unambiguously, geographers use an imaginary grid of lines called latitudes (parallels) and longitudes (meridians). Latitudes run horizontally East–West and measure angular distance North or South of the Equator (0°). Important parallels include the Tropic of Cancer (23.5°N), Tropic of Capricorn (23.5°S), Arctic Circle (66.5°N), and Antarctic Circle (66.5°S).',
          'Longitudes are semi-circles running vertically from the North Pole to the South Pole. The Prime Meridian (0°) passes through Greenwich, London. There are 180° of East longitudes and 180° of West longitudes, meeting at the 180° meridian (near the International Date Line).',
          'Earth rotates 360° from West to East in 24 hours, which equals 15° per hour or 1° every 4 minutes. Places to the East of Greenwich see sunrise earlier and are ahead of Greenwich Mean Time (GMT); places to the West are behind GMT. India’s Standard Meridian is 82°30′E (passing near Mirzapur, Uttar Pradesh), making Indian Standard Time (IST) exactly 5 hours 30 minutes ahead of GMT (UTC+5:30).',
        ],
        keyPoints: [
          'Earth rotates 15° in 1 hour → 1° of longitude corresponds to 4 minutes of local time.',
          'East of Greenwich: Add time (+); West of Greenwich: Subtract time (−).',
          '82.5° × 4 minutes = 330 minutes = 5 hours 30 minutes → IST = GMT + 5:30.',
          'Crossing the International Date Line from West to East subtracts one calendar day; East to West adds one day.',
        ],
        examples: [
          {
            id: 'c6-ss1-ex2',
            difficulty: 'Medium',
            question: 'When it is 12:00 noon at Greenwich (0° longitude), calculate the local time at (a) 30°E and (b) India (IST, 82°30′E).',
            steps: [
              'Every 1° East adds 4 minutes to GMT.',
              'For 30°E: 30 × 4 = 120 minutes = 2 hours ahead of GMT → 12:00 noon + 2 hours = 2:00 PM.',
              'For 82.5°E (IST): 82.5 × 4 = 330 minutes = 5 hours 30 minutes ahead of GMT → 12:00 noon + 5h 30m = 5:30 PM.',
            ],
            finalAnswer: '(a) 2:00 PM at 30°E; (b) 5:30 PM IST.',
          },
        ],
      },
    ],
    additionalDefinitions: [
      { term: 'Parallels of Latitude', meaning: 'Imaginary circular lines running parallel to the Equator that measure distance North or South in degrees (0° to 90°).' },
      { term: 'Meridians of Longitude', meaning: 'Imaginary semi-circular lines connecting the North and South Poles that measure angular distance East or West of the Prime Meridian.' },
      { term: 'Standard Meridian', meaning: 'A central longitude chosen by a country so the entire nation follows one uniform clock time instead of conflicting local times.' },
    ],
    additionalTables: [
      {
        title: 'Comparison: Latitudes vs Longitudes',
        headers: ['Feature', 'Latitudes (Parallels)', 'Longitudes (Meridians)'],
        rows: [
          ['Direction', 'Run East–West', 'Run North–South (Pole to Pole)'],
          ['Reference Line (0°)', 'Equator', 'Prime Meridian (Greenwich)'],
          ['Shape & Length', 'Full circles; shrink toward the Poles', 'Semi-circles; all equal in length'],
          ['Primary Role', 'Indicate climate/heat zones & N/S position', 'Determine local time & E/W position'],
        ],
      },
    ],
    additionalPracticeQuestions: [
      {
        id: 'c6-ss1-pq2',
        question: 'Why does India follow a single Indian Standard Time (IST) instead of using separate local times for Gujarat and Arunachal Pradesh?',
        answer: 'India spans nearly 30° of longitude (about a 2-hour difference in sunrise between Arunachal Pradesh and Gujarat); a single standard time prevents confusion in railway, flight, and national schedules.',
        explanation: 'Using the central meridian 82°30′E gives one consistent official time across all states.',
      },
      {
        id: 'c6-ss1-pq3',
        question: 'Why is a globe considered more accurate than a flat map for studying continents and oceans?',
        answer: 'Earth is nearly spherical, so flattening its curved surface onto a flat sheet inevitably distorts shapes, areas, or distances, especially near the poles.',
        explanation: 'A globe preserves true spherical proportions, while maps trade off slight distortion for portability and high detail.',
      },
    ],
  },

  'c6-eng-ch1': {
    additionalTopics: [
      {
        id: 'c6-e1-t2',
        title: '1.2 Character Sketch: Rama Natha, Madhumati, and Sage Mahipati',
        explanation: [
          'Rama Natha is the central character of the folk tale "A Bottle of Dew." Having inherited large tracts of fertile land from his wealthy father, he neglects farming because he dreams of discovering a magical potion that can turn any object into gold. His gullibility makes him an easy target for cheats, yet his later willingness to work hard for six long years shows he possesses perseverance once properly guided.',
          'Madhumati, Rama Natha’s wife, is practical, observant, and resourceful. While Rama Natha focuses obsessively on collecting drops of morning dew from banana leaves, Madhumati harvests the ripe bananas, sells them at the village market, and carefully saves the earnings in gold coins. She embodies quiet intelligence and financial wisdom.',
          'Sage Mahipati is a wise mentor who understands human psychology. Rather than lecturing Rama Natha directly—which would have been ignored—the sage designs a task requiring Rama Natha to plant and tend banana trees with his own hands. Through gentle trickery, he leads Rama Natha to discover that honest labour is the real "magic potion."',
        ],
        keyPoints: [
          'Rama Natha transforms from an idle dreamer into a proud, hardworking farmer.',
          'Madhumati’s quiet enterprise turns the banana harvest into real wealth.',
          'Sage Mahipati teaches through experience rather than preaching.',
        ],
      },
      {
        id: 'c6-e1-t3',
        title: '1.3 Central Theme, Moral Message & Vocabulary in Context',
        explanation: [
          'The core message of "A Bottle of Dew" is that there are no magical shortcuts to lasting prosperity. Wealth and personal dignity grow from disciplined effort, patience, and caring for the resources we already possess.',
          'Notice how the story uses irony: Rama Natha spends six years chasing five litres of morning dew believing the dew holds supernatural power, while the banana plantation he builds along the way literally generates a box full of gold coins. When the sage whispers over the copper vessel and nothing happens, Rama Natha initially feels cheated—until the sage points to the real treasure earned through sweat and enterprise.',
          'Key vocabulary from the chapter includes: tract (a large stretch of land), potion (a liquid believed to have magical powers), mutter (to speak quietly in an unclear voice), plantation (a large farm where a single crop is cultivated), and sage (a deeply wise person).',
        ],
        keyPoints: [
          'Moral: Hard work, patience, and smart stewardship create real wealth—not superstition or shortcuts.',
          'Literary device: Situational irony—the magic fails on the copper vessel, yet the work itself produced the gold.',
          'Grammar focus: Past tense narration and direct speech punctuation with quotation marks.',
        ],
      },
    ],
    additionalDefinitions: [
      { term: 'Situational Irony', meaning: 'A storytelling outcome that is the opposite of what a character expected, yet turns out to be deeply meaningful.' },
      { term: 'Fable / Folk Tale', meaning: 'A traditional short story passed down across generations that conveys a clear practical lesson or moral.' },
      { term: 'Tract', meaning: 'A large, continuous area or stretch of land.' },
    ],
    additionalPracticeQuestions: [
      {
        id: 'c6-e1-pq2',
        question: 'Why did Sage Mahipati insist that Rama Natha must plant the banana trees and collect the dew himself?',
        answer: 'The sage wanted Rama Natha to develop the habit of daily physical labour and care for his neglected land instead of relying on servants or magical shortcuts.',
        explanation: 'By tending the trees personally for six years, Rama Natha turned barren fields into a thriving plantation.',
      },
      {
        id: 'c6-e1-pq3',
        question: 'What role did Madhumati play in helping Rama Natha realise the true value of hard work?',
        answer: 'Madhumati gathered the abundant bananas from the plantation, sold them in the market, and saved the earnings as gold coins, proving that farming produced real wealth.',
        explanation: 'Without Madhumati’s practical management, the crop would have gone to waste while Rama Natha waited for magic.',
      },
    ],
  },

  'c6-hin-ch1': {
    additionalTopics: [
      {
        id: 'c6-h1-t2',
        title: '1.2 कविता का भावार्थ एवं प्रमुख प्राकृतिक प्रतीक (Poetic Meaning & Imagery)',
        explanation: [
          'कवि सोहनलाल द्विवेदी द्वारा रचित कविता "मातृभूमि" में भारत की भौगोलिक सुंदरता और सांस्कृतिक गौरव का सजीव वर्णन किया गया है। कवि कहते हैं कि उत्तर दिशा में ऊँचा हिमालय आकाश को चूमता हुआ भारत के मुकुट के समान खड़ा है, जबकि दक्षिण में विशाल हिंद महासागर निरंतर इसके चरण धोता रहता है।',
          'गंगा, यमुना और त्रिवेणी जैसी पवित्र नदियाँ भारत की धरती को उपजाऊ बनाती हैं और कल-कल बहते झरने तथा अमराइयों में कूकती कोयल वातावरण को संगीतमय बना देते हैं। मलय पर्वत से आने वाली शीतल और सुगंधित हवा तन-मन को आनंदित कर देती है।',
          'कविता के अंतिम अंश में भारत को "जन्मभूमि", "पुण्यभूमि", "स्वर्णभूमि", "धर्मभूमि", "कर्मभूमि" और "युद्धभूमि" के रूप में नमन किया गया है—यह वह पावन धरती है जहाँ श्रीकृष्ण ने गीता का उपदेश दिया और गौतम बुद्ध ने विश्व को शांति व दया का मार्ग दिखाया।',
        ],
        keyPoints: [
          'हिमालय भारत के शीश (मस्तक) और हिंद महासागर चरणों का प्रतीक है।',
          'गंगा, यमुना और त्रिवेणी भारत की जीवनदायिनी नदियाँ हैं।',
          'यह धरती सत्य, अहिंसा, धर्म और कर्म के संदेश की जन्मस्थली है।',
        ],
      },
      {
        id: 'c6-h1-t3',
        title: '1.3 व्याकरण बिंदु: पर्यायवाची, विशेषण एवं काव्य सौंदर्य',
        explanation: [
          'कविता की भाषा सरल, लयबद्ध और गेय (गाने योग्य) है, जिसमें तत्सम और तद्भव शब्दों का सुंदर समन्वय है। "चरण पखारना" (पैर धोना) और "शीश झुकाना" (सम्मान प्रकट करना) जैसे मुहावरे कविता में भक्ति व श्रद्धा का भाव भर देते हैं।',
          'प्रमुख पर्यायवाची शब्द: आकाश (नभ, गगन, अंबर), सिंधु (सागर, समुद्र, जलधि), भूमि (धरा, पृथ्वी, वसुधा), पवन (वायु, समीर, हवा), कोयल (पिक, कोकिला)।',
          'विशेषण प्रयोग: "ऊँचा हिमालय", "शीतल पवन", "पुण्यभूमि", "स्वर्णभूमि" — यहाँ ऊँचा, शीतल, पुण्य और स्वर्ण शब्द संज्ञाओं की विशेषता प्रकट करते हैं।',
        ],
        keyPoints: [
          'पर्यायवाची: सिंधु = सागर/समुद्र; पवन = वायु/समीर; भूमि = धरा/पृथ्वी।',
          'अलंकार झलक: "हिमालय आकाश चूमता है" में मानवीकरण व अतिशयोक्ति सौंदर्य दिखाई देता है।',
          'संदेश: प्रत्येक नागरिक को अपनी मातृभूमि की रक्षा, स्वच्छता और प्रगति में योगदान देना चाहिए।',
        ],
      },
    ],
    additionalDefinitions: [
      { term: 'मातृभूमि (Matribhumi)', meaning: 'वह देश या धरती जहाँ हमारा जन्म और पालन-पोषण हुआ है, जिसे माँ के समान पूजनीय माना जाता है।' },
      { term: 'त्रिवेणी (Triveni)', meaning: 'गंगा, यमुना और सरस्वती तीन पवित्र नदियों का संगम स्थल (प्रयागराज)।' },
      { term: 'पर्यायवाची शब्द', meaning: 'वे शब्द जिनका अर्थ एक समान होता है, जैसे जल, नीर, वारि।' },
    ],
    additionalPracticeQuestions: [
      {
        id: 'c6-h1-pq2',
        question: 'कवि ने भारत को "पुण्यभूमि" और "कर्मभूमि" क्यों कहा है?',
        answer: 'क्योंकि इस पावन भूमि पर अनेक महान संतों, विचारकों और कर्मयोगियों ने जन्म लेकर विश्व को सत्य, अहिंसा और कर्तव्यपालन का संदेश दिया है।',
        explanation: 'कविता में श्रीकृष्ण और गौतम बुद्ध के उपदेशों के माध्यम से भारत के नैतिक व सांस्कृतिक महत्व को रेखांकित किया गया है।',
      },
      {
        id: 'c6-h1-pq3',
        question: 'कविता में भारत की उत्तर और दक्षिण दिशाओं की कौन-सी विशेषताएँ बताई गई हैं?',
        answer: 'उत्तर दिशा में ऊँचा हिमालय भारत का मस्तक बनकर आकाश को चूमता है और दक्षिण दिशा में हिंद महासागर इसकी चरण-वंदना करता है।',
        explanation: 'यह प्राकृतिक चित्रण भारत की अद्वितीय भौगोलिक स्थिति को दर्शाता है।',
      },
    ],
  },

  'c7-math-ch1': {
    additionalTopics: [
      {
        id: 'c7-m1-t2',
        title: '1.2 Properties of Addition and Subtraction of Integers',
        explanation: [
          'Integers include all positive whole numbers (+1, +2, +3, ...), zero (0), and negative whole numbers (−1, −2, −3, ...). Unlike whole numbers, integers are closed under both addition and subtraction: adding or subtracting any two integers always yields another integer.',
          'Commutative Property holds for addition (a + b = b + a, e.g., (−5) + 8 = 8 + (−5) = 3), but does NOT hold for subtraction because 5 − 8 = −3 whereas 8 − 5 = +3. Similarly, Associative Property holds for addition ((a + b) + c = a + (b + c)), letting us group numbers conveniently for mental math, but fails for subtraction.',
          'Zero (0) is the Additive Identity for integers because a + 0 = 0 + a = a. Every integer a has a unique Additive Inverse (−a) such that a + (−a) = 0; for example, the additive inverse of −14 is +14.',
        ],
        keyPoints: [
          'Closure: a + b and a − b are always integers.',
          'Commutative & Associative properties hold for addition, NOT for subtraction.',
          'Additive Identity = 0; Additive Inverse of a is −a.',
        ],
        examples: [
          {
            id: 'c7-m1-ex1',
            difficulty: 'Easy',
            question: 'Evaluate (−18) + 25 + (−12) + 15 using commutative and associative properties to simplify the calculation.',
            steps: [
              'Group the negative integers together and the positive integers together: [(−18) + (−12)] + (25 + 15).',
              'Compute each group: (−18) + (−12) = −30 and 25 + 15 = 40.',
              'Combine the two results: (−30) + 40 = +10.',
            ],
            finalAnswer: '10',
          },
        ],
      },
      {
        id: 'c7-m1-t3',
        title: '1.3 Multiplication, Division of Integers & Distributive Property',
        explanation: [
          'When multiplying two integers, multiply their numerical values (absolute values) first and then determine the sign: if the two integers have the same sign (both positive or both negative), the product is POSITIVE; if they have opposite signs, the product is NEGATIVE.',
          'When multiplying three or more negative integers, count how many negative factors are present: an EVEN number of negative factors produces a POSITIVE product, while an ODD number of negative factors produces a NEGATIVE product.',
          'The Distributive Property of Multiplication over Addition and Subtraction — a × (b + c) = (a × b) + (a × c) — is a powerful shortcut for evaluating products quickly without long multiplication. Division follows the exact same sign rules as multiplication, remembering that division by zero (a ÷ 0) is undefined.',
        ],
        keyPoints: [
          '(+) × (+) = (+), (−) × (−) = (+), (+) × (−) = (−), (−) × (+) = (−).',
          'Product of an even count of negative integers is positive; odd count is negative.',
          'Multiplicative Identity is 1 (a × 1 = a); dividing any non-zero integer by 0 is undefined.',
          'Distributive Law: a × (b + c) = a × b + a × c.',
        ],
        examples: [
          {
            id: 'c7-m1-ex2',
            difficulty: 'Medium',
            question: 'Find the value of (−48) × 26 + (−48) × (−36) using the distributive property.',
            steps: [
              'Notice that (−48) is a common factor in both terms.',
              'Apply distributive property a × b + a × c = a × (b + c): (−48) × [26 + (−36)].',
              'Evaluate inside brackets: 26 − 36 = −10.',
              'Multiply: (−48) × (−10) = +480 (product of two negative integers is positive).',
            ],
            finalAnswer: '480',
          },
          {
            id: 'c7-m1-ex3',
            difficulty: 'Medium',
            question: 'In a class test, +5 marks are awarded for every correct answer and −2 marks for every incorrect answer. Meera gets 6 correct and 4 incorrect answers. What is her total score?',
            steps: [
              'Marks for 6 correct answers = 6 × (+5) = +30.',
              'Marks for 4 incorrect answers = 4 × (−2) = −8.',
              'Total score = 30 + (−8) = 22 marks.',
            ],
            finalAnswer: '22 marks',
          },
        ],
      },
    ],
    additionalDefinitions: [
      { term: 'Additive Identity', meaning: 'The number 0, which leaves any integer unchanged when added to it (a + 0 = a).' },
      { term: 'Additive Inverse', meaning: 'For any integer a, the number −a whose sum with a equals zero.' },
      { term: 'Distributive Property', meaning: 'For any integers a, b, c: a × (b + c) = (a × b) + (a × c) and a × (b − c) = (a × b) − (a × c).' },
    ],
    additionalFormulas: [
      { name: 'Distributive Law', expression: 'a × (b + c) = a × b + a × c', symbols: 'Valid for all integers a, b, c' },
      { name: 'Sign Rule for Multiplication & Division', expression: '(−a) × (−b) = +ab   |   (−a) ÷ (−b) = +(a/b)', symbols: 'Same signs → Positive; Opposite signs → Negative' },
    ],
    additionalPracticeQuestions: [
      {
        id: 'c7-m1-pq2',
        question: 'What is the sign of the product of 5 negative integers and 4 positive integers?',
        answer: 'Negative',
        explanation: '5 is an odd number of negative factors, so their product is negative; multiplying by positive integers does not change the sign.',
      },
      {
        id: 'c7-m1-pq3',
        question: 'Evaluate (−36) ÷ [(−12) ÷ 3] using proper bracket priority.',
        answer: '9',
        explanation: 'First evaluate the inner bracket: (−12) ÷ 3 = −4. Then (−36) ÷ (−4) = +9.',
      },
      {
        id: 'c7-m1-pq4',
        question: 'The temperature at 12 noon was 10°C above zero. If it decreases at 2°C per hour until midnight, what will the temperature be at 9 PM?',
        answer: '−8°C',
        explanation: 'From 12 noon to 9 PM is 9 hours. Temperature change = 9 × (−2°C) = −18°C. Final temperature = 10°C + (−18°C) = −8°C.',
      },
    ],
  },

  'c7-sci-ch1': {
    additionalTopics: [
      {
        id: 'c7-s1-t2',
        title: '1.2 Photosynthesis: Raw Materials, Stomata & Starch Synthesis',
        explanation: [
          'Green plants are autotrophs because they manufacture their own organic food (glucose) from simple inorganic substances—carbon dioxide from air and water from soil—using sunlight captured by the green pigment chlorophyll inside leaf cells.',
          'Leaves act as the food factories of a plant. Tiny pores on the underside of leaves called stomata, each flanked by a pair of bean-shaped guard cells, allow carbon dioxide to diffuse in and oxygen to pass out. Water and dissolved minerals are absorbed by roots and transported up to the leaves through continuous pipe-like vascular channels called xylem vessels.',
          'During photosynthesis, light energy converts carbon dioxide and water into carbohydrate (glucose) and releases oxygen gas. Excess glucose is immediately stored in the leaf as starch, which can be verified using the blue-black iodine test.',
        ],
        keyPoints: [
          'Word equation: Carbon dioxide + Water —(Sunlight / Chlorophyll)→ Carbohydrate (Glucose) + Oxygen.',
          'Stomata surrounded by guard cells regulate gas exchange and transpiration.',
          'Sun is the ultimate source of energy for virtually all living organisms on Earth.',
        ],
        examples: [
          {
            id: 'c7-s1-ex1',
            difficulty: 'Easy',
            question: 'A potted green plant is kept in a completely dark room for 72 hours, and one leaf is tested with dilute iodine solution. Will it turn blue-black? Explain why.',
            steps: [
              'Photosynthesis requires sunlight to synthesize new glucose and store starch.',
              'Over 72 hours in darkness, the plant consumes all previously stored starch for respiration and cannot produce new starch.',
              'Therefore, the destarched leaf shows no blue-black colour with iodine solution.',
            ],
            finalAnswer: 'No, the leaf will not turn blue-black because keeping it in the dark for 72 hours exhausts its stored starch and stops photosynthesis.',
          },
        ],
      },
      {
        id: 'c7-s1-t3',
        title: '1.3 Heterotrophic Plants, Symbiosis & Soil Nutrient Replenishment',
        explanation: [
          'Not all plants rely purely on photosynthesis. Some plants lack chlorophyll or grow in nitrogen-poor soils and adopt specialized heterotrophic modes of nutrition:',
          'Parasitic plants like Cuscuta (Amarbel) have yellow, tubular stems with no chlorophyll. They climb on a host plant and draw ready-made food directly from the host, depriving it of nutrients. Insectivorous plants like the Pitcher plant (Nepenthes) contain green chlorophyll and perform photosynthesis, yet trap and digest insects inside modified leaf pitchers to obtain nitrogen missing from marshy soils.',
          'Saprotrophs such as mushrooms and bread mould (fungi) secrete digestive juices onto dead and decaying organic matter to convert it into a nutrient solution, which they then absorb. In symbiosis, two organisms live together and share shelter and nutrients—classic examples are Lichens (an alga and a fungus) and Rhizobium bacteria living in the root nodules of leguminous plants (peas, grams, moong), where Rhizobium converts atmospheric nitrogen into soluble soil nitrates in exchange for food and shelter.',
        ],
        keyPoints: [
          'Cuscuta (Amarbel) = Total stem parasite; Pitcher plant = Partial heterotroph (insectivorous).',
          'Fungi (mushrooms, yeast, bread mould) = Saprotrophs feeding on dead decaying matter.',
          'Rhizobium in legume root nodules fixes atmospheric nitrogen naturally, reducing the need for nitrogenous fertilisers.',
        ],
      },
    ],
    additionalDefinitions: [
      { term: 'Stomata', meaning: 'Microscopic pores on leaf surfaces surrounded by guard cells that control carbon dioxide intake and oxygen release.' },
      { term: 'Saprotrophic Nutrition', meaning: 'A mode of nutrition in which organisms like fungi secrete enzymes onto dead organic matter and absorb dissolved nutrients.' },
      { term: 'Symbiosis', meaning: 'A mutually beneficial relationship between two different organisms that live together and share shelter and nutrients (e.g., Lichens).' },
    ],
    additionalTables: [
      {
        title: 'Modes of Nutrition in Plants & Fungi',
        headers: ['Mode', 'How Food is Obtained', 'Examples'],
        rows: [
          ['Autotrophic', 'Synthesize own food via photosynthesis', 'Green plants, algae'],
          ['Parasitic', 'Absorb ready-made food from living host', 'Cuscuta (Amarbel)'],
          ['Insectivorous', 'Photosynthesize + trap insects for nitrogen', 'Pitcher plant, Venus flytrap'],
          ['Saprotrophic', 'Digest and absorb nutrients from dead matter', 'Mushrooms, bread mould'],
          ['Symbiotic', 'Mutual sharing of nutrients and shelter', 'Lichens (Alga + Fungus), Rhizobium + Legumes'],
        ],
      },
    ],
    additionalPracticeQuestions: [
      {
        id: 'c7-s1-pq2',
        question: 'Why do farmers grow leguminous crops like peas or gram in rotation with wheat or rice?',
        answer: 'Rhizobium bacteria living in the root nodules of legumes convert atmospheric nitrogen into soluble nitrogen compounds, naturally restoring soil fertility.',
        explanation: 'Cereal crops deplete soil nitrogen; rotating with legumes replenishes nitrogen without excessive chemical fertilisers.',
      },
      {
        id: 'c7-s1-pq3',
        question: 'Can plants with deep red or purple leaves carry out photosynthesis?',
        answer: 'Yes. Their leaves still contain green chlorophyll, which is simply masked by large amounts of red, brown, or purple pigments.',
        explanation: 'Photosynthesis occurs in these leaves just as it does in visibly green leaves.',
      },
    ],
  },

  'c8-math-ch1': {
    additionalTopics: [
      {
        id: 'c8-m1-t2',
        title: '1.2 Properties of Rational Numbers: Closure, Commutativity, Associativity & Distributivity',
        explanation: [
          'A rational number is any number expressible in the form p/q where p and q are integers and q ≠ 0. Every integer and fraction is a rational number (for example, −7 = −7/1 and 0 = 0/1).',
          'Closure Property: Rational numbers are closed under addition, subtraction, and multiplication. Under division, rational numbers are closed ONLY when we exclude zero as a divisor, because dividing by 0 is undefined.',
          'Commutative & Associative Properties hold for addition (a + b = b + a) and multiplication (a × b = b × a), but fail for subtraction and division. The Distributive Property — a(b + c) = ab + ac — allows factoring common fractions out of complex expressions to avoid tedious common denominators.',
        ],
        keyPoints: [
          'Rational numbers are closed under +, −, and × (and under ÷ excluding 0).',
          '0 is the Additive Identity (a + 0 = a); 1 is the Multiplicative Identity (a × 1 = a).',
          'Additive inverse of p/q is −p/q; Multiplicative inverse (reciprocal) of non-zero p/q is q/p.',
          'Zero has NO reciprocal because 1/0 is undefined; 1 and −1 are their own reciprocals.',
        ],
        examples: [
          {
            id: 'c8-m1-ex1',
            difficulty: 'Medium',
            question: 'Simplify (2/5) × (−3/7) − (1/14) − (3/7) × (3/5) using appropriate properties of rational numbers.',
            steps: [
              'Rearrange terms using commutativity so the two terms sharing 3/7 are adjacent: (2/5) × (−3/7) − (3/7) × (3/5) − 1/14.',
              'Factor out (−3/7) using the distributive property: (−3/7) × (2/5 + 3/5) − 1/14.',
              'Inside the bracket, 2/5 + 3/5 = 5/5 = 1, giving (−3/7) × 1 − 1/14 = −3/7 − 1/14.',
              'Convert −3/7 to −6/14: −6/14 − 1/14 = −7/14 = −1/2.',
            ],
            finalAnswer: '−1/2',
          },
        ],
      },
      {
        id: 'c8-m1-t3',
        title: '1.3 Representing Rational Numbers on a Number Line & Finding Numbers Between Two Rationals',
        explanation: [
          'Between any two distinct rational numbers, there exist infinitely many other rational numbers (this is called the density property of rational numbers). Unlike integers—where there is no integer strictly between 3 and 4—you can always insert as many rational numbers as you wish between any two fractions.',
          'Two standard methods find rational numbers between a and b: (1) Common Denominator Method — convert both fractions to equivalent fractions with a sufficiently large common denominator and list the numerators in between; (2) Mean Method — the average (a + b)/2 always lies strictly halfway between a and b.',
        ],
        keyPoints: [
          'Between any two rational numbers lie infinitely many rational numbers.',
          'Midpoint formula: (a + b)/2 lies strictly between a and b.',
          'To plot p/q on a number line, divide each unit interval into q equal parts and count p steps from 0 (right if positive, left if negative).',
        ],
        examples: [
          {
            id: 'c8-m1-ex2',
            difficulty: 'Easy',
            question: 'Find four rational numbers between −2/5 and 1/2.',
            steps: [
              'Find a common denominator of 5 and 2, such as 10: −2/5 = −4/10 and 1/2 = 5/10.',
              'Integers strictly between −4 and 5 include −3, −2, −1, 0, 1, 2, 3, 4.',
              'Choose any four fractions over 10, for example: −3/10, −1/10, 1/10, and 3/10.',
            ],
            finalAnswer: '−3/10, −1/10, 1/10, 3/10 (infinitely many valid answers exist).',
          },
        ],
      },
    ],
    additionalDefinitions: [
      { term: 'Multiplicative Inverse (Reciprocal)', meaning: 'For a non-zero rational number p/q, the number q/p whose product with p/q equals 1.' },
      { term: 'Density Property', meaning: 'The property that between any two distinct rational numbers there exist infinitely many other rational numbers.' },
    ],
    additionalPracticeQuestions: [
      {
        id: 'c8-m1-pq2',
        question: 'Which two rational numbers are equal to their own reciprocals?',
        answer: '1 and −1',
        explanation: '1 × 1 = 1 and (−1) × (−1) = 1, so each is its own multiplicative inverse.',
      },
      {
        id: 'c8-m1-pq3',
        question: 'Is 0.3 the multiplicative inverse of 3⅓? Justify your answer.',
        answer: 'Yes',
        explanation: '0.3 = 3/10 and 3⅓ = 10/3. Their product is (3/10) × (10/3) = 1.',
      },
    ],
  },

  'c8-sci-ch1': {
    additionalTopics: [
      {
        id: 'c8-s1-t2',
        title: '1.2 Kharif vs Rabi Crops & Basic Agricultural Practices',
        explanation: [
          'When plants of the same kind are cultivated on a large scale at one place, they form a crop. In India, diverse climatic conditions create two major cropping seasons: Kharif crops are sown in the rainy season (June to September)—such as paddy, maize, soyabean, groundnut, and cotton—while Rabi crops are grown in the winter season (October to March)—such as wheat, gram, pea, mustard, and linseed.',
          'Successful crop production follows seven sequential agricultural practices: (1) Preparation of soil (ploughing and levelling), (2) Sowing healthy seeds at proper depth and spacing, (3) Adding manure and fertilisers, (4) Irrigation, (5) Protecting crops from weeds, (6) Harvesting, and (7) Safe storage.',
          'Ploughing loosens the top few centimetres of soil so plant roots breathe easily, penetrate deeply, and benefit from earthworms and beneficial soil microbes that convert organic matter into humus.',
        ],
        keyPoints: [
          'Kharif (Monsoon, June–Sept): Paddy, maize, cotton, soyabean.',
          'Rabi (Winter, Oct–March): Wheat, gram, pea, mustard, linseed.',
          'A seed drill sows seeds uniformly at proper depth and spacing, preventing overcrowding and bird damage.',
        ],
      },
      {
        id: 'c8-s1-t3',
        title: '1.3 Manure vs Fertilisers, Modern Irrigation & Crop Protection',
        explanation: [
          'Continuous farming depletes soil minerals. Farmers replenish soil nutrients using organic manure (obtained from decomposed plant and animal waste) or chemical fertilisers (factory-made inorganic salts like urea, ammonium sulphate, superphosphate, and NPK). While fertilisers supply concentrated nitrogen, phosphorus, and potassium quickly, organic manure builds humus, improves water-holding capacity, and keeps soil porous and friendly to microbes.',
          'Modern water-saving irrigation methods prevent wastage in water-scarce regions: the Sprinkler System sprays water like rain through rotating nozzles and works well on uneven sandy land, while the Drip System delivers water drop by drop right at the root zone—ideal for fruit orchards and vegetables with almost zero evaporation loss.',
          'Undesirable plants growing naturally alongside crops are called weeds (such as Amaranthus and wild oat). Weeds compete with crops for sunlight, water, and nutrients and are removed manually with a khurpi, uprooted during tilling, or controlled carefully with weedicides like 2,4-D before flowering. Harvested grains must be sun-dried to remove moisture before storage in silos or granaries to prevent fungal and insect spoilage.',
        ],
        keyPoints: [
          'Drip irrigation delivers water directly to roots, minimizing evaporation and runoff.',
          'Manure adds humus and improves soil texture; fertilisers supply specific nutrients (N, P, K) but add no humus.',
          'Threshing separates grain from chaff; winnowing uses wind to blow away lighter chaff.',
        ],
      },
    ],
    additionalDefinitions: [
      { term: 'Weeds', meaning: 'Unwanted wild plants that grow naturally in a field and compete with crop plants for water, minerals, space, and sunlight.' },
      { term: 'Irrigation', meaning: 'The regular supply of water to crops at appropriate intervals depending on crop type, soil, and season.' },
      { term: 'Animal Husbandry', meaning: 'The scientific breeding, feeding, sheltering, and care of domesticated animals on a large scale for milk, eggs, meat, or wool.' },
    ],
    additionalTables: [
      {
        title: 'Key Differences: Organic Manure vs Chemical Fertilisers',
        headers: ['Feature', 'Manure', 'Fertiliser'],
        rows: [
          ['Origin', 'Natural organic substance from plant/animal decomposition', 'Manufactured inorganic salt in factories'],
          ['Humus Content', 'Adds abundant humus to soil', 'Does not provide any humus'],
          ['Nutrient Concentration', 'Relatively lower, balanced mix', 'Very rich in specific nutrients (N, P, K)'],
          ['Long-term Soil Health', 'Improves water retention and microbial life', 'Excessive use makes soil acidic/alkaline and pollutes water'],
        ],
      },
    ],
    additionalPracticeQuestions: [
      {
        id: 'c8-s1-pq2',
        question: 'What would happen if wheat (a Rabi crop) were sown in the Kharif season?',
        answer: 'Wheat would fail to grow well and could rot because it requires cool winter temperatures and moderate water, not the heavy monsoon rains and high heat of June–September.',
        explanation: 'Every crop is adapted to specific temperature, humidity, and water requirements.',
      },
      {
        id: 'c8-s1-pq3',
        question: 'Why must freshly harvested grains be dried thoroughly before storing them in granaries or gunny bags?',
        answer: 'Fresh grains contain high moisture that encourages the rapid growth of fungi, bacteria, and insect pests, spoiling the stored crop and destroying germination power.',
        explanation: 'Sun-drying lowers moisture content below safe storage thresholds.',
      },
    ],
  },

  'c9-math-ch1': {
    additionalTopics: [
      {
        id: 'c9-m1-t2',
        title: '1.2 Decimal Expansions of Real Numbers: Terminating, Recurring & Irrational',
        explanation: [
          'Every rational number p/q (in lowest terms, q > 0) produces one of exactly two types of decimal expansion when p is divided by q: either it terminates after a finite number of digits (e.g., 7/8 = 0.875) or it is non-terminating and repeating/recurring (e.g., 1/3 = 0.333... = 0.3̄, 1/7 = 0.142857̄).',
          'Conversely, every decimal that either terminates or eventually repeats a fixed block of digits can be rewritten exactly in the form p/q using algebra. By contrast, an irrational number (such as √2, √3, √5, or π) has a non-terminating, non-repeating decimal expansion that never settles into any repeating cycle.',
          'Together, all rational numbers and all irrational numbers make up the Real Number System (ℝ). Every real number corresponds to one unique point on the number line, and every point on the number line represents one unique real number.',
        ],
        keyPoints: [
          'Rational decimal ↔ Terminating OR Non-terminating recurring.',
          'Irrational decimal ↔ Non-terminating AND Non-recurring (e.g., 0.1010010001...).',
          'To convert x = 0.47̄ into p/q, multiply by powers of 10 to align repeating blocks and subtract.',
        ],
        examples: [
          {
            id: 'c9-m1-ex1',
            difficulty: 'Medium',
            question: 'Express 0.2353535... (i.e., 0.235̄ with 35 repeating) in the rational form p/q.',
            steps: [
              'Let x = 0.2353535...',
              'Multiply by 10 to move the non-repeating digit 2 left of the decimal: 10x = 2.353535... (Equation 1).',
              'Multiply Equation 1 by 100 (since 2 digits repeat): 1000x = 235.353535... (Equation 2).',
              'Subtract Equation 1 from Equation 2: 990x = 233 → x = 233/990.',
            ],
            finalAnswer: '233 / 990',
          },
        ],
      },
      {
        id: 'c9-m1-t3',
        title: '1.3 Rationalising the Denominator & Laws of Exponents for Real Numbers',
        explanation: [
          'When a fraction has an irrational square-root expression in its denominator (such as 1/√7 or 1/(√5 − √2)), arithmetic and comparison become much easier when we transform the denominator into a rational number—a process called rationalising the denominator.',
          'For a monomial denominator √a, multiply numerator and denominator by √a. For a binomial denominator (√a + √b) or (a − √b), multiply numerator and denominator by its conjugate (√a − √b) or (a + √b), using the algebraic identity (x + y)(x − y) = x² − y² to eliminate the square roots cleanly.',
          'The Laws of Exponents extend seamlessly to all positive real bases a > 0 and rational exponents p, q: a^p · a^q = a^(p+q), (a^p)^q = a^(pq), a^p / a^q = a^(p−q), and a^(m/n) = (ⁿ√a)^m.',
        ],
        keyPoints: [
          'Conjugate of (√a + √b) is (√a − √b); their product is (a − b), which is rational.',
          'a^0 = 1 and a^(−n) = 1 / a^n for all a > 0.',
          'Fractional exponent rule: a^(m/n) = (ⁿ√a)^m.',
        ],
        examples: [
          {
            id: 'c9-m1-ex2',
            difficulty: 'Medium',
            question: 'Rationalise the denominator of 6 / (√5 + √2) and simplify.',
            steps: [
              'The conjugate of (√5 + √2) is (√5 − √2).',
              'Multiply numerator and denominator by (√5 − √2): [6(√5 − √2)] / [(√5 + √2)(√5 − √2)].',
              'Use (a + b)(a − b) = a² − b² in the denominator: (√5)² − (√2)² = 5 − 2 = 3.',
              'Divide 6 by 3: 2(√5 − √2).',
            ],
            finalAnswer: '2(√5 − √2)',
          },
          {
            id: 'c9-m1-ex3',
            difficulty: 'Easy',
            question: 'Evaluate (32)^(2/5) + (125)^(−1/3).',
            steps: [
              'Write 32 as 2⁵: (2⁵)^(2/5) = 2^(5 × 2/5) = 2² = 4.',
              'Write 125 as 5³: (5³)^(−1/3) = 5^(−1) = 1/5 = 0.2.',
              'Add the two values: 4 + 1/5 = 21/5 = 4.2.',
            ],
            finalAnswer: '21/5 (or 4.2)',
          },
        ],
      },
    ],
    additionalDefinitions: [
      { term: 'Irrational Number', meaning: 'A real number that cannot be written as p/q for integers p, q (q ≠ 0); its decimal expansion is non-terminating and non-repeating.' },
      { term: 'Rationalising Factor', meaning: 'An expression that, when multiplied with a given irrational denominator, converts the denominator into a rational number.' },
    ],
    additionalPracticeQuestions: [
      {
        id: 'c9-m1-pq2',
        question: 'Is the sum of a non-zero rational number and an irrational number always irrational? Give an example.',
        answer: 'Yes, it is always irrational (for example, 3 + √2 is irrational).',
        explanation: 'If 3 + √2 were rational r, then √2 = r − 3 would be rational, contradicting that √2 is irrational.',
      },
      {
        id: 'c9-m1-pq3',
        question: 'Simplify (√3 + √7)².',
        answer: '10 + 2√21',
        explanation: 'Using (a + b)² = a² + 2ab + b²: (√3)² + 2(√3)(√7) + (√7)² = 3 + 2√21 + 7 = 10 + 2√21.',
      },
    ],
  },

  'c9-sci-ch8': {
    additionalTopics: [
      {
        id: 'c9-s8-t2',
        title: '7.2 Distance vs Displacement, Speed, Velocity & Acceleration',
        explanation: [
          'An object is in motion when its position changes with time relative to a chosen reference point (origin). Distance is the total actual path length travelled (a scalar quantity, always positive for a moving object), whereas Displacement is the shortest straight-line vector from initial position to final position (it can be positive, negative, or zero even when distance is non-zero—for example, completing one full lap around a circular track gives zero displacement).',
          'Speed is the rate of change of distance (v = s / t, SI unit m/s), while Velocity is speed in a specified direction (displacement divided by time). A body moving at constant speed around a circle still changes velocity continuously because its direction of motion changes at every instant.',
          'Acceleration (a) measures the rate of change of velocity per unit time: a = (v − u) / t (SI unit m/s²). When velocity increases in the direction of motion, acceleration is positive; when brakes slow a vehicle down, acceleration is negative (called retardation or deceleration).',
        ],
        keyPoints: [
          'Distance ≥ |Displacement| always; equality holds only for straight-line motion without reversing direction.',
          'Convert km/h to m/s by multiplying by 5/18 (e.g., 36 km/h = 10 m/s; 72 km/h = 20 m/s).',
          'Uniform circular motion is accelerated motion because velocity direction changes continuously.',
        ],
        examples: [
          {
            id: 'c9-s8-ex1',
            difficulty: 'Medium',
            question: 'A train starts from rest and attains a velocity of 72 km/h in 5 minutes under uniform acceleration. Find (a) the acceleration and (b) the distance travelled by the train.',
            steps: [
              'Convert to SI units: u = 0 m/s; v = 72 × (5/18) = 20 m/s; t = 5 × 60 = 300 s.',
              'Calculate acceleration: a = (v − u) / t = (20 − 0) / 300 = 1/15 m/s² ≈ 0.067 m/s².',
              'Use v² − u² = 2as: (20)² − 0 = 2 × (1/15) × s → 400 = (2/15)s → s = 3000 m = 3 km.',
            ],
            finalAnswer: '(a) a = 1/15 m/s² (0.067 m/s²); (b) s = 3 km (3000 m).',
          },
        ],
      },
      {
        id: 'c9-s8-t3',
        title: '7.3 Graphical Analysis & The Three Equations of Uniformly Accelerated Motion',
        explanation: [
          'Motion graphs translate algebraic equations into clear visual geometry. On a Distance–Time (s–t) graph, the slope gives speed: a horizontal line means the object is at rest, a straight inclined line indicates uniform speed, and a curved line shows non-uniform speed.',
          'On a Velocity–Time (v–t) graph, two quantities are read directly: (1) the slope of the line equals acceleration a, and (2) the area enclosed under the v–t graph between time t₁ and t₂ equals the magnitude of displacement (distance for one-way straight motion).',
          'Using the trapezium area under a straight-line v–t graph, we derive the three classic kinematic equations for constant acceleration: (1) v = u + at, (2) s = ut + ½at², and (3) v² − u² = 2as. Remember these equations apply ONLY when acceleration is constant.',
        ],
        keyPoints: [
          'Slope of s–t graph = Speed; Slope of v–t graph = Acceleration.',
          'Area under v–t graph = Displacement.',
          'Uniform circular motion speed: v = 2πr / T.',
        ],
        examples: [
          {
            id: 'c9-s8-ex2',
            difficulty: 'Medium',
            question: 'Brakes applied to a car produce an acceleration of −6 m/s² in the opposite direction of motion. If the car takes 2 s to stop, calculate the stopping distance.',
            steps: [
              'Given: a = −6 m/s², t = 2 s, final velocity v = 0 m/s.',
              'Find initial velocity u from v = u + at: 0 = u + (−6)(2) → u = 12 m/s.',
              'Find stopping distance s = ut + ½at² = (12)(2) + ½(−6)(2)² = 24 − 12 = 12 m.',
            ],
            finalAnswer: '12 m',
          },
        ],
      },
    ],
    additionalDefinitions: [
      { term: 'Displacement', meaning: 'The shortest straight-line distance from an object’s initial position to its final position, together with direction.' },
      { term: 'Uniform Circular Motion', meaning: 'Motion of an object along a circular path at constant speed (v = 2πr / T), where direction—and hence velocity—changes continuously.' },
    ],
    additionalTables: [
      {
        title: 'Distance vs Displacement',
        headers: ['Property', 'Distance', 'Displacement'],
        rows: [
          ['Definition', 'Actual path length travelled', 'Shortest straight-line vector from start to end'],
          ['Quantity Type', 'Scalar (magnitude only)', 'Vector (magnitude + direction)'],
          ['Zero / Negative Value?', 'Always positive for a moving body', 'Can be positive, negative, or zero'],
          ['Path Dependence', 'Depends on path taken', 'Depends only on initial and final positions'],
        ],
      },
    ],
    additionalPracticeQuestions: [
      {
        id: 'c9-s8-pq2',
        question: 'An athlete completes one round of a circular track of diameter 200 m in 40 s. What are the distance covered and displacement at the end of 2 minutes 20 seconds?',
        answer: 'Distance = 2200 m; Displacement = 200 m (equal to the diameter).',
        explanation: 'Total time = 140 s = 3.5 rounds. Distance = 3.5 × π × 200 = 3.5 × (22/7) × 200 = 2200 m. After 3.5 rounds, the athlete is diametrically opposite the starting point, so displacement = 200 m.',
      },
      {
        id: 'c9-s8-pq3',
        question: 'What does the odometer and speedometer of a car measure respectively?',
        answer: 'The odometer measures total distance travelled, while the speedometer measures instantaneous speed.',
        explanation: 'Both report scalar quantities; neither indicates the direction of travel.',
      },
    ],
  },

  'c10-math-ch1': {
    additionalTopics: [
      {
        id: 'c10-m1-t2',
        title: '1.2 Fundamental Theorem of Arithmetic & HCF–LCM Prime Factorisation',
        explanation: [
          'The Fundamental Theorem of Arithmetic states that every composite number greater than 1 can be expressed (factorised) as a product of prime numbers, and this factorisation is unique apart from the order in which the prime factors occur. For example, 140 = 2² × 5 × 7.',
          'This theorem provides a systematic way to compute HCF and LCM: write each integer as a product of prime powers. The HCF (Highest Common Factor) is the product of the SMALLEST power of each COMMON prime factor, whereas the LCM (Lowest Common Multiple) is the product of the GREATEST power of EVERY prime factor present in the numbers.',
          'For any TWO positive integers a and b, HCF(a, b) × LCM(a, b) = a × b. Note carefully: this identity holds strictly for two numbers and does NOT generally hold for three numbers (a, b, c)!',
        ],
        keyPoints: [
          'Every composite number has a unique prime factorisation.',
          'HCF = product of lowest powers of common primes; LCM = product of highest powers of all primes.',
          'For two positive integers: HCF(a, b) × LCM(a, b) = a × b.',
          'For 6^n or 4^n to end with the digit 0, its prime factorisation must contain BOTH 2 and 5.',
        ],
        examples: [
          {
            id: 'c10-m1-ex1',
            difficulty: 'Easy',
            question: 'Find the HCF and LCM of 96 and 404 by prime factorisation, and verify that HCF × LCM = product of the two numbers.',
            steps: [
              'Prime factorise both numbers: 96 = 2⁵ × 3 and 404 = 2² × 101.',
              'HCF(96, 404) = lowest power of common prime 2 = 2² = 4.',
              'LCM(96, 404) = 2⁵ × 3 × 101 = 32 × 303 = 9696.',
              'Verify: HCF × LCM = 4 × 9696 = 38,784; and 96 × 404 = 38,784 (Exact match).',
            ],
            finalAnswer: 'HCF = 4, LCM = 9696.',
          },
          {
            id: 'c10-m1-ex2',
            difficulty: 'Medium',
            question: 'Check whether 6^n can end with the digit 0 for any natural number n.',
            steps: [
              'Any number ending in 0 must be divisible by 10, so its prime factorisation must contain both 2 and 5.',
              'Factorise 6^n = (2 × 3)^n = 2^n × 3^n.',
              'By the uniqueness of the Fundamental Theorem of Arithmetic, 5 is never a prime factor of 6^n.',
            ],
            finalAnswer: 'No; 6^n can never end with the digit 0 for any natural number n.',
          },
        ],
      },
      {
        id: 'c10-m1-t3',
        title: '1.3 Proving Irrationality by Contradiction (√2, √3, √5 & Composite Forms)',
        explanation: [
          'A key theorem derived from prime factorisation states: if a prime number p divides a², then p must also divide a (where a is a positive integer). Using this lemma, we prove that √2, √3, √5, and in general √p (for any prime p) are irrational via Proof by Contradiction.',
          'To prove √3 is irrational: assume the opposite—that √3 = a/b where a and b are co-prime integers (HCF(a, b) = 1, b ≠ 0). Squaring gives 3b² = a², so 3 divides a², hence 3 divides a. Writing a = 3c yields 3b² = 9c² → b² = 3c², so 3 also divides b. This means a and b share a common factor 3, contradicting our assumption that they were co-prime! Therefore, √3 must be irrational.',
          'To prove expressions like 3 + 2√5 are irrational (given √5 is irrational), assume 3 + 2√5 = p/q and isolate √5 = (p − 3q)/(2q). The right-hand side is rational, contradicting the known irrationality of √5.',
        ],
        keyPoints: [
          'Key Lemma: If prime p divides a², then p divides a.',
          'Proof by Contradiction assumes rationality in lowest (co-prime) terms and derives a common prime factor.',
          'For composite expressions like 5 − √3, isolate the square root on one side to obtain a quick contradiction.',
        ],
      },
    ],
    additionalDefinitions: [
      { term: 'Co-prime Integers', meaning: 'Two integers whose Highest Common Factor (HCF) is 1 (they share no common prime factor).' },
      { term: 'Composite Number', meaning: 'A positive integer greater than 1 that has at least one divisor other than 1 and itself.' },
    ],
    additionalPracticeQuestions: [
      {
        id: 'c10-m1-pq2',
        question: 'Explain why 7 × 11 × 13 + 13 is a composite number.',
        answer: 'Factoring out 13 gives 13 × (7 × 11 + 1) = 13 × 78 = 13 × 2 × 3 × 13, which has more than two factors.',
        explanation: 'Because it is expressed as a product of integers greater than 1, it is composite.',
      },
      {
        id: 'c10-m1-pq3',
        question: 'Three bells toll at intervals of 12, 15, and 18 minutes. If they toll together at 8:00 AM, when will they next toll together?',
        answer: '11:00 AM',
        explanation: 'LCM(12, 15, 18) = 2² × 3² × 5 = 180 minutes = 3 hours. 8:00 AM + 3 hours = 11:00 AM.',
      },
    ],
  },

  'c10-sci-ch1': {
    additionalTopics: [
      {
        id: 'c10-s1-t2',
        title: '1.2 Balancing Chemical Equations & Law of Conservation of Mass',
        explanation: [
          'A chemical reaction is identified by observable changes such as change in state, change in colour, evolution of a gas, or change in temperature. Representing reactants on the left and products on the right using chemical formulas produces a chemical equation.',
          'According to the Law of Conservation of Mass, atoms are neither created nor destroyed during a chemical reaction—the total number of atoms of each element must be identical on both sides. We balance skeletal equations using the hit-and-trial method by adjusting stoichiometric coefficients in front of formulas (never altering subscripts inside formulas!).',
          'Adding physical state symbols—(s) solid, (l) liquid, (g) gas, and (aq) aqueous solution in water—along with reaction conditions (heat Δ, sunlight, catalyst) above the arrow makes a chemical equation fully informative.',
        ],
        keyPoints: [
          'Balance the compound with the largest number of atoms first, leaving free elements (like Fe or O₂) for last.',
          'Example balanced equation: 3Fe(s) + 4H₂O(g) → Fe₃O₄(s) + 4H₂(g).',
          'Exothermic reactions release heat (respiration, burning natural gas, slaking of lime); Endothermic reactions absorb heat (thermal decomposition of CaCO₃).',
        ],
        examples: [
          {
            id: 'c10-s1-ex1',
            difficulty: 'Easy',
            question: 'Write a balanced chemical equation with state symbols for heating lead nitrate crystals and state the colour of the fumes evolved.',
            steps: [
              'Skeletal reaction: Pb(NO₃)₂(s) —(Heat)→ PbO(s) + NO₂(g) + O₂(g).',
              'Balance nitrogen and oxygen atoms by placing 2 before Pb(NO₃)₂, 2 before PbO, and 4 before NO₂.',
              'Check counts: Pb = 2, N = 4, O = 12 on both sides. Nitrogen dioxide (NO₂) forms distinctive reddish-brown fumes.',
            ],
            finalAnswer: '2Pb(NO₃)₂(s) —(Heat)→ 2PbO(s) + 4NO₂(g) + O₂(g); reddish-brown fumes of NO₂ are evolved.',
          },
        ],
      },
      {
        id: 'c10-s1-t3',
        title: '1.3 Displacement, Double Displacement, Corrosion & Rancidity',
        explanation: [
          'In a Displacement Reaction, a more reactive element displaces a less reactive element from its salt solution. For example, dipping a clean iron nail into blue copper sulphate solution produces light-green ferrous sulphate and coats the nail with reddish-brown copper: Fe(s) + CuSO₄(aq) → FeSO₄(aq) + Cu(s).',
          'In a Double Displacement Reaction, two ionic compounds exchange ions in aqueous solution—often forming an insoluble precipitate. Mixing aqueous sodium sulphate and barium chloride instantly forms a white precipitate of barium sulphate: Na₂SO₄(aq) + BaCl₂(aq) → BaSO₄(s)↓ + 2NaCl(aq).',
          'Two everyday effects of slow oxidation are Corrosion and Rancidity. Corrosion occurs when metals are attacked by moisture, oxygen, or acids—such as reddish-brown rusting of iron (Fe₂O₃·xH₂O), blackening of silver (Ag₂S), and green coating on copper (basic copper carbonate). Rancidity is the aerial oxidation of fats and oils in food, producing bad smell and taste; it is prevented by adding antioxidants, storing food in airtight containers, refrigeration, or flushing snack bags with inert nitrogen gas (N₂).',
        ],
        keyPoints: [
          'Thermite reaction (Fe₂O₃ + 2Al → 2Fe + Al₂O₃ + Heat) is a displacement & redox reaction used to join railway tracks.',
          'Corrosion examples: Iron → brown rust; Silver → black Ag₂S; Copper → green coating.',
          'Rancidity prevention: Nitrogen flushing, airtight containers, antioxidants, refrigeration.',
        ],
      },
    ],
    additionalDefinitions: [
      { term: 'Corrosion', meaning: 'The gradual degradation of a metal surface due to chemical attack by surrounding moisture, air, or acids.' },
      { term: 'Rancidity', meaning: 'The oxidation of oils and fats present in food items, resulting in an unpleasant odour and taste.' },
      { term: 'Exothermic Reaction', meaning: 'A chemical reaction that releases thermal energy into the surroundings along with product formation.' },
    ],
    additionalTables: [
      {
        title: 'Summary of Five Reaction Types',
        headers: ['Reaction Type', 'General Pattern', 'Standard Example'],
        rows: [
          ['Combination', 'A + B → AB', 'CaO(s) + H₂O(l) → Ca(OH)₂(aq) + Heat'],
          ['Decomposition', 'AB → A + B', 'CaCO₃(s) —(Δ)→ CaO(s) + CO₂(g)'],
          ['Displacement', 'A + BC → AC + B', 'Zn(s) + CuSO₄(aq) → ZnSO₄(aq) + Cu(s)'],
          ['Double Displacement', 'AB + CD → AD + CB', 'Pb(NO₃)₂(aq) + 2KI(aq) → PbI₂(s)↓ + 2KNO₃(aq)'],
          ['Redox', 'Oxidation + Reduction', 'MnO₂ + 4HCl → MnCl₂ + 2H₂O + Cl₂'],
        ],
      },
    ],
    additionalPracticeQuestions: [
      {
        id: 'c10-s1-pq2',
        question: 'Why is respiration considered an exothermic reaction?',
        answer: 'During cellular respiration, glucose combines with oxygen in cells to produce carbon dioxide, water, and a large release of energy needed for life processes.',
        explanation: 'C₆H₁₂O₆(aq) + 6O₂(aq) → 6CO₂(aq) + 6H₂O(l) + Energy.',
      },
      {
        id: 'c10-s1-pq3',
        question: 'Why are silver chloride and silver bromide stored in dark-coloured bottles?',
        answer: 'They undergo photolytic decomposition in sunlight (2AgCl → 2Ag + Cl₂), turning grey silver metal; dark bottles block light and prevent decomposition.',
        explanation: 'This light-sensitive decomposition reaction was historically used in black-and-white photography.',
      },
    ],
  },

  'c11-phy-ch1': {
    additionalTopics: [
      {
        id: 'c11-p1-t2',
        title: '1.2 Rules for Significant Figures & Rounding Off in Calculations',
        explanation: [
          'Every physical measurement has finite precision set by the least count of the measuring instrument. Significant figures consist of all reliably known digits plus the first uncertain (estimated) digit. Knowing how many digits are significant prevents reporting false precision in laboratory calculations.',
          'Core rules: (1) All non-zero digits are significant. (2) Zeros trapped between non-zero digits are significant (e.g., 2.005 has 4). (3) Leading zeros in numbers less than 1 are NEVER significant (0.00230 has 3). (4) Trailing zeros in a number with a decimal point ARE significant (4.700 has 4), whereas trailing zeros in an integer without a decimal point are ambiguous unless written in scientific notation (4.70 × 10³ clearly has 3).',
          'Arithmetic rules: In Addition/Subtraction, retain as many DECIMAL PLACES as the measurement with the FEWEST decimal places. In Multiplication/Division, retain as many SIGNIFICANT FIGURES as the measurement with the FEWEST significant figures.',
        ],
        keyPoints: [
          'Scientific notation a × 10^b removes all ambiguity about trailing zeros.',
          'Addition/Subtraction → fewest decimal places; Multiplication/Division → fewest significant figures.',
          'Exact numbers (like 2 in circumference 2πr) have infinite significant figures and do not limit precision.',
        ],
        examples: [
          {
            id: 'c11-p1-ex1',
            difficulty: 'Medium',
            question: 'A metal plate has length 4.234 m and breadth 1.005 m. Calculate its area rounded to the correct number of significant figures.',
            steps: [
              'Both 4.234 m and 1.005 m have 4 significant figures.',
              'Raw product: Area = 4.234 × 1.005 = 4.25517 m².',
              'Round to 4 significant figures: 4.255 m².',
            ],
            finalAnswer: '4.255 m²',
          },
        ],
      },
      {
        id: 'c11-p1-t3',
        title: '1.3 Dimensional Analysis: Applications & Limitations',
        explanation: [
          'Every derived physical quantity can be written in terms of powers of the fundamental dimensions Mass [M], Length [L], Time [T], Current [A], and Temperature [K]. For example, Momentum = [M L T⁻¹], Force = [M L T⁻²], Work/Energy = [M L² T⁻²], Power = [M L² T⁻³], and Planck’s constant h = E/ν = [M L² T⁻¹].',
          'Dimensional analysis has three major applications: (1) Checking dimensional consistency of an equation using the Principle of Homogeneity (every added or equated term must share identical dimensions), (2) Converting a physical quantity from one unit system to another (e.g., Joules to Ergs: 1 J = 10⁷ erg), and (3) Deducing a possible power-law relation among physical quantities (such as T ∝ √(l/g) for a simple pendulum).',
          'Important limitations: Dimensional analysis cannot determine dimensionless numerical constants (like ½ or 2π), cannot distinguish between scalar and vector quantities, fails for trigonometric, exponential, or logarithmic functions (their arguments must be dimensionless), and cannot handle equations involving sums of multiple terms.',
        ],
        keyPoints: [
          'Dimensionless constants (π, ½, 2) cannot be found by dimensional analysis.',
          'Arguments of sin(θ), cos(θ), e^x, and log(x) are always dimensionless [M⁰ L⁰ T⁰].',
          'Dimensionally correct equations may still be physically wrong (e.g., s = ut + 3at²), but a dimensionally wrong equation is ALWAYS physically false.',
        ],
        examples: [
          {
            id: 'c11-p1-ex2',
            difficulty: 'Challenging',
            question: 'Assuming the time period T of a simple pendulum depends on bob mass m, string length l, and gravitational acceleration g, derive the dimensional relation for T.',
            steps: [
              'Let T = k · m^a · l^b · g^c where k is a dimensionless constant.',
              'Write dimensions on both sides: [M⁰ L⁰ T¹] = [M]^a [L]^b [L T⁻²]^c = [M^a L^(b+c) T^(−2c)].',
              'Equate exponents: a = 0; −2c = 1 → c = −1/2; b + c = 0 → b = +1/2.',
              'Thus T = k √(l / g) (experimentally k = 2π).',
            ],
            finalAnswer: 'T = k √(l / g)',
          },
        ],
      },
    ],
    additionalDefinitions: [
      { term: 'Principle of Homogeneity', meaning: 'Every term on both sides of a physically valid equation must possess the exact same dimensional formula.' },
      { term: 'Plane Angle (Radian) & Solid Angle (Steradian)', meaning: 'Two dimensionless supplementary SI units: dθ = ds/r (rad) and dΩ = dA/r² (sr).' },
    ],
    additionalPracticeQuestions: [
      {
        id: 'c11-p1-pq2',
        question: 'Check whether the equation ½mv² = mgh is dimensionally consistent.',
        answer: 'Yes, both sides have dimensions [M L² T⁻²].',
        explanation: 'LHS: [M][L T⁻¹]² = [M L² T⁻²]. RHS: [M][L T⁻²][L] = [M L² T⁻²].',
      },
      {
        id: 'c11-p1-pq3',
        question: 'Name two pairs of physical quantities that share identical dimensional formulas.',
        answer: '(1) Work, Energy, and Torque: [M L² T⁻²]; (2) Pressure, Stress, and Young’s Modulus: [M L⁻¹ T⁻²].',
        explanation: 'Impulse and Linear Momentum ([M L T⁻¹]) is another classic pair.',
      },
    ],
  },

  'c11-acc-ch1': {
    additionalTopics: [
      {
        id: 'c11-ac1-t2',
        title: '1.2 Users of Accounting Information & Qualitative Characteristics',
        explanation: [
          'Accounting acts as the language of business, communicating financial performance and position to both Internal Users (owners, management, and employees who make day-to-day operational and expansion decisions) and External Users (banks/lenders evaluating loan safety, investors assessing profitability, tax authorities checking GST/income tax compliance, and creditors verifying payment capacity).',
          'For financial statements to be trustworthy, accounting information must satisfy four qualitative characteristics: (1) Reliability (verifiable against source vouchers and free from bias), (2) Relevance (timely and useful for economic decisions), (3) Understandability (clearly classified and presented), and (4) Comparability (consistent policies across years and across similar firms).',
        ],
        keyPoints: [
          'Internal users: Management, Owners. External users: Investors, Creditors, Banks, Government/Tax authorities.',
          'Four qualitative attributes: Reliability, Relevance, Understandability, Comparability.',
          'Book-keeping is the routine clerical recording of transactions; Accounting also includes summarizing, analyzing, and interpreting results.',
        ],
      },
      {
        id: 'c11-ac1-t3',
        title: '1.3 Essential Accounting Terminology & Applying the Accounting Equation',
        explanation: [
          'Core balance-sheet terms: Assets are economic resources owned by the business (Non-current assets like machinery/buildings are held long-term; Current assets like cash, stock, and debtors convert to cash within one year). Liabilities are external obligations owed to outsiders (bank loans, creditors). Capital is the owner’s residual claim (Capital = Assets − Liabilities).',
          'Every business transaction leaves the Accounting Equation (Assets = Liabilities + Capital) in exact balance. Revenue (e.g., sales, commission received) increases Capital; Expenses (e.g., rent, salary) and Drawings (cash/goods withdrawn by owner for personal use) decrease Capital.',
        ],
        keyPoints: [
          'Voucher: Documentary evidence supporting a business transaction (cash memo, invoice, receipt).',
          'Capital Expenditure acquires long-term assets; Revenue Expenditure covers recurring operating costs.',
          'Drawings reduce Capital and Cash/Stock simultaneously—never recorded as a business expense.',
        ],
        examples: [
          {
            id: 'c11-ac1-ex1',
            difficulty: 'Medium',
            question: 'Show the effect of these three transactions on the Accounting Equation: (1) Started business with cash ₹1,00,000; (2) Purchased goods on credit ₹30,000; (3) Sold goods costing ₹20,000 for ₹26,000 cash.',
            steps: [
              '(1) Cash (+1,00,000) = Liabilities (0) + Capital (+1,00,000).',
              '(2) Cash (1,00,000) + Stock (+30,000) = Creditors (+30,000) + Capital (1,00,000). Total Assets = ₹1,30,000.',
              '(3) Cash (+26,000 → 1,26,000) + Stock (−20,000 → 10,000) = Creditors (30,000) + Capital (+6,000 profit → 1,06,000).',
              'Verify: Total Assets = 1,26,000 + 10,000 = ₹1,36,000; Liabilities + Capital = 30,000 + 1,06,000 = ₹1,36,000.',
            ],
            finalAnswer: 'Cash ₹1,26,000 + Stock ₹10,000 = Creditors ₹30,000 + Capital ₹1,06,000 (₹1,36,000 on both sides).',
          },
        ],
      },
    ],
    additionalDefinitions: [
      { term: 'Drawings', meaning: 'Cash or goods withdrawn by the proprietor from the business for personal use, reducing owner’s capital.' },
      { term: 'Voucher', meaning: 'A written source document (such as an invoice, bill, or receipt) providing objective evidence of a financial transaction.' },
    ],
    additionalPracticeQuestions: [
      {
        id: 'c11-ac1-pq2',
        question: 'Distinguish between Current Assets and Non-Current (Fixed) Assets with one example each.',
        answer: 'Current assets are expected to be converted into cash within one operating year (e.g., Inventory, Debtors), whereas Non-current assets are held for long-term business use (e.g., Machinery, Building).',
        explanation: 'Liquidity timeframe (12 months) is the primary basis of classification.',
      },
    ],
  },

  'c12-phy-ch1': {
    additionalTopics: [
      {
        id: 'c12-p1-t2',
        title: '1.2 Electric Field Lines & Electric Dipole in Axial, Equatorial & Uniform Fields',
        explanation: [
          'An electric field E at any point is the electrostatic force experienced per unit positive test charge placed at that point: E = F / q₀ (SI unit N/C or V/m). Electric field lines originate perpendicularly on positive charges, terminate on negative charges, never form closed loops (because electrostatic fields are conservative), and never intersect each other (otherwise a single point would have two distinct field directions).',
          'An electric dipole consists of two equal and opposite charges +q and −q separated by a small distance 2a, characterized by dipole moment p = q(2a) pointing from −q to +q. At a far point (r >> a) along the dipole axis, E_axial = (1/4πε₀)(2p/r³) along p; on the equatorial bisector, E_eq = (1/4πε₀)(p/r³) opposite to p.',
          'When placed in a uniform electric field E, the net translational force on a dipole is zero, but it experiences a restoring torque τ = p × E (magnitude τ = pE sin θ) tending to align p with E. Equilibrium is stable at θ = 0° and unstable at θ = 180°.',
        ],
        keyPoints: [
          'Field lines never cross and never form closed loops in electrostatics.',
          'Short dipole ratio: |E_axial| = 2 |E_equatorial| at the same distance r >> a.',
          'Torque on dipole τ = pE sin θ is maximum at θ = 90° and zero at θ = 0° or 180°.',
        ],
        examples: [
          {
            id: 'c12-p1-ex1',
            difficulty: 'Medium',
            question: 'An electric dipole with dipole moment 4 × 10⁻⁹ C·m is aligned at 30° with the direction of a uniform electric field of magnitude 5 × 10⁴ N/C. Calculate the magnitude of the torque acting on the dipole.',
            steps: [
              'Given: p = 4 × 10⁻⁹ C·m, E = 5 × 10⁴ N/C, θ = 30°.',
              'Formula: τ = p E sin θ.',
              'Substitute: τ = (4 × 10⁻⁹) × (5 × 10⁴) × sin 30° = (20 × 10⁻⁵) × 0.5 = 10⁻⁴ N·m.',
            ],
            finalAnswer: '10⁻⁴ N·m',
          },
        ],
      },
      {
        id: 'c12-p1-t3',
        title: '1.3 Gauss’s Law & Three Symmetric Field Applications',
        explanation: [
          'Gauss’s Law connects total electric flux emerging from any closed Gaussian surface to the net charge enclosed inside it: Φ = ∮ E · dA = q_enclosed / ε₀. Charges located outside the closed surface contribute zero net flux (every field line entering also exits).',
          'For symmetric charge distributions, choosing a Gaussian surface matching the symmetry makes finding E effortless: (1) Infinitely long straight wire of linear charge density λ (cylindrical Gaussian surface): E = λ / (2πε₀r); (2) Infinite plane sheet of surface charge density σ (pillbox surface): E = σ / (2ε₀), completely independent of distance r; (3) Thin spherical shell of total charge Q and radius R: E_outside = (1/4πε₀)(Q/r²) as if all charge were concentrated at the centre, while E_inside = 0 everywhere inside the cavity (electrostatic shielding).',
        ],
        keyPoints: [
          'Line charge: E = λ / (2πε₀r) ∝ 1/r.',
          'Infinite sheet: E = σ / (2ε₀) (uniform, independent of distance r).',
          'Spherical shell: E = 0 inside (r < R); E = kQ/r² outside (r > R).',
        ],
        examples: [
          {
            id: 'c12-p1-ex2',
            difficulty: 'Medium',
            question: 'A point charge of +2.0 μC is located at the centre of a cubic Gaussian surface of edge 9.0 cm. What is the net electric flux through the entire cube, and through one face?',
            steps: [
              'By Gauss’s Law, total flux depends only on enclosed charge, not on cube size: Φ_total = q / ε₀.',
              'Φ_total = (2.0 × 10⁻⁶) / (8.854 × 10⁻¹²) ≈ 2.26 × 10⁵ N·m²/C.',
              'By symmetry, all 6 square faces receive equal flux: Φ_face = Φ_total / 6 ≈ 3.77 × 10⁴ N·m²/C.',
            ],
            finalAnswer: 'Total flux = 2.26 × 10⁵ N·m²/C; Flux per face = 3.77 × 10⁴ N·m²/C.',
          },
        ],
      },
    ],
    additionalDefinitions: [
      { term: 'Electric Flux (Φ_E)', meaning: 'A scalar measure of the total number of electric field lines crossing a surface normally: Φ_E = E · A = EA cos θ (SI unit N·m²/C).' },
      { term: 'Electrostatic Shielding', meaning: 'The phenomenon where the electric field inside a hollow conductor cavity vanishes, protecting sensitive instruments from external electric fields.' },
    ],
    additionalPracticeQuestions: [
      {
        id: 'c12-p1-pq2',
        question: 'Two infinite parallel sheets carry equal and opposite uniform surface charge densities +σ and −σ. Find the electric field (a) between the sheets and (b) outside the sheets.',
        answer: '(a) Between the sheets: E = σ / ε₀; (b) Outside the sheets: E = 0.',
        explanation: 'Between the sheets, both fields point from +σ toward −σ and add (σ/2ε₀ + σ/2ε₀ = σ/ε₀); outside, they point in opposite directions and cancel.',
      },
    ],
  },

  'c12-eco-ch1': {
    additionalTopics: [
      {
        id: 'c12-ec2-t2',
        title: '2.2 Three Methods of Measuring National Income & Avoiding Double Counting',
        explanation: [
          'An economy’s national output can be measured from three equivalent perspectives—all yielding the exact same National Income (NNP_FC) when calculated accurately:',
          '(1) Value Added (Product) Method: Sums Gross Value Added at Market Price (GVA_MP = Value of Output − Intermediate Consumption) across Primary, Secondary, and Tertiary sectors to obtain GDP_MP. Counting only value added at each production stage (or only final goods) eliminates the problem of double counting.',
          '(2) Income Method: Sums all factor incomes earned within the domestic territory—Compensation of Employees (COE), Operating Surplus (Rent + Royalty + Interest + Profit), and Mixed Income of Self-Employed—to obtain NDP_FC (Domestic Income). Adding NFIA yields NNP_FC.',
          '(3) Expenditure Method: Sums final spending on domestic output—Private Final Consumption (C) + Government Final Consumption (G) + Gross Domestic Capital Formation (I = Gross Fixed Capital Formation + Change in Stock) + Net Exports (X − M)—to get GDP_MP.',
        ],
        keyPoints: [
          'Product Method gives GDP_MP; Income Method gives NDP_FC; Expenditure Method gives GDP_MP.',
          'Exclude transfer incomes (pensions, scholarships), sale of second-hand goods (brokerage/commission IS included), and illegal/windfall gains.',
          'Stock variable (measured at a point in time, e.g., Wealth, Capital) vs Flow variable (measured over a period, e.g., Income, Investment).',
        ],
        examples: [
          {
            id: 'c12-ec2-ex1',
            difficulty: 'Medium',
            question: 'Calculate National Income (NNP_FC) by the Income Method given: Compensation of Employees = ₹1,200 Cr, Rent = ₹250 Cr, Interest = ₹180 Cr, Profit = ₹370 Cr, Mixed Income = ₹400 Cr, NFIA = −₹40 Cr.',
            steps: [
              'Operating Surplus = Rent + Interest + Profit = 250 + 180 + 370 = ₹800 Cr.',
              'Domestic Income (NDP_FC) = COE + Operating Surplus + Mixed Income = 1200 + 800 + 400 = ₹2,400 Cr.',
              'National Income (NNP_FC) = NDP_FC + NFIA = 2400 + (−40) = ₹2,360 Cr.',
            ],
            finalAnswer: '₹2,360 Crore',
          },
        ],
      },
      {
        id: 'c12-ec2-t3',
        title: '2.3 Real GDP vs Nominal GDP, GDP Deflator & Limitations of GDP as a Welfare Index',
        explanation: [
          'Nominal GDP values current-year output at current-year market prices, so it can rise purely due to inflation even if physical production did not grow. Real GDP values current-year output at constant base-year prices, making Real GDP a far more reliable indicator of true economic growth.',
          'The GDP Deflator = (Nominal GDP / Real GDP) × 100 tracks economy-wide price inflation. However, even Real GDP has four important limitations as a measure of human welfare: (1) Distribution of GDP (growth may concentrate among a few while inequality widens), (2) Non-monetary exchanges (domestic caregiving and unpaid work are excluded), (3) Composition of GDP (weapons or tobacco raise GDP without improving well-being), and (4) Externalities (industrial pollution harms health and ecosystems without being deducted from GDP).',
        ],
        keyPoints: [
          'Real GDP = (Nominal GDP / Price Index) × 100.',
          'Four GDP welfare limitations: Distribution, Non-monetary activities, Composition, and Externalities.',
        ],
      },
    ],
    additionalDefinitions: [
      { term: 'Externalities', meaning: 'Unintended positive or negative side effects of an economic activity on third parties for which no market payment or penalty occurs (e.g., factory pollution).' },
      { term: 'Real GDP', meaning: 'The monetary value of all final goods and services produced within a country’s domestic territory in a year, valued at constant base-year prices.' },
    ],
    additionalPracticeQuestions: [
      {
        id: 'c12-ec2-pq2',
        question: 'If Nominal GDP is ₹6,600 Cr and the GDP Deflator is 110, calculate Real GDP.',
        answer: '₹6,000 Cr',
        explanation: 'Real GDP = (Nominal GDP / GDP Deflator) × 100 = (6600 / 110) × 100 = ₹6,000 Cr.',
      },
    ],
  },
};
