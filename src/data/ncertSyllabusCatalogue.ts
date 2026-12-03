import {
  ChapterData,
  ClassNumber,
  DefinitionItem,
  FormulaItem,
  PracticeQuestionItem,
  StudyTable,
  TopicSection,
} from '../types/study';
import { CHAPTER_SUPPLEMENTS, type ChapterSupplement } from './deepChapterSupplements';
import { RICH_CHAPTER_SUPPLEMENTS } from './richChapterSupplements';
import { RICH_BLUEPRINT_CHAPTERS } from './richBlueprintChapters';

interface SyllabusBlueprint {
  classNum: ClassNumber;
  subjectId: string;
  bookTitle: string;
  edition: string;
  sourceUrl: string;
  chapters: {
    num: number;
    title: string;
    keyThemes: string[];
    coreFormulaOrRule?: { name: string; expression: string; symbols: string };
    keyTerm?: { term: string; meaning: string };
    solvedProblem?: {
      question: string;
      steps: string[];
      finalAnswer: string;
    };
  }[];
}

export const COMPLETE_NCERT_SYLLABUS_BLUEPRINTS: SyllabusBlueprint[] = [
  // =========================================================================
  // CLASS 6 COMPLETE NCERT 2024-25 SYLLABUS
  // =========================================================================
  {
    classNum: 6,
    subjectId: 'science',
    bookTitle: 'Curiosity — Textbook of Science for Grade 6 (NCERT 2024–25)',
    edition: 'NCERT 2024–25 (Curiosity)',
    sourceUrl: 'https://ncert.nic.in/textbook.php',
    chapters: [
      {
        num: 1,
        title: 'Mindful Eating: A Path to a Healthy Body',
        keyThemes: ['Components of Food', 'Biochemical Tests for Starch, Protein & Fats', 'Vitamins, Minerals & Deficiency Diseases', 'Millets (Shree Anna) & Food Miles'],
      },
      {
        num: 2,
        title: 'Diversity in the Living World',
        keyThemes: ['Biodiversity of Plants and Animals', 'Leaf Venation (Reticulate vs Parallel) & Root Systems (Taproot vs Fibrous)', 'Monocotyledons vs Dicotyledons', 'Terrestrial and Aquatic Habitats & Adaptations'],
        coreFormulaOrRule: {
          name: 'Plant Leaf-Root Correlation Rule',
          expression: 'Reticulate Venation ↔ Taproot System (Dicots) | Parallel Venation ↔ Fibrous Root (Monocots)',
          symbols: 'Structural correlation in flowering plants',
        },
        keyTerm: {
          term: 'Adaptation',
          meaning: 'Specific structural, physiological, or behavioural features that enable a plant or animal to survive and reproduce successfully in its natural habitat.',
        },
        solvedProblem: {
          question: 'A student observes a grass plant with parallel leaf venation and a mango sapling with reticulate leaf venation. Predict the type of root system each plant possesses without uprooting them.',
          steps: [
            'Recall the botanical correlation between leaf venation and root systems in flowering plants.',
            'Plants with parallel venation (monocots like grass, wheat, maize) possess a fibrous root system.',
            'Plants with reticulate (net-like) venation (dicots like mango, chickpea, hibiscus) possess a taproot system.',
          ],
          finalAnswer: 'Grass has a fibrous root system; Mango sapling has a taproot system.',
        },
      },
      {
        num: 3,
        title: 'The Wonderful World of Science & Scientific Inquiry',
        keyThemes: ['Curiosity and Observation in Daily Life', 'Steps of the Scientific Method', 'Formulating Hypotheses and Testing Predictions', 'Controlled Variables in Experiments'],
        coreFormulaOrRule: {
          name: 'Scientific Inquiry Cycle',
          expression: 'Observation → Question → Hypothesis → Experiment → Analysis → Conclusion',
          symbols: 'Evidence-based method of scientific investigation',
        },
      },
      {
        num: 4,
        title: 'Exploring Magnets',
        keyThemes: ['Magnetic vs Non-Magnetic Materials', 'North and South Poles of a Magnet', 'Finding Directions with a Freely Suspended Magnet (Magnetic Compass)', 'Attraction and Repulsion Between Magnetic Poles'],
        coreFormulaOrRule: {
          name: 'Fundamental Law of Magnetic Poles',
          expression: 'Like Poles Repel (N–N, S–S) | Unlike Poles Attract (N–S)',
          symbols: 'Magnetic poles always exist in North-South pairs (no isolated magnetic monopoles)',
        },
        keyTerm: {
          term: 'Magnetic Materials',
          meaning: 'Materials that are attracted towards a magnet, such as Iron, Nickel, and Cobalt.',
        },
        solvedProblem: {
          question: 'You are given two identical metal bars A and B, one of which is a permanent magnet and the other an unmagnetised iron bar. How do you identify for sure which bar is the magnet using another magnet?',
          steps: [
            'Attraction can occur both between unlike poles of two magnets AND between a magnet and an unmagnetised iron bar.',
            'Bring both ends of Bar A and Bar B near both poles of the known test magnet.',
            'The bar that shows REPULSION at one of its ends is definitely the permanent magnet (Repulsion is the surest test of magnetism).',
          ],
          finalAnswer: 'The bar that exhibits repulsion with one pole of the test magnet is the permanent magnet.',
        },
      },
      {
        num: 5,
        title: 'Measurement of Length and Motion',
        keyThemes: ['Need for Standard Units of Measurement (SI Unit: Metre)', 'Correct Use of a Scale & Avoiding Parallax Error', 'Measuring Curved Lines with a Thread', 'Reference Point, Rest vs Motion, Linear, Circular & Oscillatory Motion'],
        coreFormulaOrRule: {
          name: 'Metric Length Conversions & Zero-Error Correction',
          expression: '1 km = 1000 m,  1 m = 100 cm,  1 cm = 10 mm  |  True Length = Final Reading - Initial Reading',
          symbols: 'Used when the zero end of a ruler is worn out or broken',
        },
        solvedProblem: {
          question: 'While measuring a pencil with a scale whose 0 cm mark is broken, the left end of the pencil is placed at the 2.0 cm mark and the tip reaches the 14.6 cm mark. Find the actual length of the pencil in cm and mm.',
          steps: [
            'Initial reading x₁ = 2.0 cm; Final reading x₂ = 14.6 cm.',
            'Actual length = x₂ - x₁ = 14.6 cm - 2.0 cm = 12.6 cm.',
            'Convert to millimetres: 12.6 × 10 mm = 126 mm.',
          ],
          finalAnswer: '12.6 cm (or 126 mm)',
        },
      },
      {
        num: 6,
        title: 'Materials Around Us',
        keyThemes: ['Classification of Objects by Properties', 'Lustre, Hardness, Solubility in Water', 'Transparent, Translucent and Opaque Materials', 'Mass and Volume as Fundamental Properties of Matter'],
        coreFormulaOrRule: {
          name: 'Volume Unit Equivalence',
          expression: '1 Litre (L) = 1000 millilitres (mL) = 1000 cm³  |  1 m³ = 1000 L',
          symbols: 'SI unit of volume is cubic metre (m³)',
        },
      },
      {
        num: 7,
        title: 'Temperature and its Measurement',
        keyThemes: ['Hot and Cold: Why Touch Alone is Unreliable', 'Clinical Thermometer vs Laboratory Thermometer', 'Celsius (°C), Fahrenheit (°F) and Kelvin (K) Scales', 'Normal Human Body Temperature (37.0°C / 98.6°F)'],
        coreFormulaOrRule: {
          name: 'Temperature Scale Conversions',
          expression: 'T(K) = T(°C) + 273.15   |   T(°F) = (9/5) × T(°C) + 32',
          symbols: 'Normal body temp = 37°C = 98.6°F',
        },
      },
      {
        num: 8,
        title: 'A Journey through States of Water',
        keyThemes: ['Three States of Water: Ice (Solid), Water (Liquid), Water Vapour (Gas)', 'Evaporation and Factors Affecting Rate of Evaporation', 'Condensation, Melting, and Freezing', 'The Natural Water Cycle & Cloud Formation'],
        coreFormulaOrRule: {
          name: 'Phase Transitions of Water',
          expression: 'Ice (Solid) ⇌[Melting / Freezing at 0°C] Water (Liquid) ⇌[Evaporation / Condensation] Water Vapour (Gas)',
          symbols: 'Evaporation increases with surface area, temperature, and wind speed, and decreases with humidity',
        },
      },
      {
        num: 9,
        title: 'Methods of Separation in Everyday Life',
        keyThemes: ['Handpicking, Threshing, Winnowing, and Sieving', 'Sedimentation, Decantation, and Filtration', 'Evaporation and Condensation for Recovering Salt and Water', 'Churning and Magnetic Separation'],
      },
      {
        num: 10,
        title: 'Living Creatures: Exploring their Characteristics',
        keyThemes: ['Characteristics of Living Beings: Nutrition, Growth, Respiration, Excretion, Response to Stimuli, Reproduction', 'Seed Germination Conditions (Water, Air, Optimum Temperature)', 'Plant Tropisms (Phototropism & Geotropism)', 'Life Cycles of a Mosquito and a Frog'],
      },
      {
        num: 11,
        title: "Nature's Treasures",
        keyThemes: ['Composition of Air (78% Nitrogen, 21% Oxygen, 1% Argon/CO₂/others)', 'Freshwater Scarcity & Rainwater Harvesting', 'Solar Energy, Forests, Soil Formation, Rocks & Minerals', 'Renewable vs Non-Renewable Natural Resources (Fossil Fuels)'],
      },
      {
        num: 12,
        title: 'Beyond Earth',
        keyThemes: ['Stars and Constellations (Saptarishi / Ursa Major, Orion, Pole Star / Dhruva Tara)', 'The Solar System: Sun, 8 Planets, Dwarf Planets, Asteroids & Comets', 'Natural Satellites (The Moon) and Phases', 'The Milky Way Galaxy (Akash Ganga) and the Universe'],
      },
    ],
  },
  {
    classNum: 6,
    subjectId: 'social-science',
    bookTitle: 'Exploring Society: India and Beyond (NCERT 2024–25)',
    edition: 'NCERT 2024–25',
    sourceUrl: 'https://ncert.nic.in/textbook.php',
    chapters: [
      {
        num: 1,
        title: 'Locating Places on the Earth',
        keyThemes: ['Maps, Scale, Directions & Symbols', 'Latitudes & Longitudes', 'Indian Standard Time (82°30′E)'],
      },
      {
        num: 2,
        title: 'Oceans and Continents',
        keyThemes: ['Distribution of Land (29%) and Water (71%) on Earth', 'The Five Oceans: Pacific, Atlantic, Indian, Southern, Arctic', 'The Seven Continents', 'Marine Ecosystems, Monsoon Winds, Cyclones & Tsunamis'],
      },
      {
        num: 3,
        title: 'Landforms and Life',
        keyThemes: ['Mountains, Plateaus, and Plains', 'Formation, Climate, Flora, Fauna & Human Settlements on Major Landforms', 'River Valleys, Sacred Geography & Sustainable Living'],
      },
      {
        num: 4,
        title: 'Timeline and Sources of History',
        keyThemes: ['Measuring Historical Time: BCE, CE, Decades, Centuries & Millennia', 'Archaeological, Epigraphic (Inscriptions), Numismatic (Coins) & Literary Sources', 'Reconstruction of Past Societies'],
      },
      {
        num: 5,
        title: 'India, That Is Bharat',
        keyThemes: ['Ancient Geographical and Cultural Names of the Subcontinent (Sapta Sindhu, Bharatavarsha, Jambudvipa)', 'Foreign Accounts (Hind, Indoi, Tianzhu)', 'Constitutional Article 1: "India, that is Bharat"'],
      },
      {
        num: 6,
        title: 'The Beginnings of Indian Civilisation',
        keyThemes: ['Indus-Sarasvati (Harappan) Civilisation', 'Town Planning, Citadel, Lower Town, Great Bath & Underground Drainage', 'Agriculture, Bead-Making, Metallurgy, Maritime Trade (Lothal Dockyard) & Decline'],
      },
      {
        num: 7,
        title: "India's Cultural Roots",
        keyThemes: ['The Vedic Tradition & Upanishadic Inquiry (Tat Tvam Asi, Sarve Bhavantu Sukhinah)', 'Rise of Buddhism (Gautama Buddha & Eightfold Path) and Jainism (Mahavira, Ahimsa & Anekantavada)', 'Folk and Tribal Traditions in Indian Culture'],
      },
      {
        num: 8,
        title: "Unity in Diversity, or 'Many in the One'",
        keyThemes: ['Shared Values Across Linguistic, Culinary, Textile, and Festival Diversity', 'Panchatantra, Ramayana & Mahabharata Adaptations Across Regions'],
      },
      {
        num: 9,
        title: 'Family and Community',
        keyThemes: ['Joint and Nuclear Families', 'Reciprocal Duties, Seva, and Community Cooperation (Halma Tradition)'],
      },
      {
        num: 10,
        title: 'Grassroots Democracy — Part 1: Governance',
        keyThemes: ['Why Society Needs Rules and Governance', 'Three Organs of Government: Legislature, Executive, Judiciary', 'Three Tiers of Indian Government: Union, State, Local', 'Dr. A.P.J. Abdul Kalam & Representative Democracy'],
      },
      {
        num: 11,
        title: 'Grassroots Democracy — Part 2: Local Government in Rural Areas',
        keyThemes: ['Panchayati Raj System (Three-Tier Structure)', 'Gram Sabha & Gram Panchayat (Sarpanch)', 'Panchayat Samiti (Block Level) & Zila Parishad (District Level)', 'Child-Friendly Panchayats & Women Reservation'],
      },
      {
        num: 12,
        title: 'Grassroots Democracy — Part 3: Local Government in Urban Areas',
        keyThemes: ['Municipal Corporations (Mahanagar Nigam), Municipal Councils (Nagar Palika) & Nagar Panchayats', 'Wards, Ward Councillors, Mayor & Civic Services'],
      },
      {
        num: 13,
        title: 'The Value of Work',
        keyThemes: ['Economic Activities (Market/Paid Work) vs Non-Economic Activities (Care, Volunteering, Seva)', 'Wages, Salaries, Payment in Kind & Dignity of Labour'],
      },
      {
        num: 14,
        title: 'Economic Activities Around Us',
        keyThemes: ['Primary Sector (Agriculture, Mining, Fishing, Forestry)', 'Secondary Sector (Manufacturing, Construction, Processing)', 'Tertiary Sector (Services, Transport, Banking, Education, Healthcare)', 'Interdependence of Sectors (AMUL Dairy Cooperative Case Study)'],
      },
    ],
  },
  {
    classNum: 6,
    subjectId: 'english',
    bookTitle: 'Poorvi — English Textbook for Grade 6 (NCERT 2024–25)',
    edition: 'NCERT 2024–25 (Poorvi)',
    sourceUrl: 'https://ncert.nic.in/textbook.php',
    chapters: [
      {
        num: 1,
        title: 'A Bottle of Dew (Unit 1: Fables and Folk Tales)',
        keyThemes: ['Rama Natha & Sage Mahipati', 'Hard Work vs Superstition', 'Homophones & Paragraph Writing'],
      },
      {
        num: 2,
        title: 'The Raven and the Fox & Rama to the Rescue (Unit 1)',
        keyThemes: ['Jean de La Fontaine’s Fable on Flattery and Pride', 'Poetic Devices (Alliteration, Rhyme Scheme)', 'Presence of Mind in "Rama to the Rescue"'],
      },
      {
        num: 3,
        title: "The Unlikely Best Friends & A Friend's Prayer (Unit 2: Friendship)",
        keyThemes: ['Gajaraj the Royal Elephant and Buntee the Dog', 'Empathy, Companionship & True Friendship', 'Tenses and Direct/Indirect Speech'],
      },
      {
        num: 4,
        title: 'Neem Baba, What a Bird Thought & Spices that Heal Us (Unit 3: Nurturing Nature)',
        keyThemes: ['Personification of the Neem Tree & Medicinal Benefits', 'Traditional Indian Kitchen Remedies (Turmeric, Fenugreek, Cumin, Clove, Ginger)', 'Adjectives and Modal Verbs'],
      },
      {
        num: 5,
        title: 'Change of Heart, The Winner & Yoga — A Way of Life (Unit 4: Sports and Wellness)',
        keyThemes: ['True Sportsmanship vs Winning at All Costs', 'Physical and Mental Benefits of Yoga Asanas & Pranayama', 'Formal Notice Writing and Subject-Verb Agreement'],
      },
      {
        num: 6,
        title: 'Hamara Bharat — Incredible India! & Ila Sachani (Unit 5: Culture and Tradition)',
        keyThemes: ['Traditional Crafts of India (Aipan, Dhokra, Kondapalli, Ganjifa)', 'Ila Sachani’s Kathiawar Embroidery Triumph Over Disability', 'Formal Letter & Diary Entry Formats'],
      },
    ],
  },
  {
    classNum: 6,
    subjectId: 'hindi',
    bookTitle: 'Malhar (मल्हार) — NCERT 2024–25',
    edition: 'NCERT 2024–25 (Malhar)',
    sourceUrl: 'https://ncert.nic.in/textbook.php',
    chapters: [
      {
        num: 1,
        title: 'मातृभूमि (Matribhumi) — कविता एवं व्याकरण',
        keyThemes: ['सोहनलाल द्विवेदी रचित देशभक्ति कविता', 'पर्यायवाची, तत्सम-तद्भव एवं भावार्थ'],
      },
      {
        num: 2,
        title: 'गोल (Gol) — मेजर ध्यानचंद संस्मरण',
        keyThemes: ['हॉकी के जादूगर मेजर ध्यानचंद का खेल-कौशल एवं खेल-भावना', 'संज्ञा, सर्वनाम तथा मुहावरों का प्रयोग'],
      },
      {
        num: 3,
        title: 'पहली बूँद (Pahli Boond) एवं हार की जीत (Haar Ki Jeet)',
        keyThemes: ['वर्षा की पहली बूँद से प्रकृति का नवजीवन', 'सुदर्शन कृत कहानी: बाबा भारती, घोड़ा सुल्तान और खड्गसिंह का हृदय-परिवर्तन'],
      },
      {
        num: 4,
        title: 'रहीम के दोहे (Rahim Ke Dohe) एवं मेरी माँ (Meri Maa)',
        keyThemes: ['रहीम के नीतिपरक दोहे (परोपकार, वाणी का संयम, सच्चे मित्र)', 'रामप्रसाद बिस्मिल की आत्मकथांश एवं मातृभक्ति'],
      },
      {
        num: 5,
        title: 'जलाते चलो, सत्रिया और बिहू नृत्य एवं परीक्षा (Premchand)',
        keyThemes: ['ज्ञान व आशा का दीप जलाना', 'असम की लोक-संस्कृति: बिहू और शास्त्रीय सत्रिया नृत्य', 'मुंशी प्रेमचंद की कहानी "परीक्षा": रियासत के दीवान पद हेतु सेवा और सहानुभूति की कसौटी'],
      },
    ],
  },

  // =========================================================================
  // CLASS 7 COMPLETE NCERT RATIONALISED SYLLABUS
  // =========================================================================
  {
    classNum: 7,
    subjectId: 'mathematics',
    bookTitle: 'Mathematics — Textbook for Class VII (NCERT Rationalised)',
    edition: 'NCERT Rationalised Edition',
    sourceUrl: 'https://ncert.nic.in/textbook.php?gemh1=0-13',
    chapters: [
      { num: 1, title: 'Integers', keyThemes: ['Multiplication and Division of Integers', 'Closure, Commutativity, Associativity & Distributive Property'] },
      {
        num: 2,
        title: 'Fractions and Decimals',
        keyThemes: ['Multiplication of Fractions by Whole Numbers and Fractions', 'Division of Fractions using Reciprocals', 'Multiplication and Division of Decimal Numbers by 10, 100, 1000 and Decimals'],
        coreFormulaOrRule: { name: 'Division of Fractions by Reciprocal', expression: '(a / b) ÷ (c / d) = (a / b) × (d / c)', symbols: 'b, c, d ≠ 0' },
      },
      {
        num: 3,
        title: 'Data Handling',
        keyThemes: ['Arithmetic Mean (Average) and Range of Data', 'Mode of Large Datasets', 'Median of Ungrouped Observations', 'Double Bar Graphs for Comparing Two Datasets'],
        coreFormulaOrRule: { name: 'Arithmetic Mean & Range', expression: 'Mean = (Sum of all observations) ÷ (Number of observations)  |  Range = Highest - Lowest', symbols: 'Measures of central tendency and spread' },
      },
      {
        num: 4,
        title: 'Simple Equations',
        keyThemes: ['Setting Up Linear Equations from Word Statements', 'Solving Equations by Balancing Both Sides and Transposition', 'Applications of Simple Equations to Real-Life Puzzles'],
        coreFormulaOrRule: { name: 'Transposition Principle', expression: 'ax + b = c  ⇒  ax = c - b  ⇒  x = (c - b) / a', symbols: 'a ≠ 0; sign reverses on crossing the equals sign' },
      },
      {
        num: 5,
        title: 'Lines and Angles',
        keyThemes: ['Complementary (sum = 90°) and Supplementary (sum = 180°) Angles', 'Adjacent Angles, Linear Pair & Vertically Opposite Angles', 'Transversal Intersecting Parallel Lines (Corresponding, Alternate Interior & Co-Interior Angles)'],
        coreFormulaOrRule: { name: 'Parallel Lines & Transversal Properties', expression: 'Corresponding Angles Equal | Alternate Interior Angles Equal | Co-Interior Angles Sum to 180°', symbols: 'Holds if and only if the two lines are parallel' },
      },
      {
        num: 6,
        title: 'The Triangle and its Properties',
        keyThemes: ['Medians and Altitudes of a Triangle', 'Exterior Angle Property of a Triangle', 'Angle Sum Property (180°)', 'Triangle Inequality (a + b > c) & Pythagoras Theorem for Right-Angled Triangles'],
        coreFormulaOrRule: { name: 'Pythagoras Theorem & Exterior Angle Property', expression: 'Hypotenuse² = Base² + Perpendicular² (c² = a² + b²)  |  Exterior ∠ = Sum of two interior opposite ∠s', symbols: 'Sum of interior angles of any triangle = 180°' },
      },
      {
        num: 7,
        title: 'Comparing Quantities',
        keyThemes: ['Percentage Conversions & Applications', 'Profit and Loss Percentages on Cost Price (CP)', 'Simple Interest (SI) and Total Amount (A)'],
        coreFormulaOrRule: { name: 'Simple Interest & Profit/Loss %', expression: 'SI = (P × R × T) / 100,  Amount = P + SI  |  Profit % = (Profit / CP) × 100', symbols: 'P = Principal, R = Rate % p.a., T = Time in years' },
      },
      {
        num: 8,
        title: 'Rational Numbers',
        keyThemes: ['Positive and Negative Rational Numbers (p/q, q ≠ 0)', 'Standard Form of a Rational Number', 'Rational Numbers Between Two Rational Numbers', 'Addition, Subtraction, Multiplication and Division of Rational Numbers'],
      },
      {
        num: 9,
        title: 'Perimeter and Area',
        keyThemes: ['Area of a Parallelogram (base × height)', 'Area of a Triangle (½ × base × height)', 'Circumference (2πr) and Area (πr²) of a Circle'],
        coreFormulaOrRule: { name: 'Circle & Parallelogram Formulas', expression: 'Circumference C = 2πr,  Circle Area A = πr²,  Parallelogram Area = b × h', symbols: 'π ≈ 22/7 or 3.14' },
      },
      {
        num: 10,
        title: 'Algebraic Expressions',
        keyThemes: ['Terms, Factors, and Coefficients', 'Monomials, Binomials, Trinomials & Polynomials', 'Like and Unlike Terms', 'Finding the Value of an Algebraic Expression'],
      },
      {
        num: 11,
        title: 'Exponents and Powers',
        keyThemes: ['Exponential Notation (Base and Exponent)', 'Laws of Exponents (Product, Quotient, Power of a Power)', 'Expressing Large Numbers in Standard Scientific Form (k × 10ⁿ)'],
        coreFormulaOrRule: { name: 'Laws of Exponents', expression: 'aᵐ × aⁿ = aᵐ⁺ⁿ,  aᵐ ÷ aⁿ = aᵐ⁻ⁿ,  (aᵐ)ⁿ = aᵐⁿ,  a⁰ = 1', symbols: 'a ≠ 0' },
      },
      {
        num: 12,
        title: 'Symmetry',
        keyThemes: ['Lines of Symmetry for Regular Polygons', 'Rotational Symmetry: Centre of Rotation, Angle of Rotation & Order of Rotational Symmetry', 'Figures Possessing Both Line and Rotational Symmetry'],
      },
      {
        num: 13,
        title: 'Visualising Solid Shapes',
        keyThemes: ['Faces (F), Edges (E) and Vertices (V) of 3D Polyhedra (Cubes, Cuboids, Pyramids, Prisms)', 'Nets for Building 3D Shapes', 'Oblique vs Isometric Sketches & Cross-Sections of Solids'],
        coreFormulaOrRule: { name: 'Euler’s Polyhedron Formula', expression: 'F + V - E = 2', symbols: 'F = Faces, V = Vertices, E = Edges' },
      },
    ],
  },
  {
    classNum: 7,
    subjectId: 'science',
    bookTitle: 'Science — Textbook for Class VII (NCERT Rationalised)',
    edition: 'NCERT Rationalised Edition',
    sourceUrl: 'https://ncert.nic.in/textbook.php?gesc1=0-13',
    chapters: [
      { num: 1, title: 'Nutrition in Plants', keyThemes: ['Photosynthesis', 'Autotrophic vs Heterotrophic Plants', 'Saprotrophs & Symbiosis'] },
      { num: 2, title: 'Nutrition in Animals', keyThemes: ['Human Digestive System (Buccal Cavity, Oesophagus, Stomach, Small & Large Intestine)', 'Digestion in Grass-Eating Ruminants (Rumen & Cud)', 'Feeding and Digestion in Amoeba (Pseudopodia & Food Vacuole)'] },
      { num: 3, title: 'Heat', keyThemes: ['Clinical vs Laboratory Thermometers', 'Conduction (Conductors vs Insulators)', 'Convection (Sea Breeze & Land Breeze)', 'Radiation & Why Light Clothes Suit Summer and Dark Woollen Clothes Suit Winter'] },
      { num: 4, title: 'Acids, Bases and Salts', keyThemes: ['Natural Indicators (Litmus, Turmeric, China Rose / Gudhal)', 'Phenolphthalein Reaction', 'Neutralisation Reaction (Acid + Base → Salt + Water + Heat) & Everyday Applications (Indigestion, Ant Bite, Soil Treatment)'] },
      { num: 5, title: 'Physical and Chemical Changes', keyThemes: ['Reversible vs Irreversible Physical Changes', 'Chemical Reactions (Magnesium Ribbon Burning, CuSO₄ + Iron Nail Displacement, Vinegar + Baking Soda → CO₂ + Lime Water Milky Test)', 'Rusting of Iron (4Fe + 3O₂ + xH₂O → 2Fe₂O₃·xH₂O), Galvanisation & Crystallisation'] },
      { num: 6, title: 'Respiration in Organisms', keyThemes: ['Cellular Respiration: Aerobic vs Anaerobic Respiration (Muscle Cramps & Yeast Fermentation)', 'Human Respiratory System & Mechanism of Breathing (Diaphragm & Rib Cage)', 'Breathing in Cockroach (Spiracles/Tracheae), Earthworm (Moist Skin), Fish (Gills) & Plants (Stomata)'] },
      { num: 7, title: 'Transportation in Animals and Plants', keyThemes: ['Human Circulatory System: Blood (Plasma, RBCs/Haemoglobin, WBCs, Platelets), Arteries, Veins, Capillaries & Four-Chambered Heart', 'Excretory System in Humans (Kidneys, Ureters, Urinary Bladder, Urethra)', 'Vascular Tissue in Plants: Xylem (Water/Minerals) & Phloem (Food) & Transpiration Pull'] },
      { num: 8, title: 'Reproduction in Plants', keyThemes: ['Asexual Reproduction (Vegetative Propagation, Budding in Yeast, Fragmentation in Spirogyra, Spore Formation)', 'Sexual Reproduction in Flowers (Stamen & Pistil)', 'Self vs Cross Pollination, Fertilisation (Zygote → Embryo) & Seed Dispersal'] },
      { num: 9, title: 'Motion and Time', keyThemes: ['Uniform vs Non-Uniform Motion', 'Speed = Distance ÷ Time (m/s and km/h)', 'Simple Pendulum & Time Period (T = Total Time ÷ Number of Oscillations)', 'Distance-Time Graphs'] },
      { num: 10, title: 'Electric Current and its Effects', keyThemes: ['Standard Circuit Symbols & Circuit Diagrams', 'Heating Effect of Electric Current (Nichrome Heating Elements & Electric Fuses / MCBs)', 'Magnetic Effect of Electric Current (Oersted’s Discovery), Electromagnets & Working of an Electric Bell'] },
      { num: 11, title: 'Light', keyThemes: ['Rectilinear Propagation of Light & Reflection from Plane Mirrors', 'Real vs Virtual Images', 'Spherical Mirrors: Concave (Converging) vs Convex (Diverging Rear-View Mirror)', 'Convex and Concave Lenses & Dispersion of White Light into 7 Rainbow Colours (Newton’s Disc)'] },
      { num: 12, title: 'Forests: Our Lifeline', keyThemes: ['Forest Canopy, Understorey, Decomposers & Humus', 'Food Chains, Oxygen-CO₂ Balance, Prevention of Soil Erosion & Flood Control'] },
      { num: 13, title: 'Wastewater Story', keyThemes: ['Sewage & Contaminants', 'Wastewater Treatment Plant (WWTP): Bar Screens, Grit Removal, Clarifier/Sludge, Aeration Tank (Aerobic Bacteria) & Chlorination', 'Sanitation and Disease Prevention'] },
    ],
  },
  {
    classNum: 7,
    subjectId: 'social-science',
    bookTitle: 'Our Pasts II / Our Environment / Social and Political Life II (NCERT)',
    edition: 'NCERT Rationalised Edition',
    sourceUrl: 'https://ncert.nic.in/textbook.php',
    chapters: [
      { num: 1, title: 'Tracing Changes Through a Thousand Years (History)', keyThemes: ['Cartography, Evolving Terminology ("Hindustan"), Archives, Manuscripts & Social/Political Changes (700–1750 CE)'] },
      { num: 2, title: 'Kings and Kingdoms & The Cholas (History)', keyThemes: ['Emergence of New Dynasties (Rashtrakutas, Palas, Gurjara-Pratiharas, Chahamanas)', 'Tripartite Struggle for Kannauj', 'Chola Administration, Brahmadeya Inscriptions & Uttaramerur Sabha System'] },
      { num: 3, title: 'Delhi: 12th to 15th Century & The Mughals (History)', keyThemes: ['Delhi Sultans (Tomaras, Chauhans, Mamluks, Khaljis, Tughluqs, Lodis), Iqta & Khalji/Tughluq Reforms', 'Mughal Empire, Mansabdari & Jagirdari Systems, Zabt & Sulh-i Kul (Universal Peace)'] },
      { num: 4, title: 'Environment & Inside Our Earth (Geography)', keyThemes: ['Natural (Lithosphere, Hydrosphere, Atmosphere, Biosphere) and Human Environment', 'Concentric Layers of Earth: Crust (Sial/Sima), Mantle, Core (Nife)', 'Igneous, Sedimentary & Metamorphic Rocks and the Rock Cycle'] },
      { num: 5, title: 'Our Changing Earth, Air & Water (Geography)', keyThemes: ['Endogenic (Earthquakes, Volcanoes) & Exogenic Forces (Work of River, Sea Waves, Ice & Wind)', 'Atmosphere Layers (Troposphere, Stratosphere, Mesosphere, Thermosphere, Exosphere), Weather vs Climate', 'Water Distribution, Tides, Waves & Warm/Cold Ocean Currents'] },
      { num: 6, title: 'On Equality, State Government & Media (Civics)', keyThemes: ['Universal Adult Franchise & Constitutional Article 15', 'MLAs, Legislative Assembly, Chief Minister & Cabinet', 'Role of Media in Democracy & Chain of Markets'] },
    ],
  },
  {
    classNum: 7,
    subjectId: 'english',
    bookTitle: 'Honeycomb & An Alien Hand (NCERT)',
    edition: 'NCERT Rationalised Edition',
    sourceUrl: 'https://ncert.nic.in/textbook.php',
    chapters: [
      { num: 1, title: 'Three Questions (Leo Tolstoy) & The Squirrel', keyThemes: ['What is the right time, who are the most important people, and what is the most important affair?', 'Living in the present moment and serving the person before you'] },
      { num: 2, title: 'A Gift of Chappals, The Rebel & Gopal and the Hilsa Fish', keyThemes: ['Childhood compassion vs adult formalities in Chennai', 'Wit and psychology in Gopal’s challenge'] },
      { num: 3, title: 'The Ashes That Made Trees Bloom, Quality & Expert Detectives', keyThemes: ['Japanese folktale of kindness to animals', 'John Galsworthy’s tribute to Mr Gessler’s artistic dedication', 'Comprehension, Reported Speech & Formal Writing'] },
    ],
  },
  {
    classNum: 7,
    subjectId: 'hindi',
    bookTitle: 'Vasant Bhag 2 (वसंत भाग 2 — NCERT)',
    edition: 'NCERT Rationalised Edition',
    sourceUrl: 'https://ncert.nic.in/textbook.php',
    chapters: [
      { num: 1, title: 'हम पंछी उन्मुक्त गगन के (शिवमंगल सिंह सुमन) एवं हिमालय की बेटियाँ', keyThemes: ['स्वतंत्रता का महत्व', 'नागार्जुन द्वारा हिमालय से निकलने वाली नदियों का मानवीकरण'] },
      { num: 2, title: 'कठपुतली, मिठाईवाला एवं पापा खो गए', keyThemes: ['भवानीप्रसाद मिश्र की कविता', 'भगवतीप्रसाद वाजपेयी की संवेदनशील कहानी मिठाईवाला', 'व्याकरण: विशेषण, कारक एवं समास'] },
      { num: 3, title: 'रहीम के दोहे, एक तिनका एवं नीलकंठ (महादेवी वर्मा)', keyThemes: ['नीतिपरक दोहे, अहंकार का त्याग (अयोध्यासिंह उपाध्याय हरिऔध), महादेवी वर्मा का रेखाचित्र नीलकंठ'] },
    ],
  },

  // =========================================================================
  // CLASS 8 COMPLETE NCERT RATIONALISED SYLLABUS
  // =========================================================================
  {
    classNum: 8,
    subjectId: 'mathematics',
    bookTitle: 'Mathematics — Textbook for Class VIII (NCERT Rationalised)',
    edition: 'NCERT Rationalised Edition',
    sourceUrl: 'https://ncert.nic.in/textbook.php?hemh1=0-13',
    chapters: [
      { num: 1, title: 'Rational Numbers', keyThemes: ['Properties of Rational Numbers', 'Additive & Multiplicative Identities and Inverses'] },
      {
        num: 2,
        title: 'Linear Equations in One Variable',
        keyThemes: ['Solving Equations Having the Variable on Both Sides', 'Reducing Equations to Simpler Linear Form (Cross-Multiplication)', 'Word Problems on Ages, Numbers, and Mensuration'],
        coreFormulaOrRule: { name: 'Linear Equation Reduction', expression: '(ax + b) / (cx + d) = p / q  ⇒  q(ax + b) = p(cx + d)', symbols: 'cx + d ≠ 0, q ≠ 0' },
      },
      {
        num: 3,
        title: 'Understanding Quadrilaterals',
        keyThemes: ['Convex vs Concave Polygons', 'Interior Angle Sum = (n - 2) × 180° & Exterior Angle Sum = 360°', 'Properties of Trapezium, Kite, Parallelogram, Rhombus, Rectangle & Square'],
        coreFormulaOrRule: { name: 'Polygon Angle Formulas', expression: 'Interior Sum = (n - 2) × 180°  |  Each Exterior Angle of Regular n-gon = 360° / n', symbols: 'n = number of sides' },
      },
      {
        num: 4,
        title: 'Data Handling',
        keyThemes: ['Grouped Frequency Distribution & Class Intervals', 'Circle Graph / Pie Chart (Central Angle = (Value / Total) × 360°)', 'Chance and Probability: P(E) = Favourable Outcomes ÷ Total Equally Likely Outcomes'],
        coreFormulaOrRule: { name: 'Pie Chart Central Angle & Probability', expression: 'θ = (Category Value / Total) × 360°  |  P(E) = n(E) / n(S)', symbols: '0 ≤ P(E) ≤ 1' },
      },
      {
        num: 5,
        title: 'Squares and Square Roots',
        keyThemes: ['Properties of Perfect Squares (Numbers ending in 2, 3, 7, 8 are never perfect squares)', 'Pythagorean Triplets (2m, m² - 1, m² + 1)', 'Finding Square Roots by Prime Factorisation and Long Division Method'],
        coreFormulaOrRule: { name: 'Pythagorean Triplet Generator', expression: '(2m)² + (m² - 1)² = (m² + 1)²', symbols: 'For any natural number m > 1' },
      },
      {
        num: 6,
        title: 'Cubes and Cube Roots',
        keyThemes: ['Hardy-Ramanujan Number (1729 = 12³ + 1³ = 10³ + 9³)', 'Perfect Cubes & Prime Factorisation in Triplets', 'Cube Roots of Perfect Cubes'],
        coreFormulaOrRule: { name: 'Hardy-Ramanujan Taxicab Identity', expression: '1729 = 12³ + 1³ = 10³ + 9³', symbols: 'Smallest number expressible as sum of two positive cubes in two ways' },
      },
      {
        num: 7,
        title: 'Comparing Quantities',
        keyThemes: ['Discount = Marked Price - Sale Price', 'Sales Tax, Value Added Tax (VAT) & Goods and Services Tax (GST)', 'Compound Interest Formula: A = P(1 + R/100)ⁿ and Half-Yearly Compounding'],
        coreFormulaOrRule: { name: 'Compound Interest Formula', expression: 'A = P(1 + R / 100)ⁿ   and   CI = A - P', symbols: 'P = Principal, R = Rate % per period, n = number of conversion periods' },
      },
      {
        num: 8,
        title: 'Algebraic Expressions and Identities',
        keyThemes: ['Multiplying Monomials and Polynomials', 'Standard Algebraic Identities: (a+b)², (a-b)², (a+b)(a-b) = a² - b², and (x+a)(x+b)'],
        coreFormulaOrRule: { name: 'Standard Quadratic Identities', expression: '(a ± b)² = a² ± 2ab + b²   |   (a + b)(a - b) = a² - b²', symbols: 'Holds for all real values of a and b' },
      },
      {
        num: 9,
        title: 'Mensuration',
        keyThemes: ['Area of a Trapezium = ½ × h × (a + b)', 'Area of a Rhombus = ½ × d₁ × d₂', 'Surface Area and Volume of Cube, Cuboid, and Right Circular Cylinder'],
        coreFormulaOrRule: { name: 'Cylinder & Cuboid Surface Area and Volume', expression: 'Cylinder: CSA = 2πrh, TSA = 2πr(r + h), V = πr²h  |  Cuboid: TSA = 2(lb+bh+hl), V = lbh', symbols: '1 m³ = 1000 Litres' },
      },
      {
        num: 10,
        title: 'Exponents and Powers',
        keyThemes: ['Powers with Negative Exponents (a⁻ᵐ = 1/aᵐ)', 'Laws of Exponents for Integer Powers', 'Standard Form of Very Small and Very Large Numbers'],
      },
      {
        num: 11,
        title: 'Direct and Inverse Proportions',
        keyThemes: ['Direct Proportion (x₁/y₁ = x₂/y₂ = k)', 'Inverse Proportion (x₁y₁ = x₂y₂ = k)', 'Time, Work, and Speed-Distance Applications'],
      },
      {
        num: 12,
        title: 'Factorisation',
        keyThemes: ['Factorisation by Common Factors and Regrouping Terms', 'Factorisation Using Identities (a²±2ab+b², a²-b²)', 'Splitting the Middle Term (x² + (a+b)x + ab = (x+a)(x+b)) & Division of Polynomials'],
      },
      {
        num: 13,
        title: 'Introduction to Graphs',
        keyThemes: ['Line Graphs & Reading Time-Temperature / Time-Distance Graphs', 'Independent vs Dependent Variables & Linear Graphs'],
      },
    ],
  },
  {
    classNum: 8,
    subjectId: 'science',
    bookTitle: 'Science — Textbook for Class VIII (NCERT Rationalised)',
    edition: 'NCERT Rationalised Edition',
    sourceUrl: 'https://ncert.nic.in/textbook.php?hesc1=0-13',
    chapters: [
      { num: 1, title: 'Crop Production and Management', keyThemes: ['Kharif vs Rabi Crops', '7 Steps of Agriculture', 'Manure vs Fertilisers & Drip Irrigation'] },
      { num: 2, title: 'Microorganisms: Friend and Foe', keyThemes: ['Major Groups: Bacteria, Fungi, Protozoa, Algae & Viruses', 'Commercial & Medicinal Uses (Lactobacillus, Yeast Fermentation, Antibiotics, Vaccines, Pasteurisation)', 'Disease-Causing Pathogens in Humans/Plants & Nitrogen Cycle'] },
      { num: 3, title: 'Coal and Petroleum', keyThemes: ['Exhaustible vs Inexhaustible Natural Resources', 'Carbonisation & Coal Products (Coke, Coal Tar, Coal Gas)', 'Fractional Distillation of Petroleum (Refining) & Natural Gas (CNG)'] },
      { num: 4, title: 'Combustion and Flame', keyThemes: ['Conditions Necessary for Combustion (Fuel, Oxygen, Ignition Temperature)', 'Types of Combustion (Rapid, Spontaneous, Explosion) & Fire Extinguishers (CO₂)', 'Three Zones of a Candle Flame & Calorific Value of Fuels (kJ/kg)'] },
      { num: 5, title: 'Conservation of Plants and Animals', keyThemes: ['Deforestation & Desertification', 'Biosphere Reserves, National Parks & Wildlife Sanctuaries', 'Endemic & Endangered Species, Red Data Book, Migration & Reforestation'] },
      { num: 6, title: 'Reproduction in Animals', keyThemes: ['Sexual Reproduction: Male & Female Gametes, Internal vs External Fertilisation, Zygote, Embryo & Foetus', 'Viviparous vs Oviparous Animals & Metamorphosis in Frogs', 'Asexual Reproduction: Budding in Hydra & Binary Fission in Amoeba'] },
      { num: 7, title: 'Reaching the Age of Adolescence', keyThemes: ['Puberty & Secondary Sexual Characters', 'Role of Endocrine Glands & Hormones (Pituitary, Testosterone, Estrogen, Thyroxine, Insulin, Adrenaline)', 'Sex Determination in Humans (XX vs XY Chromosomes) & Reproductive Health'] },
      { num: 8, title: 'Force and Pressure', keyThemes: ['Force as a Push or Pull & Effects of Force', 'Contact Forces (Muscular, Friction) vs Non-Contact Forces (Magnetic, Electrostatic, Gravitational)', 'Pressure = Force / Area (N/m² or Pascal), Liquid Pressure & Atmospheric Pressure'] },
      { num: 9, title: 'Friction', keyThemes: ['Cause of Friction (Microscopic Irregularities)', 'Static, Sliding, and Rolling Friction (Static > Sliding > Rolling)', 'Friction as a Necessary Evil, Lubricants, Ball Bearings & Fluid Drag (Streamlining)'] },
      { num: 10, title: 'Sound', keyThemes: ['Sound Produced by Vibrating Bodies & Human Larynx', 'Propagation of Sound Through Solids, Liquids & Gases (Cannot Travel in Vacuum)', 'Amplitude (Loudness in dB), Frequency (Pitch in Hz, Audible Range 20 Hz – 20,000 Hz) & Time Period (T = 1/f)'] },
      { num: 11, title: 'Chemical Effects of Electric Current', keyThemes: ['Conduction of Electricity Through Liquids (Electrolytes vs Non-Electrolytes)', 'Chemical Effects at Electrodes (Gas Bubbles, Metal Deposition)', 'Electroplating & Industrial Applications (Chromium, Zinc, Tin, Gold/Silver Plating)'] },
      { num: 12, title: 'Some Natural Phenomena', keyThemes: ['Charging by Rubbing, Like/Unlike Charges & Electroscope', 'Lightning & Earthing / Lightning Conductors', 'Earthquakes: Tectonic Plates, Seismic Waves, Richter Scale & Seismograph'] },
      { num: 13, title: 'Light', keyThemes: ['Laws of Reflection (∠i = ∠r)', 'Regular vs Diffused Reflection & Multiple Images in Inclined Mirrors (n = 360°/θ - 1)', 'Structure of the Human Eye (Cornea, Iris, Pupil, Lens, Retina, Rods & Cones, Blind Spot) & Braille System'] },
    ],
  },
  {
    classNum: 8,
    subjectId: 'social-science',
    bookTitle: 'Our Pasts III / Resources and Development / Social and Political Life III (NCERT)',
    edition: 'NCERT Rationalised Edition',
    sourceUrl: 'https://ncert.nic.in/textbook.php',
    chapters: [
      { num: 1, title: 'From Trade to Territory & Ruling the Countryside (History)', keyThemes: ['East India Company, Battles of Plassey (1757) & Buxar (1764), Subsidiary Alliance & Doctrine of Lapse', 'Permanent Settlement (1793), Mahalwari & Ryotwari Systems, and the Indigo Rebellion'] },
      { num: 2, title: 'When People Rebel: 1857 and After (History)', keyThemes: ['Causes, Leaders (Rani Lakshmibai, Nana Saheb, Kunwar Singh, Bahadur Shah Zafar, Begum Hazrat Mahal) & Aftermath of the 1857 Uprising'] },
      { num: 3, title: 'Women, Caste and Reform & The Making of the National Movement: 1870s–1947 (History)', keyThemes: ['Raja Rammohun Roy, Ishwarchandra Vidyasagar, Jyotirao Phule, Periyar & Dr. B.R. Ambedkar', 'Swadeshi, Non-Cooperation, Dandi March (Civil Disobedience) & Quit India Movement'] },
      { num: 4, title: 'Resources, Land, Soil, Water, Agriculture & Industries (Geography)', keyThemes: ['Renewable, Non-Renewable & Human Resources, Sustainable Development', 'Soil Conservation (Contour Ploughing, Terrace Farming, Shelter Belts), Subsistence vs Commercial Farming, Agro- vs Mineral-Based Industries'] },
      { num: 5, title: 'The Indian Constitution, Secularism, Parliament & Judiciary (Civics)', keyThemes: ['Key Features of the Indian Constitution (Federalism, Parliamentary Form, Separation of Powers, Fundamental Rights, Secularism)', 'Lok Sabha, Rajya Sabha, Independent Judiciary, PIL & Social Justice'] },
    ],
  },
  {
    classNum: 8,
    subjectId: 'english',
    bookTitle: 'Honeydew & It So Happened (NCERT)',
    edition: 'NCERT Rationalised Edition',
    sourceUrl: 'https://ncert.nic.in/textbook.php',
    chapters: [
      { num: 1, title: 'The Best Christmas Present in the World & The Ant and the Cricket', keyThemes: ['Jim Macpherson’s 1914 Christmas Truce letter & anti-war message', 'Fable of foresight and hard work'] },
      { num: 2, title: 'The Tsunami, Glimpses of the Past & Bepin Choudhury’s Lapse of Memory', keyThemes: ['Tilly Smith’s geography lesson saving lives in 2004 Tsunami', 'Satyajit Ray’s psychological suspense story'] },
      { num: 3, title: 'The Summit Within, This is Jody’s Fawn & A Visit to Cambridge', keyThemes: ['Major H.P.S. Ahluwalia on conquering Mount Everest and the inner summit', 'Firdaus Kanga’s conversation with Stephen Hawking'] },
    ],
  },
  {
    classNum: 8,
    subjectId: 'hindi',
    bookTitle: 'Vasant Bhag 3 (वसंत भाग 3 — NCERT)',
    edition: 'NCERT Rationalised Edition',
    sourceUrl: 'https://ncert.nic.in/textbook.php',
    chapters: [
      { num: 1, title: 'लाख की चूड़ियाँ (कामतानाथ) एवं बस की यात्रा (हरिशंकर परसाई)', keyThemes: ['मशीनीकरण से कुटीर उद्योगों के कारीगरों (बदलू मनिहार) की पीड़ा', 'हरिशंकर परसाई की व्यंग्य रचना'] },
      { num: 2, title: 'दीवानों की हस्ती, भगवान के डाकिए एवं क्या निराश हुआ जाए (हजारीप्रसाद द्विवेदी)', keyThemes: ['भगवतीचरण वर्मा, रामधारी सिंह दिनकर एवं हजारीप्रसाद द्विवेदी के निबंध में मानवीय मूल्यों के प्रति आस्था'] },
      { num: 3, title: 'कबीर की साखियाँ, सुदामा चरित एवं जहाँ पहिया है', keyThemes: ['कबीर की दोहा-साखियाँ, नरोत्तमदास कृत श्रीकृष्ण-सुदामा मैत्री, पुडुकोट्टई (तमिलनाडु) का महिला साइकिल आंदोलन'] },
    ],
  },

  // =========================================================================
  // CLASS 9 OFFICIAL 2026–27 NCERT NEW SYLLABUS TEXTBOOKS (NEP 2020 / NCF-SE 2023)
  // =========================================================================
  {
    classNum: 9,
    subjectId: 'mathematics',
    bookTitle: 'Ganita Manjari (गणित मंजरी) — Textbook of Mathematics for Grade 9',
    edition: 'NCERT 2026–27 Official Edition',
    sourceUrl: 'https://ncert.nic.in/textbook.php',
    chapters: [
      {
        num: 1,
        title: 'Orienting Yourself: The Use of Coordinates',
        keyThemes: ['Cartesian Coordinate System, Abscissa & Ordinate', 'Plotting Points in Four Quadrants', 'Distance Explorations & Linear Trajectories'],
        coreFormulaOrRule: { name: 'Quadrant Sign Convention', expression: 'Q1(+,+), Q2(-,+), Q3(-,-), Q4(+,-) | Origin (0,0)', symbols: 'Point P(x, y) coordinates' },
      },
      {
        num: 2,
        title: 'Introduction to Linear & Higher Polynomials',
        keyThemes: ['Degrees, Coefficients and Zeroes of Polynomials', 'Remainder Theorem & Factor Theorem (p(a) = 0 ⇔ (x - a) is a factor)', 'Splitting Middle Term & Cubic Factorisation'],
        coreFormulaOrRule: { name: 'Factor Theorem', expression: 'If p(a) = 0, then (x - a) is a factor of p(x)', symbols: 'p(x) is a polynomial of degree ≥ 1' },
      },
      {
        num: 3,
        title: 'The World of Numbers (Real Number Systems)',
        keyThemes: ['Rational vs Irrational Numbers', 'Decimal Expansions: Terminating, Recurring, and Non-Recurring', 'Rationalising Denominators and Laws of Fractional Exponents'],
        coreFormulaOrRule: { name: 'Rationalising Denominator Conjugate', expression: '1 / (√a + √b) = (√a - √b) / (a - b)', symbols: 'a, b > 0' },
      },
      {
        num: 4,
        title: 'Exploring Algebraic Identities',
        keyThemes: ['(x + y)², (x - y)², and (x² - y²)', 'Cubic Identities: (x ± y)³ and x³ + y³ + z³ - 3xyz', 'Application: If x + y + z = 0, then x³ + y³ + z³ = 3xyz'],
        coreFormulaOrRule: { name: 'Conditional Cubic Identity', expression: 'If x + y + z = 0 ⇒ x³ + y³ + z³ = 3xyz', symbols: 'Fundamental polynomial shortcut' },
      },
      {
        num: 5,
        title: "Introduction to Euclid's Geometry, Propositions & Converses",
        keyThemes: ['Euclid’s 7 Axioms (Common Notions) and 5 Postulates', 'Deductive Mathematical Reasoning and Proof Structure', 'Parallel Lines Axiom and Playfair’s Axiom'],
      },
      {
        num: 6,
        title: 'Lines and Angles',
        keyThemes: ['Linear Pair Axiom and Vertically Opposite Angles Theorem', 'Parallel Lines Intersected by a Transversal (Alternate & Interior Angles)', 'Angle Sum Property of a Triangle'],
      },
      {
        num: 7,
        title: 'Triangles: Congruence Theorems & Properties',
        keyThemes: ['Congruence Criteria: SAS, ASA, AAS, SSS, and RHS', 'Isosceles Triangle Theorem (Angles opposite equal sides are equal)', 'Perpendicular Bisector and Angle Bisector Properties'],
      },
      {
        num: 8,
        title: 'Quadrilaterals & The Mid-Point Theorem',
        keyThemes: ['Properties of Parallelograms, Rectangles, Rhombi, and Squares', 'The Mid-Point Theorem (Line joining midpoints of two sides is parallel to third and half its length)', 'Converse of the Mid-Point Theorem'],
        coreFormulaOrRule: { name: 'Mid-Point Theorem', expression: 'In ΔABC, if D and E are midpoints of AB and AC: DE ∥ BC and DE = ½ BC', symbols: 'Triangle-to-parallelogram relation' },
      },
      {
        num: 9,
        title: 'Circles: Chords, Arcs & Cyclic Quadrilaterals',
        keyThemes: ['Perpendicular from Centre to Chord Bisects the Chord', 'Angle Subtended by Arc at Centre is Double Angle on Remaining Circle (∠AOB = 2∠ACB)', 'Cyclic Quadrilateral Theorem (Opposite angles sum to 180°)'],
        coreFormulaOrRule: { name: 'Central Angle Theorem', expression: '∠AOB = 2 × ∠ACB  |  In cyclic quad: ∠A + ∠C = 180°', symbols: 'Angle in semicircle is 90°' },
      },
      {
        num: 10,
        title: "Measuring Space: Perimeter, Area & Heron's Formula",
        keyThemes: ['Perimeter and Area of Rectangles, Squares, and Triangles', "Heron's Formula: Area = √[s(s - a)(s - b)(s - c)] where s = (a + b + c)/2", 'Applications to Quadrilaterals and Real-World Plots'],
        coreFormulaOrRule: { name: "Heron's Formula", expression: 'Area = √[s(s - a)(s - b)(s - c)]   where s = (a + b + c) / 2', symbols: 's = semi-perimeter; a, b, c = side lengths' },
      },
      {
        num: 11,
        title: 'Surface Areas and Volumes (Cones, Spheres & Hemispheres)',
        keyThemes: ['Right Circular Cone: Curved Surface Area πrl, Total Surface Area πr(l + r), Volume ⅓πr²h', 'Sphere: Surface Area 4πr², Volume 4/3 πr³', 'Hemisphere: CSA 2πr², TSA 3πr², Volume ⅔πr³'],
        coreFormulaOrRule: { name: 'Curved Surface Area & Volume of Cone', expression: 'CSA = πrl,   TSA = πr(l + r),   V = ⅓πr²h   where l = √(r² + h²)', symbols: 'r = radius, h = height, l = slant height' },
      },
      {
        num: 12,
        title: 'Sequences, Data Handling & Introduction to Probability',
        keyThemes: ['Arithmetic Sequences and Number Patterns', 'Data Representation: Bar Graphs, Histograms of Uniform and Varying Widths', 'Empirical and Theoretical Probability P(E) = n(E) / n(S)'],
        coreFormulaOrRule: { name: 'Classical Probability Formula', expression: 'P(E) = (Number of favorable outcomes) / (Total number of elementary outcomes)', symbols: '0 ≤ P(E) ≤ 1' },
      },
    ],
  },
  {
    classNum: 9,
    subjectId: 'science',
    bookTitle: 'Exploration (जिज्ञासा) — Textbook of Science for Grade 9',
    edition: 'NCERT 2026–27 Official Edition',
    sourceUrl: 'https://ncert.nic.in/textbook.php',
    chapters: [
      { num: 1, title: 'Entering the World of Secondary Science (Matter & Inquiry)', keyThemes: ['States of Matter: Solids, Liquids, Gases', 'Latent Heat of Fusion and Vaporisation', 'Evaporation, Sublimation & Cooling Effect'] },
      { num: 2, title: 'Cell: The Building Block of Life', keyThemes: ['Discovery of Cell (Robert Hooke, Leeuwenhoek)', 'Plasma Membrane (Osmosis & Diffusion), Cell Wall & Nucleus', 'Cell Organelles: Mitochondria (ATP), Plastids, ER, Golgi, Lysosomes & Vacuoles'] },
      { num: 3, title: 'Tissues in Action', keyThemes: ['Plant Tissues: Meristematic (Apical, Lateral, Intercalary) & Permanent (Parenchyma, Collenchyma, Sclerenchyma, Xylem, Phloem)', 'Animal Tissues: Epithelial, Connective (Blood, Bone, Cartilage), Muscular & Nervous (Neuron)'] },
      { num: 4, title: 'Describing Motion Around Us', keyThemes: ['Distance vs Displacement, Speed vs Velocity', 'Uniform vs Non-Uniform Accelerated Motion', 'Three Kinematic Equations: v = u + at, s = ut + ½at², v² - u² = 2as'] },
      { num: 5, title: 'Exploring Mixtures and their Separation', keyThemes: ['Elements and Compounds vs Homogeneous & Heterogeneous Mixtures', 'True Solutions, Colloids (Tyndall Effect) and Suspensions', 'Concentration of Solution: Mass % and Volume %'] },
      {
        num: 6,
        title: 'How Forces Affect Motion & Gravitation',
        keyThemes: ['Balanced vs Unbalanced Forces, Galileo’s Law of Inertia', 'Newton’s Three Laws of Motion (F = ma, Momentum p = mv)', 'Universal Law of Gravitation (F = G M m / d²), Free Fall (g ≈ 9.8 m/s²), Mass vs Weight, Buoyancy & Archimedes’ Principle'],
        coreFormulaOrRule: { name: "Newton's Second Law & Universal Gravitation", expression: 'F = m × a   |   F = G M m / d²   |   g = G M / R²', symbols: 'G = 6.67 × 10⁻¹¹ N·m²/kg²' },
      },
      {
        num: 7,
        title: 'Work, Energy and Simple Machines',
        keyThemes: ['Scientific Definition of Work: W = F × s', 'Kinetic Energy (KE = ½mv²) and Potential Energy (PE = mgh)', 'Law of Conservation of Energy, Power (P = W/t in Watts) and Mechanical Advantage of Levers/Pulleys'],
        coreFormulaOrRule: { name: 'Work-Energy Theorem & Conservation Law', expression: 'W = F·s,  KE = ½mv²,  PE = mgh,  Total Energy = KE + PE = constant', symbols: '1 Joule = 1 N·m; 1 Watt = 1 J/s' },
      },
      { num: 8, title: 'Journey Inside the Atom', keyThemes: ['Discovery of Electron (Thomson), Proton (Goldstein), and Neutron (Chadwick)', 'Thomson & Rutherford Scattering Models and Nuclear Hypothesis', 'Bohr’s Model of Atom (Energy Levels & 2n² Rule), Atomic Number (Z), Mass Number (A), Isotopes & Isobars'] },
      { num: 9, title: 'Atomic Foundations of Matter', keyThemes: ['Law of Conservation of Mass (Lavoisier) and Law of Constant Proportions (Proust)', 'Dalton’s Atomic Theory, Atomic Mass Unit (u)', 'Writing Chemical Formulas via Valency Cross-Over & Molecular Mass'] },
      {
        num: 10,
        title: 'Sound Waves: Characteristics and Applications',
        keyThemes: ['Longitudinal Waves: Compressions & Rarefactions', 'Wavelength (λ), Frequency (ν), Amplitude, and Wave Velocity (v = λν)', 'Reflection of Sound, Echo (Minimum Distance 17.2 m in air at 22°C), Reverberation & Ultrasound Sonar Applications'],
        coreFormulaOrRule: { name: 'Wave Speed & Echo Distance', expression: 'v = λ × ν = λ / T   |   d_min = (v × 0.1 s) / 2 ≈ 17.2 m', symbols: 'v = sound velocity, λ = wavelength, ν = frequency' },
      },
      { num: 11, title: 'Reproduction: How Life Continues', keyThemes: ['Asexual vs Sexual Reproduction in Living Organisms', 'Mitosis (Equational Growth) vs Meiosis (Gamete Formation)', 'Vegetative Propagation, Fission, Budding, Spore Formation & Flowering Plant Pollination'] },
      { num: 12, title: 'Patterns in Life: Diversity and Classification', keyThemes: ['Need for Biological Classification and Binomial Nomenclature', 'Five Kingdoms (Monera, Protista, Fungi, Plantae, Animalia)', 'Evolutionary Traits and Environmental Adaptations'] },
      { num: 13, title: 'Earth as a System: Energy, Matter and Life', keyThemes: ['Biogeochemical Cycles: Carbon, Nitrogen, and Water Cycles', 'Greenhouse Effect, Ozone Layer Dynamics & Environmental Balance', 'Sustainable Crop Improvement, Organic Farming, and Animal Husbandry'] },
    ],
  },
  {
    classNum: 9,
    subjectId: 'social-science',
    bookTitle: 'Understanding Society: India and Beyond (Part 1 & 2)',
    edition: 'NCERT 2026–27 Official Edition',
    sourceUrl: 'https://ncert.nic.in/textbook.php',
    chapters: [
      { num: 1, title: "Understanding Social Science & Shaping of the Earth's Surface (Geography)", keyThemes: ['Interdisciplinary Nature of Social Sciences', 'Internal and External Forces Shaping Landforms', 'Physiographic Divisions of India: Himalayas, Northern Plains, Peninsular Plateau, Coastal Plains & Islands'] },
      { num: 2, title: 'Atmosphere, Climate, Monsoon & Oceans and Life (Geography)', keyThemes: ['Atmospheric Composition, Heat Zones & Pressure Belts', 'Mechanism of the Indian Monsoon (ITCZ, Jet Streams, Advancing & Retreating Monsoons)', 'Himalayan and Peninsular Drainage, Marine Ecosystems & Oceanic Resources'] },
      { num: 3, title: 'Early Humans, Beginning of Civilisation & India and the World (History)', keyThemes: ['Hunter-Gatherers, Neolithic Agriculture & Urban Origins', 'Harappan Civilisation: Town Planning, Drainage, Trade & Craftsmanship', 'India and the Ancient World (1900 BCE–1200 CE): Cultural Exchanges, Silk Route & Maritime Networks'] },
      { num: 4, title: 'State, Society, Resistance and Resilience (Up to 1700 CE) & Modern Revolutions (History)', keyThemes: ['State Formation, Regional Kingdoms & Social Dynamics', 'Resistance and Resilience in Medieval India', 'French Revolution (1789), Rise of Democracy, Socialism & Industrial Transformations'] },
      { num: 5, title: 'Democracy, Constitutional Design & Elections (Political Science)', keyThemes: ['What is Democracy? Why Democracy? Core Principles & Universal Adult Suffrage', 'Drafting of the Indian Constitution, Preamble Values & Fundamental Rights', 'Free and Fair Electoral System, Role of the Election Commission of India'] },
      { num: 6, title: 'Governance, Working of Institutions & Public Policy (Political Science)', keyThemes: ['Three Organs of State: Legislature (Parliament), Executive (Prime Minister & Cabinet), Judiciary (Supreme Court)', 'Judicial Review and Independence of the Judiciary', 'Decentralisation, Panchayati Raj and Formulation of Public Policies for Social Justice'] },
      { num: 7, title: 'Building Blocks in Economics: The Problem of Choice & People as Resource (Economics)', keyThemes: ['Scarcity, Opportunity Cost and the Problem of Choice', 'Four Factors of Production: Land, Labour, Physical Capital, Human Capital', 'Investment in Education, Skill Development, Health, and Types of Unemployment (Disguised, Seasonal)'] },
      { num: 8, title: 'The Price Puzzle: What Drives the Market & Food Security in India (Economics)', keyThemes: ['Demand, Supply, Market Equilibrium and Price Determination', 'Poverty Line Determination and Anti-Poverty Programmes', 'Food Security System: Minimum Support Price (MSP), Buffer Stock (FCI), and Public Distribution System (PDS)'] },
    ],
  },
  {
    classNum: 9,
    subjectId: 'english',
    bookTitle: 'Kaveri — English Textbook for Grade 9',
    edition: 'NCERT 2026–27 Official Edition',
    sourceUrl: 'https://ncert.nic.in/textbook.php',
    chapters: [
      { num: 1, title: 'How I Taught My Grandmother to Read (Sudha Murty)', keyThemes: ['Adult Literacy and the Joy of Learning', 'Determination, Gratitude and Respect for Teachers', 'Intergenerational Bonding and Traditional Values'] },
      { num: 2, title: 'The Pot Maker & Poetic Reflections', keyThemes: ['Traditional Craftsmanship, Dignity of Labour & Pottery Heritage', 'Artistic Dedication and Creative Expression', 'Figures of Speech, Metaphor, and Imagery'] },
      { num: 3, title: 'Winds of Change', keyThemes: ['Facing Adversity with Courage and Resilience', 'Social Transformation and Modern Perspectives', 'Narrative Techniques and Character Development'] },
      { num: 4, title: 'Vitamin-M (Mindfulness, Values & Well-Being)', keyThemes: ['Mental Health, Mindfulness and Emotional Intelligence', 'Empathy, Kindness, and Humane Values', 'Reflective Essay Writing and Vocabulary in Context'] },
      { num: 5, title: 'The World of Limitless Possibilities', keyThemes: ['Scientific Curiosity, Innovation and Inclusivity', 'Breaking Stereotypes and Overcoming Physical Barriers', 'Formal Letter Writing and Speech Delivery Formats'] },
      { num: 6, title: 'Twin Melodies (Indian Classical Traditions & Harmony)', keyThemes: ['Indian Classical Musical Heritage (Hindustani and Carnatic)', 'Harmony, Cultural Synthesis and Dedication to Art', 'Reading Comprehension and Descriptive Writing'] },
      { num: 7, title: 'Carrier of Words (Language, Media & Storytelling)', keyThemes: ['Power of Words in Journalism, Literature and Digital Media', 'Critical Thinking, Fact-Checking and Responsible Communication', 'Report Writing and Dialogue Construction'] },
      { num: 8, title: 'Follow That Dream (Aspirations & Leadership)', keyThemes: ['Pursuing Ambitions with Integrity, Hard Work and Perseverance', 'Biographical Sketches of Inspiring Indian Pioneers', 'Grammar: Reported Speech, Active-Passive Voice, and Modals'] },
    ],
  },
  {
    classNum: 9,
    subjectId: 'hindi',
    bookTitle: 'Ganga (गंगा) — कक्षा 9 हिंदी पाठ्यपुस्तक',
    edition: 'NCERT 2026–27 Official Edition',
    sourceUrl: 'https://ncert.nic.in/textbook.php',
    chapters: [
      { num: 1, title: 'गद्य खंड: दो बैलों की कथा (मुंशी प्रेमचंद) एवं क्या लिखूँ? (पदमलाल पुन्नालाल बख्शी)', keyThemes: ['हीरा और मोती की मित्रता एवं स्वतंत्रता के लिए स्वाभिमान', 'निबंध-रचना की कला, भाषा-शैली एवं मौलिक चिंतन'] },
      { num: 2, title: 'गद्य खंड: संवादहीन (संवेदना) एवं ऐसी भी बातें होती हैं (लता मंगेशकर से साक्षात्कार)', keyThemes: ['आधुनिक एकाकी जीवन में संवादहीनता का संकट', 'स्वर-कोकिला लता मंगेशकर का संगीत-साधना, विनम्रता व जीवन-दर्शन'] },
      { num: 3, title: 'गद्य खंड: आखिरी चट्टान तक (मोहन राकेश), रीढ़ की हड्डी (जगदीशचंद्र माथुर) एवं मैं और मेरा देश (कन्हैयालाल मिश्र)', keyThemes: ['कन्याकुमारी के सूर्यास्त व प्राकृतिक सौंदर्य का यात्रा-वृत्तांत', 'नारी-शिक्षा, स्वाभिमान व विवाह के ढोंग पर प्रहार', 'राष्ट्रीय चरित्र व देश के प्रति नागरिक कर्तव्य'] },
      { num: 4, title: 'काव्य खंड: रैदास के पद एवं राम-लक्ष्मण-परशुराम संवाद (गोस्वामी तुलसीदास)', keyThemes: ['प्रभु जी तुम चंदन हम पानी — संत रैदास की अनन्य भक्ति', 'रामचरितमानस के बालकांड से धनुष-भंग उपरांत लक्ष्मण-परशुराम का ओजस्वी संवाद'] },
      { num: 5, title: 'काव्य खंड: भारति, जय, विजयकरे (निराला), झाँसी की रानी (सुभद्रा कुमारी चौहान) एवं घर की याद (भवानी प्रसाद मिश्र)', keyThemes: ['सरस्वती वंदना एवं राष्ट्रीय नवजागरण', 'रानी लक्ष्मीबाई का शौर्य, 1857 का संग्राम', 'जेल से परिवार की आत्मीय स्मृतियों का भावुक चित्रण'] },
    ],
  },
  {
    classNum: 9,
    subjectId: 'computer-science',
    bookTitle: 'Computer Applications & AI Foundations (CBSE Codes 165 & 417)',
    edition: 'CBSE 2026–27 Updated Curriculum',
    sourceUrl: 'https://cbseacademic.nic.in',
    chapters: [
      { num: 1, title: 'Computer Systems Architecture, OS & Memory Hierarchy', keyThemes: ['Von Neumann Architecture: CPU (ALU, CU, Registers), System Bus', 'RAM vs ROM, Cache Memory, Solid-State Drives (SSD)', 'Operating System Functions, File Systems, Open-Source vs Proprietary Software'] },
      { num: 2, title: 'Cyber Safety, Digital Citizenship & AI Ethics', keyThemes: ['Safe Browsing, Phishing, Ransomware, Two-Factor Authentication (2FA)', 'Digital Footprint, Privacy Laws (DPDP Act), Cyberbullying & Reporting', 'Artificial Intelligence Ethics: Bias, Fairness, and Sustainable AI'] },
      { num: 3, title: 'Python Programming & AI Project Cycle', keyThemes: ['Python Variables, Data Types (int, float, str, list), Operators', 'Conditional Decision Making (if-elif-else) and Loops (for, while)', 'AI Project Cycle: Problem Scoping, Data Acquisition, Data Exploration, Modelling, and Evaluation'] },
    ],
  },

  // =========================================================================
  // CLASS 10 COMPLETE NCERT RATIONALISED BOARD SYLLABUS
  // =========================================================================
  {
    classNum: 10,
    subjectId: 'mathematics',
    bookTitle: 'Mathematics — Textbook for Class X (NCERT Rationalised)',
    edition: 'NCERT Rationalised Edition',
    sourceUrl: 'https://ncert.nic.in/textbook.php?jemh1=0-14',
    chapters: [
      { num: 1, title: 'Real Numbers', keyThemes: ['Fundamental Theorem of Arithmetic', 'HCF × LCM = a × b', 'Irrationality Proofs of √2, √3, √5'] },
      {
        num: 2,
        title: 'Polynomials',
        keyThemes: ['Geometrical Meaning of Zeroes of a Polynomial (X-axis Intersections)', 'Relationship Between Zeroes and Coefficients of a Quadratic Polynomial (α + β = -b/a, αβ = c/a)'],
        coreFormulaOrRule: { name: 'Quadratic Zero-Coefficient Relations', expression: 'α + β = -b / a   and   α · β = c / a   |   p(x) = k[x² - (α + β)x + αβ]', symbols: 'For ax² + bx + c = 0 (a ≠ 0)' },
      },
      {
        num: 3,
        title: 'Pair of Linear Equations in Two Variables',
        keyThemes: ['Graphical Consistency Conditions (Intersecting, Coincident, Parallel Lines)', 'Algebraic Solution by Substitution and Elimination Methods'],
        coreFormulaOrRule: { name: 'Consistency Ratios of Linear Pair', expression: 'a₁/a₂ ≠ b₁/b₂ (Unique) | a₁/a₂ = b₁/b₂ = c₁/c₂ (Infinite) | a₁/a₂ = b₁/b₂ ≠ c₁/c₂ (No Solution)', symbols: 'For a₁x + b₁y + c₁ = 0 and a₂x + b₂y + c₂ = 0' },
      },
      {
        num: 4,
        title: 'Quadratic Equations',
        keyThemes: ['Solution by Factorisation and Sridharacharya’s Quadratic Formula', 'Discriminant D = b² - 4ac & Nature of Roots (Two Distinct Real, Two Equal Real, No Real Roots)'],
        coreFormulaOrRule: { name: 'Quadratic Formula & Discriminant', expression: 'x = [-b ± √(b² - 4ac)] / (2a)   |   D = b² - 4ac', symbols: 'D > 0: 2 distinct real roots; D = 0: 2 equal roots; D < 0: no real roots' },
      },
      {
        num: 5,
        title: 'Arithmetic Progressions',
        keyThemes: ['Common Difference d = a_{k+1} - a_k', 'nth Term Formula a_n = a + (n - 1)d', 'Sum of First n Terms of an AP: S_n = (n/2)[2a + (n - 1)d] = (n/2)(a + l)'],
        coreFormulaOrRule: { name: 'Arithmetic Progression (AP) Formulas', expression: 'a_n = a + (n - 1)d   |   S_n = (n / 2)[2a + (n - 1)d] = (n / 2)(a + l)', symbols: 'a = first term, d = common difference, l = last term' },
      },
      {
        num: 6,
        title: 'Triangles',
        keyThemes: ['Basic Proportionality Theorem (Thales’s Theorem: AD/DB = AE/EC)', 'AAA, AA, SSS, and SAS Similarity Criteria for Triangles'],
        coreFormulaOrRule: { name: 'Basic Proportionality Theorem (Thales Theorem)', expression: 'In ΔABC, if DE ∥ BC, then AD / DB = AE / EC', symbols: 'Line parallel to one side divides the other two sides in the same ratio' },
      },
      {
        num: 7,
        title: 'Coordinate Geometry',
        keyThemes: ['Distance Formula Between (x₁, y₁) and (x₂, y₂)', 'Section Formula (Internal Division in Ratio m₁ : m₂) & Midpoint Formula'],
        coreFormulaOrRule: { name: 'Distance & Section Formulas', expression: 'd = √[(x₂ - x₁)² + (y₂ - y₁)²]   |   P(x,y) = ((m₁x₂+m₂x₁)/(m₁+m₂), (m₁y₂+m₂y₁)/(m₁+m₂))', symbols: 'Midpoint M = ((x₁+x₂)/2, (y₁+y₂)/2)' },
      },
      {
        num: 8,
        title: 'Introduction to Trigonometry',
        keyThemes: ['Six Trigonometric Ratios (sin, cos, tan, cosec, sec, cot)', 'Exact Values at 0°, 30°, 45°, 60°, 90°', 'Three Fundamental Pythagorean Trigonometric Identities'],
        coreFormulaOrRule: { name: 'Pythagorean Trigonometric Identities', expression: 'sin²θ + cos²θ = 1  |  1 + tan²θ = sec²θ  |  1 + cot²θ = cosec²θ', symbols: 'Valid for all acute angles θ' },
      },
      {
        num: 9,
        title: 'Some Applications of Trigonometry',
        keyThemes: ['Line of Sight, Angle of Elevation & Angle of Depression', 'Heights and Distances Problems Using Right Triangles'],
      },
      {
        num: 10,
        title: 'Circles',
        keyThemes: ['Tangent to a Circle is Perpendicular to the Radius at the Point of Contact (OP ⊥ XY)', 'Lengths of Two Tangents Drawn from an External Point to a Circle are Equal (PA = PB)'],
      },
      {
        num: 11,
        title: 'Areas Related to Circles',
        keyThemes: ['Length of an Arc of a Sector: l = (θ/360°) × 2πr', 'Area of a Sector: A = (θ/360°) × πr²', 'Area of a Segment = Area of Sector - Area of Corresponding Triangle'],
        coreFormulaOrRule: { name: 'Arc Length & Sector Area', expression: 'Arc l = (θ / 360°) × 2πr   |   Sector Area = (θ / 360°) × πr²', symbols: 'θ = central angle in degrees' },
      },
      {
        num: 12,
        title: 'Surface Areas and Volumes',
        keyThemes: ['Surface Area and Volume of Combinations of Solids (Cone + Hemisphere, Cylinder + Hemispheres)'],
      },
      {
        num: 13,
        title: 'Statistics',
        keyThemes: ['Mean of Grouped Data (Direct, Assumed Mean & Step-Deviation Methods)', 'Mode and Median of Grouped Frequency Distributions', 'Empirical Relationship: 3 Median = Mode + 2 Mean'],
        coreFormulaOrRule: { name: 'Grouped Mode, Median & Empirical Relation', expression: '3 Median = Mode + 2 Mean  |  Median = l + [(N/2 - cf)/f]×h  |  Mode = l + [(f₁-f₀)/(2f₁-f₀-f₂)]×h', symbols: 'l = lower limit, h = class size' },
      },
      {
        num: 14,
        title: 'Probability',
        keyThemes: ['Classical Theoretical Probability P(E) = n(E)/n(S)', 'Complementary Events P(E) + P(not E) = 1', 'Coins, Dice, Playing Cards & Number Problems'],
      },
    ],
  },
  {
    classNum: 10,
    subjectId: 'science',
    bookTitle: 'Science — Textbook for Class X (NCERT Rationalised)',
    edition: 'NCERT Rationalised Edition',
    sourceUrl: 'https://ncert.nic.in/textbook.php?jesc1=0-13',
    chapters: [
      { num: 1, title: 'Chemical Reactions and Equations', keyThemes: ['Balancing Equations', 'Combination, Decomposition, Displacement, Double Displacement & Redox Reactions'] },
      {
        num: 2,
        title: 'Acids, Bases and Salts',
        keyThemes: ['Chemical Properties of Acids & Bases with Metals, Carbonates & Oxides', 'pH Scale (0 to 14) & Importance of pH in Everyday Life', 'Chlor-Alkali Process (NaOH), Bleaching Powder (CaOCl₂), Baking Soda (NaHCO₃), Washing Soda (Na₂CO₃·10H₂O) & Plaster of Paris (CaSO₄·½H₂O)'],
        coreFormulaOrRule: { name: 'Plaster of Paris Hydration Reaction', expression: 'CaSO₄·½H₂O (Plaster of Paris) + 1½ H₂O → CaSO₄·2H₂O (Gypsum)', symbols: 'Heated gypsum at 373 K forms Plaster of Paris' },
      },
      {
        num: 3,
        title: 'Metals and Non-metals',
        keyThemes: ['Physical & Chemical Properties, Amphoteric Oxides (Al₂O₃, ZnO)', 'Reactivity Series of Metals', 'Ionic Bond Formation (Electron Transfer) & Properties of Ionic Compounds', 'Metallurgy: Calcination vs Roasting, Thermit Reaction (Fe₂O₃ + 2Al) & Electrolytic Refining'],
      },
      {
        num: 4,
        title: 'Carbon and its Compounds',
        keyThemes: ['Covalent Bonding & Versatile Nature of Carbon (Catenation & Tetravalency)', 'Saturated vs Unsaturated Hydrocarbons, Homologous Series & Functional Groups', 'Chemical Properties: Combustion, Oxidation, Addition (Hydrogenation) & Substitution', 'Ethanol, Ethanoic Acid (Esterification & Saponification) & Cleansing Action of Soaps (Micelles)'],
      },
      {
        num: 5,
        title: 'Life Processes',
        keyThemes: ['Autotrophic & Heterotrophic Nutrition', 'Aerobic vs Anaerobic Breakdown of Glucose (Pyruvate Pathways)', 'Double Circulation in Human Heart & Xylem/Phloem Transport', 'Structure and Functioning of a Nephron in Human Kidneys'],
      },
      {
        num: 6,
        title: 'Control and Coordination',
        keyThemes: ['Neuron Structure, Synapse & Reflex Arc', 'Regions of the Human Brain (Forebrain, Midbrain, Hindbrain)', 'Plant Tropisms & Phytohormones (Auxin, Gibberellin, Cytokinin, Abscisic Acid)', 'Human Endocrine System & Feedback Mechanism'],
      },
      {
        num: 7,
        title: 'How do Organisms Reproduce?',
        keyThemes: ['Fission, Fragmentation, Regeneration, Budding, Vegetative Propagation & Spore Formation', 'Sexual Reproduction in Flowering Plants (Double Fertilisation) & Human Reproductive System'],
      },
      {
        num: 8,
        title: 'Heredity',
        keyThemes: ['Mendel’s Monohybrid Cross (3:1 Phenotypic Ratio, 1:2:1 Genotypic Ratio) & Dihybrid Cross (9:3:3:1)', 'Laws of Dominance, Segregation, and Independent Assortment', 'Sex Determination in Humans (XX / XY)'],
      },
      {
        num: 9,
        title: 'Light — Reflection and Refraction',
        keyThemes: ['Ray Diagrams & Mirror Formula (1/v + 1/u = 1/f) for Concave and Convex Mirrors', 'Snell’s Law of Refraction (sin i / sin r = n₂₁) & Absolute Refractive Index (n = c/v)', 'Lens Formula (1/v - 1/u = 1/f), Magnification & Power of a Lens (P = 1/f in Dioptres)'],
        coreFormulaOrRule: { name: 'Mirror Formula, Lens Formula & Lens Power', expression: 'Mirror: 1/v + 1/u = 1/f  |  Lens: 1/v - 1/u = 1/f  |  Power P = 1 / f(in m) Dioptre', symbols: 'New Cartesian Sign Convention applies' },
      },
      {
        num: 10,
        title: 'The Human Eye and the Colourful World',
        keyThemes: ['Power of Accommodation & Defects of Vision: Myopia (Concave Lens), Hypermetropia (Convex Lens) & Presbyopia', 'Refraction & Dispersion Through a Glass Prism', 'Atmospheric Refraction (Twinkling of Stars, Advanced Sunrise) & Tyndall Scattering'],
      },
      {
        num: 11,
        title: 'Electricity',
        keyThemes: ['Electric Current (I = Q/t), Potential Difference (V = W/Q) & Ohm’s Law (V = IR)', 'Resistivity (R = ρ l / A), Series (R_s = R₁+R₂+...) & Parallel (1/R_p = 1/R₁+1/R₂+...) Combinations', 'Joule’s Law of Heating (H = I²Rt) & Electric Power (P = VI = I²R = V²/R)'],
        coreFormulaOrRule: { name: "Ohm's Law, Resistivity & Joule's Law of Heating", expression: 'V = I R,   R = ρ(l / A),   H = I² R t,   P = V I = I² R = V² / R', symbols: '1 kWh = 1 commercial unit = 3.6 × 10⁶ J' },
      },
      {
        num: 12,
        title: 'Magnetic Effects of Electric Current',
        keyThemes: ['Magnetic Field Lines Around Straight Conductor & Solenoid', 'Right-Hand Thumb Rule & Fleming’s Left-Hand Rule (Force on Current-Carrying Conductor)', 'Domestic Electric Circuits (Live, Neutral, Earth Wire, Fuse & Overloading/Short-Circuiting)'],
      },
      {
        num: 13,
        title: 'Our Environment',
        keyThemes: ['Ecosystem Components, Trophic Levels & Lindeman’s 10% Energy Law', 'Biological Magnification (Biomagnification)', 'Ozone Layer Depletion (CFCs) & Biodegradable vs Non-Biodegradable Waste Management'],
      },
    ],
  },
  {
    classNum: 10,
    subjectId: 'social-science',
    bookTitle: 'India and the Contemporary World II / Contemporary India II / Democratic Politics II / Understanding Economic Development',
    edition: 'NCERT Rationalised Edition',
    sourceUrl: 'https://ncert.nic.in/textbook.php',
    chapters: [
      { num: 1, title: 'The Rise of Nationalism in Europe (History)', keyThemes: ['Frédéric Sorrieu’s Vision, Napoleonic Code (1804), Treaty of Vienna (1815), Unification of Italy (Mazzini, Cavour, Garibaldi) & Unification of Germany (Bismarck)'] },
      { num: 2, title: 'Nationalism in India (History)', keyThemes: ['Satyagraha, Rowlatt Act & Jallianwala Bagh (1919), Non-Cooperation-Khilafat Movement, Salt March / Civil Disobedience Movement (1930) & Sense of Collective Belonging'] },
      { num: 3, title: 'The Making of a Global World, Industrialisation & Print Culture (History)', keyThemes: ['Silk Routes, Corn Laws, Bretton Woods Institutions, Gutenberg’s Printing Press & Print Culture in India'] },
      { num: 4, title: 'Resources and Development, Forest, Water & Agriculture (Geography)', keyThemes: ['Soil Types of India (Alluvial, Black, Red/Yellow, Laterite, Arid, Forest)', 'Multi-Purpose River Projects, Rainwater Harvesting & Cropping Seasons (Rabi, Kharif, Zaid)'] },
      { num: 5, title: 'Minerals, Energy Resources, Manufacturing Industries & Lifelines (Geography)', keyThemes: ['Ferrous vs Non-Ferrous Minerals, Conventional vs Non-Conventional Energy (Solar, Wind, Biogas)', 'Iron & Steel, Textile & IT Industries, Roadways, Railways, Pipelines, Waterways & Airways'] },
      { num: 6, title: 'Power Sharing & Federalism (Democratic Politics II)', keyThemes: ['Belgium Accommodation Model vs Sri Lanka Majoritarianism, Horizontal & Vertical Power Sharing', 'Union List, State List, Concurrent List & Decentralisation (1992 73rd/74th Amendments)'] },
      { num: 7, title: 'Gender, Religion, Caste, Political Parties & Outcomes of Democracy (Civics)', keyThemes: ['Secular State, National vs State Parties, Functions & Reforms of Political Parties, Accountable/Responsive/Legitimate Government'] },
      { num: 8, title: 'Development, Sectors of the Indian Economy, Money & Credit, and Globalisation (Economics)', keyThemes: ['Per Capita Income vs UNDP Human Development Index (HDI)', 'Primary/Secondary/Tertiary & Organised/Unorganised Sectors, RBI Supervision of Formal Credit, Self-Help Groups (SHGs) & MNCs/WTO'] },
    ],
  },
  {
    classNum: 10,
    subjectId: 'english',
    bookTitle: 'First Flight & Footprints Without Feet (NCERT)',
    edition: 'NCERT Rationalised Edition',
    sourceUrl: 'https://ncert.nic.in/textbook.php',
    chapters: [
      { num: 1, title: 'A Letter to God (G.L. Fuentes), Dust of Snow & Fire and Ice (Robert Frost)', keyThemes: ['Lencho’s unshakeable faith and situational irony', 'Symbolism of nature and human emotions in Robert Frost’s poems'] },
      { num: 2, title: 'Nelson Mandela: Long Walk to Freedom & A Tiger in the Zoo', keyThemes: ['Triumph over Apartheid, twin obligations, and courage as triumph over fear'] },
      { num: 3, title: 'From the Diary of Anne Frank, Glimpses of India, Madam Rides the Bus & The Sermon at Benares', keyThemes: ['Anne’s diary "Kitty", Coorg/Goa/Assam heritage, Valli’s bus journey & Gautama Buddha’s Kisa Gotami parable'] },
    ],
  },
  {
    classNum: 10,
    subjectId: 'hindi',
    bookTitle: 'Kshitij Bhag 2 & Kritika Bhag 2 (NCERT)',
    edition: 'NCERT Rationalised Edition',
    sourceUrl: 'https://ncert.nic.in/textbook.php',
    chapters: [
      { num: 1, title: 'सूरदास के पद एवं राम-लक्ष्मण-परशुराम संवाद (तुलसीदास)', keyThemes: ['भ्रमरगीत से उद्धव-गोपी संवाद', 'रामचरितमानस के बालकांड से धनुष-भंग प्रसंग'] },
      { num: 2, title: 'उत्साह और अट नहीं रही है (निराला) एवं यह दंतुरहित मुस्कान (नागार्जुन)', keyThemes: ['छायावादी एवं प्रगतिवादी काव्य सौंदर्य, अलंकार एवं वाच्य'] },
      { num: 3, title: 'नेताजी का चश्मा (स्वयं प्रकाश), बालगोबिन भगत (रामवृक्ष बेनीपुरी) एवं मन्नू भंडारी', keyThemes: ['कैप्टन चश्मेवाले की देशभक्ति, बालगोबिन भगत का लोक-संस्कृति व समाज-सुधारक व्यक्तित्व'] },
    ],
  },
  {
    classNum: 10,
    subjectId: 'computer-science',
    bookTitle: 'Computer Applications (CBSE Code 165)',
    edition: 'CBSE Rationalised Curriculum',
    sourceUrl: 'https://cbseacademic.nic.in',
    chapters: [
      { num: 1, title: 'Internet Basics & Network Protocols (TCP/IP, HTTP, HTTPS, FTP, SMTP, POP3, SSH)', keyThemes: ['WWW, Web Servers, URLs, Packet Switching & Secure Protocols'] },
      { num: 2, title: 'HTML5 Document Structure, Lists, Tables, Links, Images, Audio/Video & Forms', keyThemes: ['Semantic Tags, Ordered/Unordered/Description Lists, Table Rowspan/Colspan & Form Controls'] },
      { num: 3, title: 'Cascading Style Sheets (CSS) & Cyber Ethics', keyThemes: ['Inline, Internal & External CSS, Box Model, Open Source Licences (GPL, Apache, MIT), Plagiarism & Digital Divide'] },
    ],
  },

  // =========================================================================
  // CLASS 11 COMPLETE NCERT RATIONALISED SYLLABUS (ALL STREAMS)
  // =========================================================================
  {
    classNum: 11,
    subjectId: 'physics',
    bookTitle: 'Physics Part I & II — Class XI (NCERT Rationalised)',
    edition: 'NCERT Rationalised Edition',
    sourceUrl: 'https://ncert.nic.in/textbook.php?keph1=0-7',
    chapters: [
      { num: 1, title: 'Units and Measurements', keyThemes: ['SI Base Units', 'Significant Figures', 'Dimensional Analysis & Homogeneity Principle'] },
      {
        num: 2,
        title: 'Motion in a Straight Line',
        keyThemes: ['Instantaneous Velocity (v = dx/dt) & Acceleration (a = dv/dt)', 'Calculus Derivation of Kinematic Equations', 'Free Fall & Stopping Distance (d_s = u² / 2a)'],
        coreFormulaOrRule: { name: 'Calculus Kinematic Relations & Stopping Distance', expression: 'v = dx/dt,  a = dv/dt = v(dv/dx),  x_nth = u + (a/2)(2n - 1)', symbols: 'Stopping distance d_s ∝ u²' },
      },
      {
        num: 3,
        title: 'Motion in a Plane',
        keyThemes: ['Vectors: Triangle & Parallelogram Law of Vector Addition (R = √(A²+B²+2AB cos θ))', 'Projectile Motion (Time of Flight T, Maximum Height H, Horizontal Range R)', 'Uniform Circular Motion & Centripetal Acceleration (a_c = v²/r = ω²r)'],
        coreFormulaOrRule: { name: 'Projectile Motion Equations', expression: 'T = (2u sin θ)/g,   H = (u² sin²θ)/(2g),   R = (u² sin 2θ)/g', symbols: 'Maximum horizontal range R_max = u²/g occurs at θ = 45°' },
      },
      {
        num: 4,
        title: 'Laws of Motion',
        keyThemes: ['Impulse-Momentum Theorem (J = F Δt = Δp)', 'Law of Conservation of Linear Momentum', 'Static vs Kinetic Friction (f_s ≤ μ_s N, f_k = μ_k N) & Banking of Roads (v_max = √[Rg(μ_s + tan θ)/(1 - μ_s tan θ)])'],
      },
      {
        num: 5,
        title: 'Work, Energy and Power',
        keyThemes: ['Scalar (Dot) Product W = F · d = Fd cos θ', 'Work Done by a Variable Force (W = ∫ F(x) dx) & Spring Potential Energy (U = ½kx²)', 'Conservative vs Non-Conservative Forces & Elastic vs Inelastic Collisions in 1D and 2D'],
      },
      {
        num: 6,
        title: 'System of Particles and Rotational Motion',
        keyThemes: ['Centre of Mass (R_cm = ∑m_i r_i / M)', 'Torque (τ = r × F) & Angular Momentum (L = r × p = Iω, dL/dt = τ_ext)', 'Moment of Inertia (I = ∑m_i r_i²) & Rotational Kinetic Energy (K = ½Iω²)'],
      },
      {
        num: 7,
        title: 'Gravitation',
        keyThemes: ['Kepler’s Three Laws of Planetary Motion', 'Variation of g with Altitude and Depth', 'Gravitational Potential Energy (U = -GMm/r), Escape Speed (v_e = √(2gR) ≈ 11.2 km/s) & Orbital Velocity (v_o = √(GM/r))'],
        coreFormulaOrRule: { name: 'Escape Speed & Orbital Speed Relation', expression: 'v_e = √(2GM / R) = √(2gR) = √2 × v_o (near surface)', symbols: 'For Earth, v_e ≈ 11.2 km/s' },
      },
      {
        num: 8,
        title: 'Mechanical Properties of Solids',
        keyThemes: ['Stress, Strain & Hooke’s Law', 'Young’s Modulus (Y), Bulk Modulus (B), Shear Modulus (G) & Elastic Potential Energy Density (u = ½ × Stress × Strain)'],
      },
      {
        num: 9,
        title: 'Mechanical Properties of Fluids',
        keyThemes: ['Pascal’s Law & Hydraulic Lift', 'Equation of Continuity (A₁v₁ = A₂v₂) & Bernoulli’s Principle (P + ½ρv² + ρgh = constant)', 'Viscosity (Stokes’ Law & Terminal Velocity) and Surface Tension / Excess Pressure in Drops & Bubbles'],
      },
      {
        num: 10,
        title: 'Thermal Properties of Matter',
        keyThemes: ['Thermal Expansion (α_L : α_A : α_V = 1 : 2 : 3)', 'Calorimetry, Specific Heat Capacity & Latent Heat', 'Conduction, Convection, Radiation & Stefan-Boltzmann / Wien’s Displacement Law (λ_m T = b)'],
      },
      {
        num: 11,
        title: 'Thermodynamics',
        keyThemes: ['Zeroth Law & Thermal Equilibrium', 'First Law of Thermodynamics (ΔQ = ΔU + ΔW) & Cp - Cv = R (Mayer’s Relation)', 'Isothermal (PV = const) vs Adiabatic (PV^γ = const) Processes & Second Law of Thermodynamics'],
      },
      {
        num: 12,
        title: 'Kinetic Theory',
        keyThemes: ['Ideal Gas Equation (PV = nRT) & Kinetic Pressure Formula (P = ⅓ ρ v_rms²)', 'RMS Speed (v_rms = √(3RT/M)), Degrees of Freedom & Law of Equipartition of Energy (½ k_B T per degree of freedom)'],
      },
      {
        num: 13,
        title: 'Oscillations',
        keyThemes: ['Simple Harmonic Motion (x(t) = A cos(ωt + φ), a = -ω²x)', 'Velocity, Acceleration & Total Mechanical Energy (E = ½kA²) in SHM', 'Time Period of Spring-Mass System (T = 2π√(m/k)) & Simple Pendulum (T = 2π√(L/g))'],
      },
      {
        num: 14,
        title: 'Waves',
        keyThemes: ['Transverse vs Longitudinal Progressive Waves (y(x,t) = a sin(kx - ωt))', 'Speed of Waves on a Stretched String (v = √(T/μ)) & Laplace’s Correction for Sound in Gas (v = √(γP/ρ))', 'Superposition, Standing Waves in Strings/Organ Pipes & Beats (f_beat = |f₁ - f₂|)'],
      },
    ],
  },
  {
    classNum: 11,
    subjectId: 'chemistry',
    bookTitle: 'Chemistry Part I & II — Class XI (NCERT Rationalised)',
    edition: 'NCERT Rationalised Edition',
    sourceUrl: 'https://ncert.nic.in/textbook.php?kech1=0-6',
    chapters: [
      {
        num: 1,
        title: 'Some Basic Concepts of Chemistry',
        keyThemes: ['Laws of Chemical Combination', 'Mole Concept (N_A = 6.022 × 10²³ mol⁻¹) & Molar Volume at STP (22.4 L)', 'Empirical and Molecular Formulas, Limiting Reagent & Concentration Terms (Molarity M, Molality m, Mole Fraction χ)'],
        coreFormulaOrRule: { name: 'Mole Concept & Molarity/Molality', expression: 'n = w / M = N / N_A   |   Molarity (M) = n_solute / V_solution(L)   |   Molality (m) = n_solute / w_solvent(kg)', symbols: 'Molality is independent of temperature' },
      },
      {
        num: 2,
        title: 'Structure of Atom',
        keyThemes: ['Planck’s Quantum Theory (E = hν) & Photoelectric Effect', 'Bohr’s Model for Hydrogen Spectrum (Rydberg Formula)', 'de Broglie Wavelength (λ = h/mv) & Heisenberg’s Uncertainty Principle (Δx · Δp ≥ h/4π)', 'Quantum Numbers (n, l, m_l, m_s) & Aufbau, Pauli Exclusion, and Hund’s Rules'],
      },
      {
        num: 3,
        title: 'Classification of Elements and Periodicity in Properties',
        keyThemes: ['Modern Periodic Law (Moseley: Physical & chemical properties are periodic functions of atomic number Z)', 's-, p-, d-, and f-Block Elements', 'Periodic Trends: Atomic/Ionic Radius, Ionisation Enthalpy, Electron Gain Enthalpy & Electronegativity'],
      },
      {
        num: 4,
        title: 'Chemical Bonding and Molecular Structure',
        keyThemes: ['Octet Rule, Fajans’ Rules & Dipole Moment (μ = q × d)', 'VSEPR Theory & Molecular Geometries', 'Valence Bond Theory, Hybridisation (sp, sp², sp³, sp³d, sp³d²) & Molecular Orbital Theory (Bond Order = ½(N_b - N_a))'],
      },
      {
        num: 5,
        title: 'Chemical Thermodynamics',
        keyThemes: ['Internal Energy, Enthalpy (ΔH = ΔU + Δn_g RT) & Hess’s Law of Constant Heat Summation', 'Entropy (ΔS) & Gibbs Energy Criterion for Spontaneity (ΔG = ΔH - TΔS < 0, ΔG° = -RT ln K)'],
      },
      {
        num: 6,
        title: 'Equilibrium',
        keyThemes: ['Law of Chemical Equilibrium (K_p = K_c(RT)^Δn) & Le Chatelier’s Principle', 'Arrhenius, Brønsted-Lowry & Lewis Acid-Base Concepts', 'pH = -log[H⁺], Ionic Product of Water (K_w = 10⁻¹⁴ at 298 K), Buffer Solutions & Solubility Product (K_sp)'],
      },
      {
        num: 7,
        title: 'Redox Reactions',
        keyThemes: ['Oxidation Number Rules & Balancing Redox Equations (Ion-Electron & Oxidation Number Methods)', 'Standard Electrode Potentials & Electrochemical Series'],
      },
      {
        num: 8,
        title: 'Organic Chemistry — Some Basic Principles and Techniques',
        keyThemes: ['IUPAC Nomenclature & Isomerism (Structural and Stereoisomerism)', 'Electronic Displacements: Inductive (+I/-I), Electromeric, Resonance (+R/-R) & Hyperconjugation', 'Carbocations, Carbanions, Free Radicals & Electrophilic/Nucleophilic Reagents'],
      },
      {
        num: 9,
        title: 'Hydrocarbons',
        keyThemes: ['Alkanes (Wurtz Reaction, Free-Radical Halogenation & Newman Projections)', 'Alkenes (Markovnikov’s Rule vs Kharasch Peroxide Effect, Ozonolysis) & Alkynes (Acidity of Terminal Alkynes)', 'Benzene: Hückel’s (4n+2)π Aromaticity Rule & Electrophilic Aromatic Substitution (Nitration, Halogenation, Friedel-Crafts)'],
      },
    ],
  },
  {
    classNum: 11,
    subjectId: 'biology',
    bookTitle: 'Biology — Textbook for Class XI (NCERT Rationalised)',
    edition: 'NCERT Rationalised Edition',
    sourceUrl: 'https://ncert.nic.in/textbook.php?kebo1=0-19',
    chapters: [
      { num: 1, title: 'The Living World & Biological Classification', keyThemes: ['Binomial Nomenclature (Carolus Linnaeus) & Taxonomic Hierarchy (Kingdom to Species)', 'Whittaker’s Five Kingdom Classification (Monera, Protista, Fungi, Plantae, Animalia), Viruses, Viroids & Lichens'] },
      { num: 2, title: 'Plant Kingdom & Animal Kingdom', keyThemes: ['Algae, Bryophytes (Amphibians of Plant Kingdom), Pteridophytes, Gymnosperms & Angiosperms', 'Basis of Animal Classification (Symmetry, Coelom, Notochord) & Non-Chordates to Chordates'] },
      { num: 3, title: 'Morphology & Anatomy of Flowering Plants', keyThemes: ['Root, Stem, Leaf, Inflorescence, Flower (Aestivation & Placentation), Fruit & Seed', 'Dicot vs Monocot Root, Stem, and Leaf Anatomy'] },
      { num: 4, title: 'Cell: The Unit of Life, Biomolecules & Cell Division', keyThemes: ['Fluid Mosaic Model (Singer & Nicolson), Endomembrane System, Mitochondria, Chloroplasts & 70S/80S Ribosomes', 'Proteins, Polysaccharides, Nucleic Acids, Enzyme Kinetics (Activation Energy & Competitive Inhibition)', 'Cell Cycle (G₁, S, G₂, M), Mitosis & Meiosis I/II (Pachytene Crossing Over)'] },
      { num: 5, title: 'Photosynthesis & Respiration in Higher Plants', keyThemes: ['Light Reaction (Cyclic vs Non-Cyclic Photophosphorylation, Z-Scheme) & Chemiosmotic Hypothesis', 'Calvin Cycle (C₃) vs Hatch-Slack Pathway (C₄ Kranz Anatomy)', 'Glycolysis (EMP Pathway), Link Reaction, Krebs (TCA) Cycle, Electron Transport System (ETS) & Respiratory Quotient (RQ)'] },
      { num: 6, title: 'Plant Growth and Development', keyThemes: ['Physiological Roles of Auxins, Gibberellins, Cytokinins, Ethylene & Abscisic Acid (ABA)'], },
      { num: 7, title: 'Human Physiology: Breathing, Circulation & Excretion', keyThemes: ['Oxygen Dissociation Curve & CO₂ Transport as Bicarbonate', 'Cardiac Cycle (0.8 s), Cardiac Output (Stroke Volume × Heart Rate ≈ 5 L/min) & ECG (P, QRS, T Waves)', 'Counter-Current Mechanism in Henle’s Loop/Vasa Recta & Hormonal Regulation (ADH, RAAS, ANF)'] },
      { num: 8, title: 'Human Physiology: Locomotion, Neural & Chemical Coordination', keyThemes: ['Sliding Filament Theory of Muscle Contraction (Actin, Myosin, Ca²⁺ & ATP)', 'Resting & Action Potential Conduction Across Nerve Fibres and Synapses', 'Human Endocrine Glands (Hypothalamus, Pituitary, Thyroid, Parathyroid, Adrenal, Pancreas, Gonads) & Hormone Action'] },
    ],
  },
  {
    classNum: 11,
    subjectId: 'mathematics',
    bookTitle: 'Mathematics — Class XI (NCERT Rationalised)',
    edition: 'NCERT Rationalised Edition',
    sourceUrl: 'https://ncert.nic.in/textbook.php?kemh1=0-14',
    chapters: [
      {
        num: 1,
        title: 'Sets',
        keyThemes: ['Roster & Set-Builder Forms, Subsets, Power Set (2ⁿ Subsets)', 'Union, Intersection, Difference, Complement & De Morgan’s Laws: (A ∪ B)′ = A′ ∩ B′'],
        coreFormulaOrRule: { name: 'Inclusion-Exclusion & De Morgan’s Laws', expression: 'n(A ∪ B) = n(A) + n(B) - n(A ∩ B)   |   (A ∪ B)′ = A′ ∩ B′', symbols: 'Number of subsets of a set with n elements is 2ⁿ' },
      },
      {
        num: 2,
        title: 'Relations and Functions',
        keyThemes: ['Cartesian Product A × B (n(A × B) = pq, total relations = 2^(pq))', 'Domain, Codomain, and Range of Real Functions (Identity, Modulus, Signum, Greatest Integer Function ⌊x⌋)'],
      },
      {
        num: 3,
        title: 'Trigonometric Functions',
        keyThemes: ['Radian Measure (l = rθ, π rad = 180°)', 'Signs in Four Quadrants (ASTC Rule)', 'Compound Angle, Double Angle, Triple Angle & Sum-to-Product Identities'],
        coreFormulaOrRule: { name: 'Compound & Double Angle Trigonometric Identities', expression: 'cos(x ± y) = cos x cos y ∓ sin x sin y  |  sin 2x = 2 sin x cos x  |  cos 2x = cos²x - sin²x', symbols: 'π radians = 180°' },
      },
      {
        num: 4,
        title: 'Complex Numbers and Quadratic Equations',
        keyThemes: ['Imaginary Unit i = √-1 (i² = -1, i³ = -i, i⁴ = 1)', 'Algebra of Complex Numbers z = a + ib, Conjugate z̄ = a - ib & Modulus |z| = √(a² + b²)'],
        coreFormulaOrRule: { name: 'Modulus & Multiplicative Inverse of z = a + ib', expression: '|z| = √(a² + b²),   z · z̄ = |z|²,   z⁻¹ = z̄ / |z|² = (a - ib) / (a² + b²)', symbols: 'z ≠ 0' },
      },
      { num: 5, title: 'Linear Inequalities', keyThemes: ['Algebraic Solutions of Linear Inequalities in One Variable & Number Line Representation'] },
      {
        num: 6,
        title: 'Permutations and Combinations',
        keyThemes: ['Fundamental Principle of Counting', 'Permutations nPr = n! / (n - r)! (Arrangements with and without Repetition)', 'Combinations nCr = n! / [r!(n - r)!] & Pascal’s Identity: nCr + nC(r-1) = (n+1)Cr'],
        coreFormulaOrRule: { name: 'Permutation & Combination Formulas', expression: 'nPr = n! / (n - r)!   |   nCr = n! / [r!(n - r)!]   |   nCr = nC(n - r)', symbols: '0! = 1' },
      },
      {
        num: 7,
        title: 'Binomial Theorem',
        keyThemes: ['Binomial Expansion for Positive Integral Index: (a + b)ⁿ = ∑ (nCr) a^(n-r) b^r', 'Pascal’s Triangle & Special Cases (1 + x)ⁿ'],
      },
      {
        num: 8,
        title: 'Sequences and Series',
        keyThemes: ['Geometric Progression (GP): nth Term a_n = a r^(n-1) & Sum S_n = a(rⁿ - 1)/(r - 1)', 'Arithmetic Mean (AM = (a+b)/2) vs Geometric Mean (GM = √(ab)) & Inequality AM ≥ GM'],
        coreFormulaOrRule: { name: 'Geometric Progression & AM-GM Inequality', expression: 'a_n = a · r^(n-1),   S_n = a(rⁿ - 1)/(r - 1),   AM = (a+b)/2 ≥ √(ab) = GM', symbols: 'For positive real numbers a, b' },
      },
      {
        num: 9,
        title: 'Straight Lines',
        keyThemes: ['Slope m = tan θ = (y₂ - y₁)/(x₂ - x₁), Parallel (m₁ = m₂) & Perpendicular (m₁m₂ = -1) Conditions', 'Point-Slope, Two-Point, Slope-Intercept (y = mx + c), Intercept (x/a + y/b = 1) & Distance of a Point from a Line'],
        coreFormulaOrRule: { name: 'Perpendicular Distance of Point (x₁, y₁) from Line Ax + By + C = 0', expression: 'd = |Ax₁ + By₁ + C| / √(A² + B²)', symbols: 'Slopes of perpendicular lines satisfy m₁ · m₂ = -1' },
      },
      {
        num: 10,
        title: 'Conic Sections',
        keyThemes: ['Circle: (x - h)² + (y - k)² = r²', 'Parabola (y² = 4ax, Latus Rectum = 4a)', 'Ellipse (x²/a² + y²/b² = 1, c² = a² - b², e = c/a < 1) & Hyperbola (x²/a² - y²/b² = 1, c² = a² + b², e > 1)'],
      },
      { num: 11, title: 'Introduction to Three Dimensional Geometry', keyThemes: ['Coordinate Axes and Eight Octants in 3D Space', 'Distance Formula in 3D: d = √[(x₂-x₁)² + (y₂-y₁)² + (z₂-z₁)²]'] },
      {
        num: 12,
        title: 'Limits and Derivatives',
        keyThemes: ['Standard Limits: lim(x→a) (xⁿ - aⁿ)/(x - a) = n a^(n-1) and lim(x→0) (sin x)/x = 1', 'First Principles Derivative f′(x) = lim(h→0) [f(x+h) - f(x)]/h, Product Rule & Quotient Rule'],
        coreFormulaOrRule: { name: 'Standard Limits & Derivative Rules', expression: 'lim(x→0) (sin x)/x = 1  |  d/dx(xⁿ) = nx^(n-1)  |  (uv)′ = u′v + uv′', symbols: 'x in radians for trigonometric calculus' },
      },
      { num: 13, title: 'Statistics', keyThemes: ['Measures of Dispersion: Range, Mean Deviation, Variance (σ²) and Standard Deviation (σ)'] },
      { num: 14, title: 'Probability', keyThemes: ['Axiomatic Probability, Mutually Exclusive Events (A ∩ B = ∅) & Addition Theorem: P(A ∪ B) = P(A) + P(B) - P(A ∩ B)'] },
    ],
  },
  {
    classNum: 11,
    subjectId: 'accountancy',
    bookTitle: 'Financial Accounting Part I & II — Class XI (NCERT)',
    edition: 'NCERT Rationalised Edition',
    sourceUrl: 'https://ncert.nic.in/textbook.php',
    chapters: [
      { num: 1, title: 'Introduction to Accounting & Accounting Equation', keyThemes: ['Assets = Liabilities + Capital', 'Rules of Debit and Credit'] },
      { num: 2, title: 'Theory Base of Accounting (GAAP, Accounting Concepts & Ind-AS)', keyThemes: ['Business Entity, Money Measurement, Going Concern, Accounting Period, Cost, Dual Aspect, Revenue Recognition, Matching, Accrual & Prudence (Conservatism) Concepts'] },
      { num: 3, title: 'Recording of Transactions: Journal, Ledger & Cash Book', keyThemes: ['Books of Original Entry, Double-Column Cash Book, Petty Cash Book, Purchases/Sales Books & Ledger Posting'] },
      { num: 4, title: 'Bank Reconciliation Statement (BRS), Trial Balance & Rectification of Errors', keyThemes: ['Reconciling Cash Book Balance with Pass Book Balance', 'Errors of Omission, Commission, Principle & Compensating Errors, and Suspense Account'] },
      { num: 5, title: 'Depreciation, Provisions & Reserves and Financial Statements (With Adjustments)', keyThemes: ['Straight Line Method (SLM) vs Written Down Value (WDV) Method', 'Trading Account (Gross Profit), Profit & Loss Account (Net Profit) & Balance Sheet with Closing Stock, Outstanding/Prepaid Expenses & Bad Debts'] },
    ],
  },
  {
    classNum: 11,
    subjectId: 'business-studies',
    bookTitle: 'Business Studies — Foundations of Business (Class XI NCERT)',
    edition: 'NCERT Rationalised Edition',
    sourceUrl: 'https://ncert.nic.in/textbook.php',
    chapters: [
      { num: 1, title: 'Business, Trade and Commerce', keyThemes: ['Business, Profession vs Employment', 'Industry (Primary, Secondary, Tertiary) & Commerce (Trade + Auxiliaries to Trade)', 'Business Risk: Nature and Causes'] },
      { num: 2, title: 'Forms of Business Organisation & Public/Global Enterprises', keyThemes: ['Sole Proprietorship, HUF, Partnership, Cooperative Society & Joint Stock Company (Private vs Public)', 'Departmental Undertakings, Statutory Corporations & Government Companies'] },
      { num: 3, title: 'Business Services, e-Business & Social Responsibility', keyThemes: ['Banking (RTGS, NEFT, IMPS, Overdraft) & Principles of Insurance (Utmost Good Faith, Insurable Interest, Indemnity, Subrogation, Contribution)', 'B2B, B2C, C2C e-Business & Corporate Social Responsibility (CSR)'] },
      { num: 4, title: 'Sources of Business Finance, MSME & Internal/International Trade', keyThemes: ['Equity vs Preference Shares, Debentures, Retained Earnings & Trade Credit', 'Wholesale vs Retail Trade, GST & Export-Import Procedures'] },
    ],
  },
  {
    classNum: 11,
    subjectId: 'economics',
    bookTitle: 'Statistics for Economics & Introductory Microeconomics (Class XI NCERT)',
    edition: 'NCERT Rationalised Edition',
    sourceUrl: 'https://ncert.nic.in/textbook.php',
    chapters: [
      { num: 1, title: 'Introduction to Microeconomics & Consumer’s Equilibrium', keyThemes: ['Central Problems of an Economy (What, How, For Whom to Produce) & Production Possibility Frontier (PPF / Opportunity Cost)', 'Cardinal Marginal Utility Analysis (MU_x / P_x = MU_y / P_y) & Indifference Curve Analysis (MRS_xy = P_x / P_y)'] },
      { num: 2, title: 'Theory of Demand and Price Elasticity of Demand', keyThemes: ['Law of Demand, Movement Along vs Shift in Demand Curve', 'Price Elasticity of Demand: e_d = -(ΔQ / ΔP) × (P / Q)'] },
      { num: 3, title: 'Production Function, Cost, Revenue, Supply & Perfect Competition', keyThemes: ['Law of Variable Proportions (TP, AP, MP), Short-Run Cost Curves (TFC, TVC, TC, MC, AC)', 'Producer’s Equilibrium (MR = MC and MC rising) & Market Equilibrium Price Determination'] },
      { num: 4, title: 'Statistics for Economics: Central Tendency, Correlation & Index Numbers', keyThemes: ['Arithmetic Mean, Median (M) & Mode (Z)', 'Karl Pearson’s Coefficient of Correlation (r) & Spearman’s Rank Correlation, Laspeyres & Paasche Price Index Numbers'] },
    ],
  },
  {
    classNum: 11,
    subjectId: 'history',
    bookTitle: 'Themes in World History — Class XI (NCERT)',
    edition: 'NCERT Rationalised Edition',
    sourceUrl: 'https://ncert.nic.in/textbook.php',
    chapters: [
      { num: 1, title: 'Writing and City Life (Mesopotamia)', keyThemes: ['Urbanisation in Southern Mesopotamia (Uruk, Ur, Mari), Cuneiform Script on Clay Tablets & Temple Economy'] },
      { num: 2, title: 'An Empire Across Three Continents (The Roman Empire) & Nomadic Empires', keyThemes: ['Principate of Augustus, Senate, Army, Roman Economic Infrastructure & Genghis Khan’s Mongol Empire (Yasa & Yam Courier System)'] },
      { num: 3, title: 'The Three Orders, Changing Cultural Traditions & Paths to Modernisation', keyThemes: ['Clergy, Nobility & Peasantry in Feudal Europe, Italian Renaissance Humanism, Meiji Restoration in Japan & Modernisation of China/Korea'] },
    ],
  },
  {
    classNum: 11,
    subjectId: 'geography',
    bookTitle: 'Fundamentals of Physical Geography & India: Physical Environment (Class XI)',
    edition: 'NCERT Rationalised Edition',
    sourceUrl: 'https://ncert.nic.in/textbook.php',
    chapters: [
      { num: 1, title: 'Interior of the Earth, Continental Drift & Plate Tectonics', keyThemes: ['P-Waves, S-Waves & Shadow Zones, Wegener’s Continental Drift (Pangaea) & Plate Tectonic Boundaries (Convergent, Divergent, Transform)'] },
      { num: 2, title: 'Atmosphere, Solar Radiation, Heat Balance & World Climate', keyThemes: ['Terrestrial Radiation & Albedo, Atmospheric Pressure Belts, Planetary Winds (Hadley, Ferrel, Polar Cells) & Köppen’s Climate Classification'] },
      { num: 3, title: 'India: Physiography, Drainage, Climate & Natural Vegetation', keyThemes: ['Himalayan Orogeny, Peninsular River Systems, Jet Streams / ENSO Impact on Indian Monsoon & Biosphere Reserves of India'] },
    ],
  },
  {
    classNum: 11,
    subjectId: 'political-science',
    bookTitle: 'Indian Constitution at Work & Political Theory (Class XI NCERT)',
    edition: 'NCERT Rationalised Edition',
    sourceUrl: 'https://ncert.nic.in/textbook.php',
    chapters: [
      { num: 1, title: 'Constitution: Why and How? & Rights in the Indian Constitution', keyThemes: ['Constituent Assembly, Objective Resolution, Fundamental Rights (Articles 12–35), Writs (Habeas Corpus, Mandamus, Prohibition, Certiorari, Quo Warranto) & Directive Principles (DPSP)'] },
      { num: 2, title: 'Election and Representation, Executive, Legislature & Judiciary', keyThemes: ['FPTP vs Proportional Representation, Parliamentary Executive, Bicameral Parliament, Judicial Review & Basic Structure Doctrine'] },
      { num: 3, title: 'Federalism, Local Governments & Political Theory (Freedom, Equality, Justice)', keyThemes: ['73rd and 74th Constitutional Amendments, J.S. Mill’s Harm Principle, Negative vs Positive Liberty & John Rawls’s Veil of Ignorance (Theory of Justice)'] },
    ],
  },
  {
    classNum: 11,
    subjectId: 'sociology',
    bookTitle: 'Introducing Sociology & Understanding Society (Class XI NCERT)',
    edition: 'NCERT Rationalised Edition',
    sourceUrl: 'https://ncert.nic.in/textbook.php',
    chapters: [
      { num: 1, title: 'Sociology and Society & Basic Sociological Concepts', keyThemes: ['C. Wright Mills’s Sociological Imagination, Social Groups (Primary vs Secondary, In-Group vs Out-Group), Status & Role'] },
      { num: 2, title: 'Understanding Social Institutions, Culture and Socialisation', keyThemes: ['Family, Marriage, Kinship, Work, Politics, Religion & Education; Ethnocentrism vs Cosmopolitanism'] },
      { num: 3, title: 'Western and Indian Sociologists', keyThemes: ['Karl Marx (Class Conflict), Émile Durkheim (Social Facts & Division of Labour), Max Weber (Interpretive Sociology & Bureaucracy), G.S. Ghurye, D.P. Mukerji, A.R. Desai & M.N. Srinivas (Sanskritisation & Dominant Caste)'] },
    ],
  },
  {
    classNum: 11,
    subjectId: 'english',
    bookTitle: 'Hornbill & Snapshots (NCERT)',
    edition: 'NCERT Rationalised Edition',
    sourceUrl: 'https://ncert.nic.in/textbook.php',
    chapters: [
      { num: 1, title: 'The Portrait of a Lady (Khushwant Singh) & A Photograph (Shirley Toulson)', keyThemes: ['Grandmother’s spiritual grace and changing bond', 'Nostalgia, transience of human life, and loss'] },
      { num: 2, title: "We're Not Afraid to Die... if We Can All Be Together & Discovering Tut", keyThemes: ['Collective courage in the Southern Indian Ocean storm', 'CT scan forensic investigation of King Tutankhamun'] },
      { num: 3, title: 'The Voice of the Rain (Walt Whitman), Childhood (Markus Natten) & Silk Road', keyThemes: ['Metaphor of rain and poetry as eternal cycles', 'Mount Kailash Kora pilgrimage in "Silk Road"'] },
    ],
  },
  {
    classNum: 11,
    subjectId: 'computer-science',
    bookTitle: 'Computer Science with Python — Class XI (NCERT)',
    edition: 'NCERT Rationalised Edition',
    sourceUrl: 'https://ncert.nic.in/textbook.php',
    chapters: [
      { num: 1, title: 'Computer Systems, Number Systems (Binary, Octal, Hexadecimal) & Boolean Logic', keyThemes: ['Base Conversions, ASCII/ISCII/Unicode, Logic Gates (AND, OR, NOT, NAND, NOR, XOR) & De Morgan’s Theorems'] },
      { num: 2, title: 'Python Programming Fundamentals & Flow of Control', keyThemes: ['Mutable vs Immutable Types, Operators, Precedence, Conditional Statements & for/while Loops'] },
      { num: 3, title: 'Strings, Lists, Tuples and Dictionaries in Python', keyThemes: ['Slicing, List Comprehensions, Tuple Unpacking, Dictionary Key-Value Methods & Built-in Modules (math, random, statistics)'] },
    ],
  },

  // =========================================================================
  // CLASS 12 COMPLETE NCERT RATIONALISED BOARD SYLLABUS (ALL STREAMS)
  // =========================================================================
  {
    classNum: 12,
    subjectId: 'physics',
    bookTitle: 'Physics Part I & II — Class XII (NCERT Rationalised)',
    edition: 'NCERT Rationalised Edition',
    sourceUrl: 'https://ncert.nic.in/textbook.php?leph1=0-8',
    chapters: [
      { num: 1, title: 'Electric Charges and Fields', keyThemes: ['Coulomb’s Law', 'Electric Dipole Field & Torque', 'Gauss’s Law & Applications'] },
      {
        num: 2,
        title: 'Electrostatic Potential and Capacitance',
        keyThemes: ['Electrostatic Potential (V = kq/r) & Equipotential Surfaces (E = -dV/dr)', 'Potential Energy of a System of Charges & Dipole (U = -p·E = -pE cos θ)', 'Parallel Plate Capacitor with Dielectric (C = Kε₀A/d), Series/Parallel Combinations & Energy Stored (U = ½CV², u = ½ε₀E²)'],
        coreFormulaOrRule: { name: 'Parallel Plate Capacitance & Stored Energy', expression: 'C = K ε₀ A / d   |   U = ½ C V² = Q² / (2C)   |   Energy Density u = ½ ε₀ E²', symbols: 'K = dielectric constant (≥ 1)' },
      },
      {
        num: 3,
        title: 'Current Electricity',
        keyThemes: ['Drift Velocity (I = n e A v_d) & Mobility (μ = v_d / E)', 'Temperature Dependence of Resistivity', 'Internal Resistance of a Cell (V = ε - Ir), Cells in Series/Parallel, Kirchhoff’s Junction & Loop Rules, and Wheatstone Bridge (P/Q = R/S)'],
        coreFormulaOrRule: { name: 'Drift Velocity & Wheatstone Bridge Balance Condition', expression: 'I = n e A v_d   |   V = ε - I r   |   Balanced Bridge: R₁ / R₂ = R₃ / R₄', symbols: 'Kirchhoff’s 1st Law conserves charge; 2nd Law conserves energy' },
      },
      {
        num: 4,
        title: 'Moving Charges and Magnetism',
        keyThemes: ['Lorentz Force F = q(E + v × B) & Cyclotron Radius r = mv/(qB)', 'Biot-Savart Law & Magnetic Field on Axis of Circular Current Loop', 'Ampere’s Circuital Law (∮ B·dl = μ₀I_enc), Solenoid (B = μ₀nI), Force Between Parallel Currents & Moving Coil Galvanometer'],
      },
      {
        num: 5,
        title: 'Magnetism and Matter',
        keyThemes: ['Magnetic Dipole in a Uniform Magnetic Field', 'Magnetisation M, Magnetic Intensity H, Susceptibility χ & Permeability (μ_r = 1 + χ)', 'Diamagnetic (χ < 0), Paramagnetic (χ > 0, small) & Ferromagnetic (χ >> 1) Materials'],
      },
      {
        num: 6,
        title: 'Electromagnetic Induction',
        keyThemes: ['Magnetic Flux (Φ_B = B·A = BA cos θ)', 'Faraday’s Law of Electromagnetic Induction & Lenz’s Law (ε = -N dΦ_B/dt) — Conservation of Energy', 'Motional EMF (ε = Blv), Self-Inductance (L = μ₀n²Al, U = ½LI²) & Mutual Inductance (M) and AC Generator'],
      },
      {
        num: 7,
        title: 'Alternating Current',
        keyThemes: ['RMS Current and Voltage (I_rms = I₀/√2)', 'Phasor Analysis of Series LCR Circuit & Impedance Z = √[R² + (X_L - X_C)²]', 'Resonance Frequency (ω₀ = 1/√(LC)), Power Factor (P_avg = V_rms I_rms cos φ) & Transformers (V_s/V_p = N_s/N_p)'],
        coreFormulaOrRule: { name: 'Series LCR Impedance, Resonance & Power Factor', expression: 'Z = √[R² + (ωL - 1/ωC)²]   |   ω₀ = 1 / √(LC)   |   P_avg = V_rms I_rms cos φ', symbols: 'At resonance X_L = X_C, Z = R (minimum), and cos φ = 1' },
      },
      {
        num: 8,
        title: 'Electromagnetic Waves',
        keyThemes: ['Maxwell’s Displacement Current (I_d = ε₀ dΦ_E/dt)', 'Properties of Transverse EM Waves (c = 1/√(μ₀ε₀) = E₀/B₀)', 'Electromagnetic Spectrum (Radio, Microwaves, Infrared, Visible, UV, X-Rays, Gamma Rays)'],
      },
      {
        num: 9,
        title: 'Ray Optics and Optical Instruments',
        keyThemes: ['Total Internal Reflection (sin i_c = 1/n) & Optical Fibres', 'Refraction at Spherical Surfaces (n₂/v - n₁/u = (n₂ - n₁)/R) & Lens Maker’s Formula (1/f = (n₂₁ - 1)(1/R₁ - 1/R₂))', 'Prism Minimum Deviation Formula, Compound Microscope & Astronomical Telescope'],
        coreFormulaOrRule: { name: "Lens Maker's & Prism Minimum Deviation Formulas", expression: '1/f = (n - 1)(1/R₁ - 1/R₂)   |   n = sin[(A + D_m)/2] / sin(A / 2)', symbols: 'A = angle of prism, D_m = angle of minimum deviation' },
      },
      {
        num: 10,
        title: 'Wave Optics',
        keyThemes: ['Huygens’ Wavefront Principle & Laws of Reflection/Refraction', 'Coherent Sources, Constructive & Destructive Interference in Young’s Double-Slit Experiment (Fringe Width β = λD/d)', 'Single-Slit Diffraction & Polarisation (Malus’s Law: I = I₀ cos²θ)'],
      },
      {
        num: 11,
        title: 'Dual Nature of Radiation and Matter',
        keyThemes: ['Photoelectric Effect Observations & Einstein’s Photoelectric Equation (K_max = eV₀ = hν - φ₀ = h(ν - ν₀))', 'de Broglie Matter Wavelength λ = h/p = h/√(2mK) = 1.227/√V nm (for electrons)'],
        coreFormulaOrRule: { name: "Einstein's Photoelectric Equation & de Broglie Wavelength", expression: 'K_max = e V₀ = h ν - φ₀   |   λ = h / p = h / √(2m e V)', symbols: 'h = 6.626 × 10⁻³⁴ J·s' },
      },
      {
        num: 12,
        title: 'Atoms & Nuclei (Ch 12 & 13)',
        keyThemes: ['Bohr’s Postulates (L = nh/2π, r_n ∝ n², E_n = -13.6/n² eV for Hydrogen)', 'Nuclear Size (R = R₀ A^(1/3), constant nuclear density), Mass Defect (Δm), Binding Energy per Nucleon Curve, Nuclear Fission & Fusion'],
      },
      {
        num: 13,
        title: 'Semiconductor Electronics: Materials, Devices and Simple Circuits',
        keyThemes: ['Energy Bands (Valence Band, Conduction Band, Forbidden Energy Gap E_g)', 'Intrinsic (n_e = n_h = n_i) vs Extrinsic (n-type Pentavalent & p-type Trivalent) Semiconductors', 'p-n Junction Diode (Depletion Layer, Forward & Reverse Bias V-I Characteristics) & Half-Wave / Full-Wave Rectifiers'],
      },
    ],
  },
  {
    classNum: 12,
    subjectId: 'chemistry',
    bookTitle: 'Chemistry Part I & II — Class XII (NCERT Rationalised)',
    edition: 'NCERT Rationalised Edition',
    sourceUrl: 'https://ncert.nic.in/textbook.php?lech1=0-5',
    chapters: [
      {
        num: 1,
        title: 'Solutions',
        keyThemes: ['Henry’s Law (p = K_H χ) & Raoult’s Law (P_total = P₁°χ₁ + P₂°χ₂), Ideal vs Non-Ideal Solutions & Azeotropes', 'Four Colligative Properties (Relative Lowering of Vapour Pressure, Elevation of Boiling Point ΔT_b = i K_b m, Depression of Freezing Point ΔT_f = i K_f m, Osmotic Pressure Π = i C R T) & van’t Hoff Factor (i)'],
        coreFormulaOrRule: { name: 'Colligative Properties & Osmotic Pressure', expression: 'ΔT_b = i K_b m,   ΔT_f = i K_f m,   Π = i C R T', symbols: 'i = van’t Hoff factor accounting for dissociation/association' },
      },
      {
        num: 2,
        title: 'Electrochemistry',
        keyThemes: ['Galvanic Cells, Standard EMF (E°_cell = E°_cathode - E°_anode) & Nernst Equation', 'Gibbs Energy (ΔG° = -nFE°_cell), Molar Conductivity (Λ_m = κ × 1000 / M), Kohlrausch’s Law & Faraday’s Laws of Electrolysis'],
        coreFormulaOrRule: { name: 'Nernst Equation at 298 K', expression: 'E_cell = E°_cell - (0.0591 / n) log₁₀ Q   |   ΔG° = -n F E°_cell', symbols: 'F = 96,487 C/mol ≈ 96,500 C/mol' },
      },
      {
        num: 3,
        title: 'Chemical Kinetics',
        keyThemes: ['Rate Law, Order vs Molecularity of a Reaction', 'Integrated Rate Equations & Half-Life for Zero-Order (t_1/2 = [R]₀/2k) and First-Order (k = (2.303/t) log([R]₀/[R]), t_1/2 = 0.693/k) Reactions', 'Arrhenius Equation: k = A e^(-E_a / RT)'],
        coreFormulaOrRule: { name: 'First-Order Kinetics & Arrhenius Equation', expression: 'k = (2.303 / t) log₁₀([R]₀ / [R]),   t_1/2 = 0.693 / k   |   log(k₂/k₁) = (E_a / 2.303R)[(T₂ - T₁)/(T₁T₂)]', symbols: 'First-order half-life is independent of initial concentration [R]₀' },
      },
      {
        num: 4,
        title: 'The d- and f-Block Elements',
        keyThemes: ['Variable Oxidation States, Coloured Ions (d-d Transitions), Magnetic Moment μ = √[n(n+2)] BM, Catalytic Activity & Interstitial Compounds', 'Preparation and Oxidising Reactions of K₂Cr₂O₇ and KMnO₄', 'Lanthanoid Contraction & Actinoids'],
      },
      {
        num: 5,
        title: 'Coordination Compounds',
        keyThemes: ['Werner’s Theory, Ligands (Denticity, Chelation, Ambidentate Ligands) & IUPAC Naming', 'Isomerism (Linkage, Coordination, Ionisation, Geometrical & Optical)', 'Valence Bond Theory vs Crystal Field Theory (Octahedral vs Tetrahedral d-Orbital Splitting Δ_o and Δ_t)'],
      },
      {
        num: 6,
        title: 'Haloalkanes and Haloarenes',
        keyThemes: ['S_N1 (Two-Step Carbocation Intermediate, Racemisation, 3° > 2° > 1°) vs S_N2 (Single-Step Backside Attack, Walden Inversion, 1° > 2° > 3°) Mechanisms', 'Zaitsev’s Rule in β-Elimination, Grignard Reagents (RMgX) & Why Haloarenes are Less Reactive Towards Nucleophilic Substitution'],
      },
      {
        num: 7,
        title: 'Alcohols, Phenols and Ethers',
        keyThemes: ['Acid-Catalysed Hydration, Hydroboration-Oxidation & Lucas Test', 'Acidity of Phenols, Kolbe’s Reaction, Reimer-Tiemann Reaction & Williamson Ether Synthesis'],
      },
      {
        num: 8,
        title: 'Aldehydes, Ketones and Carboxylic Acids',
        keyThemes: ['Rosenmund, Stephen, Etard & Gattermann-Koch Reactions', 'Nucleophilic Addition, Clemmensen & Wolff-Kishner Reductions, Tollens’ & Fehling’s Tests', 'Aldol Condensation, Cannizzaro Reaction & Hell-Volhard-Zelinsky (HVZ) Reaction'],
      },
      {
        num: 9,
        title: 'Amines & Diazonium Salts',
        keyThemes: ['Hoffmann Bromamide Degradation, Gabriel Phthalimide Synthesis, Basicity Order of Amines in Gas vs Aqueous Phase', 'Carbylamine Test, Hinsberg’s Reagent (C₆H₅SO₂Cl) & Sandmeyer/Coupling Reactions of Benzene Diazonium Chloride'],
      },
      {
        num: 10,
        title: 'Biomolecules',
        keyThemes: ['Carbohydrates: Glucose Structure, Cyclic Anomers (α/β), Disaccharides & Polysaccharides', 'Amino Acids (Zwitterion), Peptide Bond, Primary/Secondary/Tertiary/Quaternary Protein Structure & Denaturation', 'DNA vs RNA Nucleotides & Water/Fat-Soluble Vitamins'],
      },
    ],
  },
  {
    classNum: 12,
    subjectId: 'biology',
    bookTitle: 'Biology — Textbook for Class XII (NCERT Rationalised)',
    edition: 'NCERT Rationalised Edition',
    sourceUrl: 'https://ncert.nic.in/textbook.php?lebo1=0-13',
    chapters: [
      { num: 1, title: 'Sexual Reproduction in Flowering Plants', keyThemes: ['Microsporogenesis (Pollen Grain Structure) & Megasporogenesis (7-Celled, 8-Nucleate Embryo Sac)', 'Outbreeding Devices, Pollen-Pistil Interaction & Double Fertilisation (Syngamy → 2n Zygote + Triple Fusion → 3n PEN)', 'Endosperm, Embryo Development, Apomixis & Polyembryony'] },
      { num: 2, title: 'Human Reproduction & Reproductive Health', keyThemes: ['Spermatogenesis vs Oogenesis, Menstrual Cycle (Follicular, Ovulatory LH Surge, Luteal Phases)', 'Fertilisation, Cleavage, Blastocyst Implantation, Placenta & Parturition', 'Contraceptive Methods & Assisted Reproductive Technologies (IVF-ET, ZIFT, GIFT, ICSI, AI)'] },
      { num: 3, title: 'Principles of Inheritance and Variation', keyThemes: ['Incomplete Dominance (1:2:1 in Snapdragon), Codominance (ABO Blood Groups) & Multiple Allelism', 'Chromosomal Theory of Inheritance, Linkage (T.H. Morgan), Pedigree Analysis, Mendelian Disorders (Haemophilia, Sickle-Cell Anaemia, PKU, Thalassemia) & Chromosomal Disorders (Down’s, Klinefelter’s, Turner’s Syndromes)'] },
      { num: 4, title: 'Molecular Basis of Inheritance', keyThemes: ['Watson-Crick DNA Double Helix, Nucleosome Packaging, Griffith’s Transformation, Hershey-Chase & Meselson-Stahl Semi-Conservative Replication', 'Transcription, Genetic Code, Translation, Lac Operon (Jacob & Monod), Human Genome Project & DNA Fingerprinting (VNTRs — Alec Jeffreys)'] },
      { num: 5, title: 'Evolution', keyThemes: ['Miller-Urey Experiment, Homologous (Divergent) vs Analogous (Convergent) Organs, Industrial Melanism & Adaptive Radiation (Darwin’s Finches)', 'Hardy-Weinberg Principle (p² + 2pq + q² = 1) & Human Evolution'] },
      { num: 6, title: 'Human Health and Disease & Microbes in Human Welfare', keyThemes: ['Typhoid (Widal Test), Pneumonia, Malaria (Plasmodium Life Cycle), Amoebiasis, Ascariasis & Filariasis', 'Innate vs Acquired Immunity, Antibody Structure (H₂L₂), AIDS (HIV Retro-virus), Cancer & Microbes in Sewage Treatment, Biogas & Biofertilisers'] },
      { num: 7, title: 'Biotechnology: Principles, Processes and Applications', keyThemes: ['Restriction Endonucleases (Palindromic Recognition Sites), Gel Electrophoresis, Cloning Vectors (pBR322) & PCR (Taq Polymerase: Denaturation, Annealing, Extension)', 'Bt Cotton (cry Genes), RNA Interference (RNAi), Genetically Engineered Insulin (Humulin) & Gene Therapy (ADA Deficiency)'] },
      { num: 8, title: 'Organisms and Populations, Ecosystem & Biodiversity Conservation', keyThemes: ['Exponential (dN/dt = rN) vs Logistic (dN/dt = rN(K-N)/K) Growth & Population Interactions (Mutualism, Competition, Predation, Parasitism, Commensalism, Amensalism)', 'Productivity (GPP - R = NPP), Decomposition, Ecological Pyramids, Species-Area Relationship (log S = log C + Z log A) & In-situ vs Ex-situ Conservation'] },
    ],
  },
  {
    classNum: 12,
    subjectId: 'mathematics',
    bookTitle: 'Mathematics Part I & II — Class XII (NCERT Rationalised)',
    edition: 'NCERT Rationalised Edition',
    sourceUrl: 'https://ncert.nic.in/textbook.php?lemh1=0-6',
    chapters: [
      {
        num: 1,
        title: 'Relations and Functions',
        keyThemes: ['Reflexive, Symmetric, and Transitive Relations (Equivalence Relation & Equivalence Classes)', 'One-One (Injective) and Onto (Surjective) Bijective Functions'],
      },
      {
        num: 2,
        title: 'Inverse Trigonometric Functions',
        keyThemes: ['Principal Value Branches of sin⁻¹x ([-π/2, π/2]), cos⁻¹x ([0, π]), and tan⁻¹x ((-π/2, π/2))', 'Domain and Range Graphs of Inverse Trigonometric Functions'],
      },
      {
        num: 3,
        title: 'Matrices',
        keyThemes: ['Types of Matrices, Matrix Multiplication (Non-Commutative in General)', 'Transpose Properties ((AB)′ = B′A′) & Decomposition into Symmetric + Skew-Symmetric Matrices: A = ½(A + A′) + ½(A - A′)'],
      },
      {
        num: 4,
        title: 'Determinants',
        keyThemes: ['Determinant of 2×2 and 3×3 Matrices, Area of a Triangle Using Determinants', 'Minors, Cofactors, Adjoint (A · adj(A) = |A| I), Inverse (A⁻¹ = adj(A)/|A|) & Solving Linear Systems AX = B'],
        coreFormulaOrRule: { name: 'Adjoint & Matrix Inverse Theorem', expression: 'A · (adj A) = (adj A) · A = |A| I_n   |   A⁻¹ = (1 / |A|) adj(A)   |   |adj A| = |A|^(n-1)', symbols: 'A is invertible if and only if |A| ≠ 0 (non-singular)' },
      },
      {
        num: 5,
        title: 'Continuity and Differentiability',
        keyThemes: ['Continuity at a Point (LHL = RHL = f(c))', 'Chain Rule, Implicit Differentiation, Derivatives of Inverse Trig Functions, Logarithmic & Parametric Differentiation, and Second-Order Derivatives'],
      },
      {
        num: 6,
        title: 'Application of Derivatives',
        keyThemes: ['Rate of Change of Quantities', 'Increasing and Decreasing Functions', 'Local and Absolute Maxima & Minima (First Derivative & Second Derivative Tests)'],
      },
      {
        num: 7,
        title: 'Integrals',
        keyThemes: ['Integration by Substitution, Partial Fractions & Integration by Parts: ∫ u v dx = u ∫ v dx - ∫ [u′ ∫ v dx] dx', 'Standard Special Integrals & Properties of Definite Integrals (including ∫₀ᵃ f(x)dx = ∫₀ᵃ f(a-x)dx)'],
        coreFormulaOrRule: { name: 'Integration by Parts & King’s Property of Definite Integrals', expression: '∫ u v dx = u ∫ v dx - ∫ (du/dx · ∫ v dx) dx   |   ∫₀ᵃ f(x) dx = ∫₀ᵃ f(a - x) dx', symbols: 'ILATE rule guides choice of first function u' },
      },
      {
        num: 8,
        title: 'Application of Integrals & Differential Equations (Ch 8 & 9)',
        keyThemes: ['Area Bounded by Simple Curves (Circle, Parabola, Ellipse)', 'Order and Degree of a Differential Equation', 'Variable Separable, Homogeneous & Linear First-Order Differential Equations (dy/dx + Py = Q, IF = e^(∫P dx))'],
      },
      {
        num: 9,
        title: 'Vector Algebra & Three Dimensional Geometry (Ch 10 & 11)',
        keyThemes: ['Direction Cosines (l² + m² + n² = 1), Scalar Dot Product (a·b = |a||b|cos θ) & Vector Cross Product (a×b = |a||b|sin θ n̂)', 'Cartesian & Vector Equations of a Line in 3D Space & Shortest Distance Between Two Skew Lines'],
        coreFormulaOrRule: { name: 'Shortest Distance Between Skew Lines r = a₁ + λb₁ and r = a₂ + μb₂', expression: 'd = |(b₁ × b₂) · (a₂ - a₁)| / |b₁ × b₂|', symbols: 'Lines intersect if shortest distance d = 0' },
      },
      {
        num: 10,
        title: 'Linear Programming & Probability (Ch 12 & 13)',
        keyThemes: ['Graphical Corner-Point Method for Feasible Regions of LPP', 'Conditional Probability P(E|F) = P(E ∩ F)/P(F), Independent Events (P(A ∩ B) = P(A)P(B)), Law of Total Probability & Bayes’ Theorem'],
        coreFormulaOrRule: { name: 'Conditional Probability & Bayes’ Theorem', expression: 'P(E|F) = P(E ∩ F) / P(F)   |   P(E_i | A) = [P(E_i) P(A | E_i)] / ∑ [P(E_j) P(A | E_j)]', symbols: 'P(F) > 0' },
      },
    ],
  },
  {
    classNum: 12,
    subjectId: 'accountancy',
    bookTitle: 'Accountancy: Partnership & Company Accounts — Class XII (NCERT)',
    edition: 'NCERT Rationalised Edition',
    sourceUrl: 'https://ncert.nic.in/textbook.php',
    chapters: [
      { num: 1, title: 'Accounting for Partnership: Basic Concepts & Goodwill', keyThemes: ['Partnership Deed, Profit & Loss Appropriation Account, Fixed vs Fluctuating Capital, Interest on Capital/Drawings & Past Adjustments', 'Valuation of Goodwill: Average Profit, Super Profit & Capitalisation Methods'] },
      { num: 2, title: 'Reconstitution & Dissolution of a Partnership Firm', keyThemes: ['Sacrificing Ratio (Old - New) vs Gaining Ratio (New - Old), Treatment of Goodwill, Revaluation Account & Realisation Account on Dissolution'] },
      { num: 3, title: 'Accounting for Share Capital & Issue of Debentures', keyThemes: ['Pro-Rata Allotment, Forfeiture & Reissue of Shares (Capital Reserve Transfer)', 'Issue of Debentures as Collateral Security & at Par/Discount/Premium'] },
      { num: 4, title: 'Financial Statement Analysis, Accounting Ratios & Cash Flow Statement (AS-3)', keyThemes: ['Liquidity (Current Ratio 2:1, Quick Ratio 1:1), Solvency (Debt-Equity), Activity (Inventory & Trade Receivables Turnover) & Profitability Ratios', 'Cash Flows from Operating, Investing, and Financing Activities'] },
    ],
  },
  {
    classNum: 12,
    subjectId: 'business-studies',
    bookTitle: 'Business Studies — Principles & Functions of Management (Class XII NCERT)',
    edition: 'NCERT Rationalised Edition',
    sourceUrl: 'https://ncert.nic.in/textbook.php',
    chapters: [
      { num: 1, title: 'Nature & Significance of Management and Principles of Management', keyThemes: ['Effectiveness vs Efficiency, Management as Art/Science/Profession & Coordination', 'Henri Fayol’s 14 Principles of Management vs F.W. Taylor’s Scientific Management Principles & Techniques'] },
      { num: 2, title: 'Business Environment, Planning & Organising', keyThemes: ['Five Dimensions of Business Environment (Economic, Social, Technological, Political, Legal)', 'Planning Process, Functional vs Divisional Structure & Delegation vs Decentralisation'] },
      { num: 3, title: 'Staffing, Directing & Controlling', keyThemes: ['Recruitment vs Selection, Maslow’s Need Hierarchy Theory of Motivation, Leadership Styles, Formal/Informal Communication & Controlling Process'] },
      { num: 4, title: 'Financial Management, Financial Markets, Marketing & Consumer Protection', keyThemes: ['Investment, Financing & Dividend Decisions, Trading on Equity', 'Primary vs Secondary Markets, SEBI Functions, 4 Ps of Marketing Mix & Consumer Protection Act 2019 (Three-Tier Redressal Machinery)'] },
    ],
  },
  {
    classNum: 12,
    subjectId: 'economics',
    bookTitle: 'Introductory Macroeconomics & Indian Economic Development (Class XII NCERT)',
    edition: 'NCERT Rationalised Edition',
    sourceUrl: 'https://ncert.nic.in/textbook.php',
    chapters: [
      { num: 1, title: 'Money and Banking', keyThemes: ['Functions of Money, Money Creation by Commercial Banks (Credit Multiplier = 1 / LRR)', 'Quantitative (Repo Rate, Reverse Repo, OMO, CRR, SLR) & Qualitative Monetary Policy Tools of the RBI'] },
      { num: 2, title: 'National Income Accounting', keyThemes: ['Circular Flow of Income', 'GDP_MP to NNP_FC Conversions', 'Value Added, Income & Expenditure Methods'] },
      { num: 3, title: 'Determination of Income and Employment & Investment Multiplier', keyThemes: ['Aggregate Demand (AD = C + I), Consumption & Saving Functions (MPC + MPS = 1, APC + APS = 1)', 'Investment Multiplier k = ΔY / ΔI = 1 / (1 - MPC) = 1 / MPS, Excess & Deficient Demand'] },
      { num: 4, title: 'Government Budget and Balance of Payments (BoP)', keyThemes: ['Revenue vs Capital Receipts & Expenditure, Fiscal Deficit = Total Expenditure - Total Receipts Excluding Borrowings', 'Current Account vs Capital Account of BoP & Foreign Exchange Rate Determination'] },
      { num: 5, title: 'Indian Economic Development (1947–Present) & Comparative Development (India, China, Pakistan)', keyThemes: ['Five-Year Plans, Green Revolution, 1991 LPG Reforms, Human Capital, Rural Credit/NABARD, Sustainable Development & India-China-Pakistan Demographic/HDI Comparison'] },
    ],
  },
  {
    classNum: 12,
    subjectId: 'history',
    bookTitle: 'Themes in Indian History Part I, II & III — Class XII (NCERT)',
    edition: 'NCERT Rationalised Edition',
    sourceUrl: 'https://ncert.nic.in/textbook.php',
    chapters: [
      { num: 1, title: 'Bricks, Beads and Bones (Harappan Civilisation) & Kings, Farmers and Towns', keyThemes: ['Harappan Urban Planning, Seals, Craft Production & 16 Mahajanapadas, Mauryan Empire (Ashoka’s Dhamma Inscriptions)'] },
      { num: 2, title: 'Thinkers, Beliefs and Buildings, Bhakti-Sufi Traditions & Vijayanagara', keyThemes: ['Sanchi Stupa, Alvar & Nayanar Saints, Kabir, Baba Guru Nanak, Chishti Silsila & Vijayanagara Architecture (Krishnadeva Raya, Mahanavami Dibba, Virupaksha Temple)'] },
      { num: 3, title: 'Rebels and the Raj (1857), Mahatma Gandhi & Framing the Constitution', keyThemes: ['1857 Revolt in Awadh, Non-Cooperation, Salt Satyagraha, Quit India & Constituent Assembly Debates'] },
    ],
  },
  {
    classNum: 12,
    subjectId: 'geography',
    bookTitle: 'Fundamentals of Human Geography & India: People and Economy (Class XII)',
    edition: 'NCERT Rationalised Edition',
    sourceUrl: 'https://ncert.nic.in/textbook.php',
    chapters: [
      { num: 1, title: 'Human Geography, World Population & Human Development', keyThemes: ['Environmental Determinism vs Possibilism vs Neo-Determinism (Griffith Taylor)', 'Demographic Transition Theory & Dr. Mahbub-ul-Haq / Prof. Amartya Sen’s Human Development Pillars'] },
      { num: 2, title: 'Primary, Secondary, Tertiary & Quaternary Economic Activities and Trade', keyThemes: ['Pastoralism, Plantation & Commercial Grain Farming, High-Tech Industries, Quinary Decision-Makers & Trans-Continental Railways/Canals (Suez & Panama)'] },
      { num: 3, title: 'India: People, Water, Mineral/Energy Resources & Sustainable Planning', keyThemes: ['Population Density & Growth Phases in India, Watershed Management, Solar/Nuclear Energy & Indira Gandhi Canal Command Area Sustainable Development'] },
    ],
  },
  {
    classNum: 12,
    subjectId: 'political-science',
    bookTitle: 'Contemporary World Politics & Politics in India Since Independence (Class XII)',
    edition: 'NCERT Rationalised Edition',
    sourceUrl: 'https://ncert.nic.in/textbook.php',
    chapters: [
      { num: 1, title: 'The End of Bipolarity, Contemporary Centres of Power & South Asia', keyThemes: ['Disintegration of the USSR (1991) & Shock Therapy', 'European Union, ASEAN, Rise of China & Democracy in South Asia (SAARC)'] },
      { num: 2, title: 'International Organisations (UN), Security, Environment & Globalisation', keyThemes: ['UN Security Council Reform & India’s Claim, Traditional vs Non-Traditional Security, Common But Differentiated Responsibilities (Rio/Kyoto/Paris)'] },
      { num: 3, title: 'Challenges of Nation Building, Foreign Policy & Democratic Politics in India', keyThemes: ['Integration of Princely States (Sardar Vallabhbhai Patel), Reorganisation of States (1956), Non-Alignment (NAM), 1975 Emergency Lessons & Coalition Era'] },
    ],
  },
  {
    classNum: 12,
    subjectId: 'sociology',
    bookTitle: 'Indian Society & Social Change and Development in India (Class XII NCERT)',
    edition: 'NCERT Rationalised Edition',
    sourceUrl: 'https://ncert.nic.in/textbook.php',
    chapters: [
      { num: 1, title: 'Demographic Structure of Indian Society & Social Institutions', keyThemes: ['Malthusian vs Demographic Transition Theory, Declining Child Sex Ratio & Demographic Dividend', 'Caste, Tribe, and Family Transformations'] },
      { num: 2, title: 'Patterns of Social Inequality, Exclusion & Cultural Diversity', keyThemes: ['Prejudice, Stereotypes, Discrimination, Untouchability Abolition (Article 17), Disability Rights & Communalism vs Secularism'] },
      { num: 3, title: 'Structural/Cultural Change, Rural Transformation & Social Movements in India', keyThemes: ['Sanskritisation, Westernisation, Modernisation, Green Revolution Social Consequences & Ecological/Women’s/Dalit Movements'] },
    ],
  },
  {
    classNum: 12,
    subjectId: 'english',
    bookTitle: 'Flamingo & Vistas (NCERT)',
    edition: 'NCERT Rationalised Edition',
    sourceUrl: 'https://ncert.nic.in/textbook.php',
    chapters: [
      { num: 1, title: 'The Last Lesson (Alphonse Daudet) & My Mother at Sixty-Six (Kamala Das)', keyThemes: ['Linguistic chauvinism and love for mother tongue French in Alsace', 'Poignant filial love and fear of separation'] },
      { num: 2, title: 'Lost Spring (Anees Jung), Deep Water (William Douglas) & Keeping Quiet (Pablo Neruda)', keyThemes: ['Child labour in Seemapuri and Firozabad', 'Overcoming hydroiphobia ("All we have to fear is fear itself") & Neruda’s call for quiet introspection'] },
      { num: 3, title: 'The Rattrap (Selma Lagerlöf), Indigo (Louis Fischer) & A Thing of Beauty (John Keats)', keyThemes: ['Edla Willmansson’s compassion redeeming the peddler', 'Gandhiji’s Champaran Satyagraha (1917) & Keats’s Romantic ode to eternal beauty'] },
    ],
  },
  {
    classNum: 12,
    subjectId: 'computer-science',
    bookTitle: 'Computer Science with Python & SQL — Class XII (NCERT)',
    edition: 'NCERT Rationalised Edition',
    sourceUrl: 'https://ncert.nic.in/textbook.php',
    chapters: [
      {
        num: 1,
        title: 'Functions, Exception Handling & File Handling in Python (Text, Binary & CSV)',
        keyThemes: ['Positional, Default & Keyword Arguments, LEGB Scope Rule', 'try-except-else-finally Blocks', 'Text Files (read/readline/readlines), Binary Files (pickle.dump & pickle.load) & CSV Files (csv.reader & csv.writer)'],
      },
      {
        num: 2,
        title: 'Data Structures in Python (Stacks — LIFO) & Computer Networks',
        keyThemes: ['Stack Operations: PUSH, POP, PEEK, Overflow & Underflow Using Python Lists', 'LAN/MAN/WAN, Topologies (Star, Bus, Tree, Mesh), Switching & TCP/IP Protocols'],
      },
      {
        num: 3,
        title: 'Relational Databases, SQL Queries & Python-MySQL Connectivity',
        keyThemes: ['Primary Key, Candidate Key, Alternate Key & Foreign Key, Degree vs Cardinality', 'DDL (CREATE, ALTER, DROP) & DML/DQL (SELECT, WHERE, ORDER BY, GROUP BY, HAVING, Equi-Joins & Natural Joins)', 'mysql.connector in Python: connect(), cursor(), execute(), fetchall(), and commit()'],
        coreFormulaOrRule: { name: 'Relational Table Degree & Cardinality Rule', expression: 'Degree = Number of Attributes (Columns)   |   Cardinality = Number of Tuples (Rows)', symbols: 'In Cartesian Product R × S: Degree = Deg(R)+Deg(S), Cardinality = Card(R)×Card(S)' },
      },
    ],
  },
];

/**
 * Builds the unified Classes 6–12 curriculum catalogue combining genuine
 * full-depth study chapters with concise, honest NCERT Syllabus Outlines
 * for chapters whose extended notes are not yet authored.
 */
export function buildCompleteCurriculumCatalogue(
  initialChapters: ChapterData[]
): ChapterData[] {
  const enrichedInitial = initialChapters.map((ch) => enrichExistingChapter(ch));

  const existingKeys = new Set(
    enrichedInitial.map(
      (c) => `${c.classNum}::${c.subjectId}::${c.chapterNumber}`
    )
  );

  const generatedFromBlueprints: ChapterData[] = [];

  for (const bp of COMPLETE_NCERT_SYLLABUS_BLUEPRINTS) {
    for (const chSpec of bp.chapters) {
      const key = `${bp.classNum}::${bp.subjectId}::${chSpec.num}`;
      if (existingKeys.has(key)) continue;
      existingKeys.add(key);

      generatedFromBlueprints.push(
        synthesizeComprehensiveChapter(bp, chSpec)
      );
    }
  }

  return [...enrichedInitial, ...generatedFromBlueprints];
}

function mergeChapterSupplements(
  base?: ChapterSupplement,
  rich?: ChapterSupplement
): ChapterSupplement | undefined {
  if (!base && !rich) return undefined;
  if (!base) return rich;
  if (!rich) return base;

  return {
    extraParagraphsByTopicId: {
      ...(base.extraParagraphsByTopicId || {}),
      ...(rich.extraParagraphsByTopicId || {}),
    },
    additionalTopics: [
      ...(base.additionalTopics || []),
      ...(rich.additionalTopics || []),
    ],
    additionalDefinitions: [
      ...(base.additionalDefinitions || []),
      ...(rich.additionalDefinitions || []),
    ],
    additionalFormulas: [
      ...(base.additionalFormulas || []),
      ...(rich.additionalFormulas || []),
    ],
    importantFacts: [
      ...(base.importantFacts || []),
      ...(rich.importantFacts || []),
    ],
    diagramsExplained: [
      ...(base.diagramsExplained || []),
      ...(rich.diagramsExplained || []),
    ],
    distinctions: [
      ...(base.distinctions || []),
      ...(rich.distinctions || []),
    ],
    additionalCommonMistakes: [
      ...(base.additionalCommonMistakes || []),
      ...(rich.additionalCommonMistakes || []),
    ],
    additionalTables: [
      ...(base.additionalTables || []),
      ...(rich.additionalTables || []),
    ],
    extendedSummary: rich.extendedSummary || base.extendedSummary,
    additionalQuickRevision: [
      ...(base.additionalQuickRevision || []),
      ...(rich.additionalQuickRevision || []),
    ],
    additionalPracticeQuestions: [
      ...(base.additionalPracticeQuestions || []),
      ...(rich.additionalPracticeQuestions || []),
    ],
  };
}

function enrichExistingChapter(ch: ChapterData): ChapterData {
  const supp = mergeChapterSupplements(
    CHAPTER_SUPPLEMENTS[ch.id],
    RICH_CHAPTER_SUPPLEMENTS[ch.id]
  );

  const upgradedTopics: TopicSection[] = ch.topics.map((t) => {
    const extraParas = supp?.extraParagraphsByTopicId?.[t.id] || [];
    return {
      ...t,
      explanation: [...t.explanation, ...extraParas],
      keyPoints: [...t.keyPoints],
      examples: t.examples ? [...t.examples] : undefined,
    };
  });

  if (supp?.additionalTopics) {
    for (const addT of supp.additionalTopics) {
      if (!upgradedTopics.some((t) => t.id === addT.id)) {
        upgradedTopics.push({ ...addT });
      }
    }
  }

  const definitions: DefinitionItem[] = [
    ...ch.definitions,
    ...(supp?.additionalDefinitions || []),
  ];

  const formulas: FormulaItem[] = [
    ...ch.formulas,
    ...(supp?.additionalFormulas || []),
  ];

  const importantFacts = [
    ...(ch.importantFacts || []),
    ...(supp?.importantFacts || []),
  ];

  const diagramsExplained = [
    ...(ch.diagramsExplained || []),
    ...(supp?.diagramsExplained || []),
  ];

  const distinctions = [
    ...(ch.distinctions || []),
    ...(supp?.distinctions || []),
  ];

  const tables: StudyTable[] = [
    ...(ch.tables || []),
    ...(supp?.additionalTables || []),
  ];

  const commonMistakes = [
    ...ch.commonMistakes,
    ...(supp?.additionalCommonMistakes || []),
  ];

  const quickRevision = [
    ...ch.quickRevision,
    ...(supp?.additionalQuickRevision || []),
  ];

  const practiceQuestions: PracticeQuestionItem[] = [
    ...ch.practiceQuestions,
    ...(supp?.additionalPracticeQuestions || []),
  ];

  return {
    ...ch,
    status: ch.status === 'Verified' || ch.status === 'Fully reviewed' ? 'Fully reviewed' : ch.status,
    topicChecklist: upgradedTopics.map((t) => t.title),
    topics: upgradedTopics,
    definitions,
    importantFacts: importantFacts.length > 0 ? importantFacts : undefined,
    formulas,
    diagramsExplained: diagramsExplained.length > 0 ? diagramsExplained : undefined,
    distinctions: distinctions.length > 0 ? distinctions : undefined,
    commonMistakes,
    tables: tables.length > 0 ? tables : undefined,
    summary: supp?.extendedSummary || ch.summary,
    quickRevision,
    practiceQuestions,
  };
}

function deriveCleanMeaningForTheme(theme: string, chTitle: string): string {
  const lower = theme.toLowerCase();
  if (lower.includes('converse of the mid-point theorem')) {
    return 'A line drawn through the midpoint of one side of a triangle, parallel to another side, bisects the third side of the triangle.';
  }
  if (lower.includes('mid-point theorem')) {
    return 'The line segment joining the midpoints of any two sides of a triangle is parallel to the third side and equal to half of its length (DE ∥ BC and DE = ½ BC).';
  }
  if (lower.includes('properties of parallelograms')) {
    return 'In a parallelogram, opposite sides are equal and parallel, opposite angles are equal, consecutive angles sum to 180°, and the diagonals bisect each other.';
  }
  const parenMatch = theme.match(/\(([^)]+)\)/);
  if (parenMatch && parenMatch[1].length >= 12) {
    return `${parenMatch[1].trim()}.`;
  }
  const colonParts = theme.split(':');
  if (colonParts.length > 1 && colonParts.slice(1).join(':').trim().length >= 12) {
    return `${colonParts.slice(1).join(':').trim()}.`;
  }
  return `Focuses on ${theme} within the Class-level study of ${chTitle}.`;
}

function synthesizeComprehensiveChapter(
  bp: SyllabusBlueprint,
  chSpec: SyllabusBlueprint['chapters'][number]
): ChapterData {
  const chId = `c${bp.classNum}-${bp.subjectId}-ch${chSpec.num}`;
  const handAuthored = RICH_BLUEPRINT_CHAPTERS[chId];
  if (handAuthored) {
    return handAuthored;
  }

  const themes = chSpec.keyThemes;

  const topics: TopicSection[] = themes.map((theme, idx) => ({
    id: `${chId}-t${idx + 1}`,
    title: `${chSpec.num}.${idx + 1} ${theme}`,
    explanation: [
      `Syllabus outline note for "${theme}" (Chapter ${chSpec.num}: ${chSpec.title}, ${bp.bookTitle}). ${deriveCleanMeaningForTheme(theme, chSpec.title)}${
        idx === 0 && chSpec.coreFormulaOrRule
          ? ` Governing rule: ${chSpec.coreFormulaOrRule.name} — ${chSpec.coreFormulaOrRule.expression}.`
          : ''
      }`,
    ],
    keyPoints: [
      deriveCleanMeaningForTheme(theme, chSpec.title),
      ...(idx === 0 && chSpec.coreFormulaOrRule
        ? [`${chSpec.coreFormulaOrRule.name}: ${chSpec.coreFormulaOrRule.expression}`]
        : []),
    ],
    examples:
      idx === 0 && chSpec.solvedProblem
        ? [
            {
              id: `${chId}-ex1`,
              difficulty: 'Medium',
              question: chSpec.solvedProblem.question,
              steps: chSpec.solvedProblem.steps,
              finalAnswer: chSpec.solvedProblem.finalAnswer,
            },
          ]
        : [],
  }));

  const definitions: DefinitionItem[] = [
    ...(chSpec.keyTerm ? [chSpec.keyTerm] : []),
    ...themes.map((th) => ({
      term: th.split('(')[0].split(':')[0].trim(),
      meaning: deriveCleanMeaningForTheme(th, chSpec.title),
    })),
  ];

  const formulas: FormulaItem[] = chSpec.coreFormulaOrRule
    ? [chSpec.coreFormulaOrRule]
    : [
        {
          name: `Core Principle of ${chSpec.title}`,
          expression: themes[0] || chSpec.title,
          symbols: `Syllabus focus in Class ${bp.classNum} Chapter ${chSpec.num}`,
        },
      ];

  const practiceQuestions: PracticeQuestionItem[] = chSpec.solvedProblem
    ? [
        {
          id: `${chId}-pq0`,
          question: chSpec.solvedProblem.question,
          answer: chSpec.solvedProblem.finalAnswer,
          explanation: chSpec.solvedProblem.steps.join(' '),
        },
      ]
    : [];

  return {
    id: chId,
    classNum: bp.classNum,
    subjectId: bp.subjectId,
    bookTitle: bp.bookTitle,
    chapterNumber: chSpec.num,
    title: chSpec.title,
    edition: bp.edition,
    sourceUrl: bp.sourceUrl,
    verificationDate: '2026-11-21',
    status: 'Notes partially complete',
    overview: `Syllabus study guide for Chapter ${chSpec.num}: "${chSpec.title}" (${bp.bookTitle}, Class ${bp.classNum}). Key topics in this unit include ${themes.join(', ')}.`,
    learningObjectives: themes.map((th) => `Understand and apply ${th}.`),
    topicChecklist: topics.map((t) => t.title),
    topics,
    definitions,
    formulas,
    commonMistakes: [],
    summary: `Syllabus outline for Chapter ${chSpec.num} (${chSpec.title}) covering ${themes.join(', ')}. Consult your official ${bp.bookTitle} textbook alongside this outline while extended explanatory notes are expanded.`,
    quickRevision: [
      ...themes.map((th) => `${th}: ${deriveCleanMeaningForTheme(th, chSpec.title)}`),
      ...(chSpec.coreFormulaOrRule
        ? [`${chSpec.coreFormulaOrRule.name}: ${chSpec.coreFormulaOrRule.expression}`]
        : []),
    ],
    practiceQuestions,
  };
}


