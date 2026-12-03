import type { ChapterData } from '../types/study';

/**
 * Genuine, hand-authored NCERT-aligned full study chapters for high-priority core
 * blueprint chapters across Classes 6 to 12.
 * Zero template boilerplate; all explanations, examples, tables, and questions are original.
 */
export const RICH_BLUEPRINT_CHAPTERS: Record<string, ChapterData> = {
  'c6-science-ch2': {
    id: 'c6-science-ch2',
    classNum: 6,
    subjectId: 'science',
    bookTitle: 'Curiosity — Textbook of Science for Grade 6 (NCERT 2024–25)',
    chapterNumber: 2,
    title: 'Diversity in the Living World',
    edition: 'NCERT 2024–25 (Curiosity)',
    sourceUrl: 'https://ncert.nic.in/textbook.php',
    verificationDate: '2026-11-21',
    status: 'Fully reviewed',
    overview:
      'Explores the rich variety of plants and animals around us, grouping plants by stem thickness, height, leaf venation, and root structure, and examining how terrestrial and aquatic organisms adapt to survive in contrasting habitats.',
    learningObjectives: [
      'Group plants into herbs, shrubs, trees, climbers, and creepers based on stem strength and branching.',
      'Correlate reticulate vs parallel leaf venation with taproot vs fibrous root systems in dicots and monocots.',
      'Explain specific structural adaptations of organisms living in desert, mountain, grassland, and aquatic habitats.',
    ],
    topicChecklist: [
      '2.1 Grouping Plants by Habit and Stem Structure',
      '2.2 Leaf Venation, Root Systems & Monocot vs Dicot Plants',
      '2.3 Habitats & Adaptive Features of Plants and Animals',
    ],
    topics: [
      {
        id: 'c6-science-ch2-t1',
        title: '2.1 Grouping Plants by Habit and Stem Structure',
        explanation: [
          'Biodiversity refers to the variety of living organisms—plants, animals, and micro-organisms—found in a particular region. When students walk through a school garden or nature trail, they notice that no two species share identical stems, leaves, or growth habits.',
          'Herbs are short plants (usually under 1 metre) with green, soft, tender stems and few branches, such as coriander, tomato, mustard, and wheat. Shrubs are medium-height woody plants whose stems branch close to the ground and feel hard but not thick like tree trunks (examples: rose, hibiscus, lemon).',
          'Trees grow tall with a thick, woody main trunk whose branches appear well above the ground (examples: neem, mango, banyan). Plants with weak stems that climb upward with the help of neighbouring support or tendrils are climbers (money plant, pea), whereas weak-stemmed plants that spread along the soil surface are creepers (pumpkin, watermelon).',
        ],
        keyPoints: [
          'Herbs: soft green stems, short stature (coriander, spinach).',
          'Shrubs: hard woody stems branching near ground level (hibiscus, rose).',
          'Trees: tall with thick woody trunk branching high above ground (mango, neem).',
          'Climbers attach to upright support; creepers spread flat over the ground.',
        ],
        examples: [
          {
            id: 'c6-sci-2-ex1',
            difficulty: 'Easy',
            question: 'Classify hibiscus, mint, peepal, and bottle gourd by their plant habit and justify each choice.',
            steps: [
              'Mint has a short, soft, green stem → Herb.',
              'Hibiscus has a hard woody stem that branches close to the base → Shrub.',
              'Peepal grows into a tall plant with a single thick woody trunk → Tree.',
              'Bottle gourd has a weak stem that climbs nearby supports using coiled tendrils → Climber.',
            ],
            finalAnswer: 'Mint = Herb; Hibiscus = Shrub; Peepal = Tree; Bottle gourd = Climber.',
          },
        ],
      },
      {
        id: 'c6-science-ch2-t2',
        title: '2.2 Leaf Venation, Root Systems & Monocot vs Dicot Plants',
        explanation: [
          'The arrangement of veins and veinlets in the flattened green lamina of a leaf is called venation. When veins form a net-like mesh on both sides of a central midrib—as seen in peepal, hibiscus, or mango leaves—it is reticulate venation. When veins run parallel to each other along the length of the leaf—as in grass, banana, or maize—it is parallel venation.',
          'Underground root architecture follows two classic patterns. In a taproot system, one stout primary main root grows straight down and gives off thinner lateral roots (seen in carrot, radish, mustard, and hibiscus). In a fibrous root system, a dense tuft of thin, nearly equal-sized roots arises directly from the base of the stem without a single main taproot (seen in wheat, grass, and onion).',
          'A remarkable pattern links leaves, roots, and seeds: dicotyledonous plants (two seed leaves/cotyledons like gram and pea) display reticulate venation and taproots, whereas monocotyledonous plants (one cotyledon like maize and rice) exhibit parallel venation and fibrous roots.',
        ],
        keyPoints: [
          'Reticulate venation ↔ Taproot system ↔ Dicot seeds (two cotyledons).',
          'Parallel venation ↔ Fibrous root system ↔ Monocot seeds (one cotyledon).',
          'Checking a single leaf allows us to predict a plant’s root system without uprooting it.',
        ],
        examples: [
          {
            id: 'c6-sci-2-ex2',
            difficulty: 'Medium',
            question: 'A farmer pulls out a weed with thin, clustered roots of uniform thickness. Predict its leaf venation and seed type.',
            steps: [
              'Thin clustered roots without a main primary root belong to the fibrous root system.',
              'Fibrous roots are characteristic of monocotyledonous plants.',
              'Monocots exhibit parallel leaf venation and seeds containing a single cotyledon.',
            ],
            finalAnswer: 'Parallel leaf venation and monocotyledonous seed (one cotyledon).',
          },
        ],
      },
      {
        id: 'c6-science-ch2-t3',
        title: '2.3 Habitats & Adaptive Features of Plants and Animals',
        explanation: [
          'The natural home where a living organism finds food, water, air, shelter, and mates is its habitat. Terrestrial habitats lie on land (forests, grasslands, deserts, mountains), whereas aquatic habitats lie in water (ponds, rivers, oceans). Amphibians like frogs bridge both worlds.',
          'Specific inherited traits that improve survival in a particular habitat are adaptations. In hot arid deserts, cacti modify leaves into sharp spines to cut water loss by transpiration, perform photosynthesis in thick green fleshy stems coated with wax, and spread roots deep or wide. Camels conserve water with dry dung, minimal sweating, broad padded feet that do not sink in sand, and long eyelashes against sandstorms.',
          'In cold windy mountains, pine and deodar trees grow in cone shapes with sloping branches and needle-like leaves so snow slides off easily. Mountain goats grow thick warm fur and strong hooves for steep rocky slopes. In water, fish have streamlined bodies, slippery scales, fins for balance, and gills to extract dissolved oxygen.',
        ],
        keyPoints: [
          'Desert cactus: spines reduce transpiration; green stem stores water and makes food.',
          'Mountain trees (deodar, pine): conical shape + sloping branches + needle leaves shed snow smoothly.',
          'Mountain animals: thick fur insulates against cold; strong hooves grip rocky cliffs.',
          'Aquatic fish: streamlined shape reduces drag; gills absorb dissolved oxygen from water.',
        ],
        examples: [
          {
            id: 'c6-sci-2-ex3',
            difficulty: 'Easy',
            question: 'Explain two adaptations that allow camels and deodar trees to thrive in completely different climates.',
            steps: [
              'Desert camels have padded wide feet to walk smoothly over loose sand and lose very little water in urine and sweat.',
              'Mountain deodar trees have a cone-shaped crown and needle-like leaves so heavy snowfall slides off without breaking branches.',
            ],
            finalAnswer: 'Camels minimize water loss and sand sinking in deserts; deodars shed snow via conical shape and needle leaves in mountains.',
          },
        ],
      },
    ],
    definitions: [
      { term: 'Biodiversity', meaning: 'The variety of plants, animals, and micro-organisms living together in a specific region or ecosystem.' },
      { term: 'Venation', meaning: 'The arrangement and pattern of veins in the flat green blade (lamina) of a leaf.' },
      { term: 'Adaptation', meaning: 'Inherited structural or behavioural features that enable an organism to survive successfully in its habitat.' },
      { term: 'Habitat', meaning: 'The natural environment where an organism lives and obtains food, water, air, and shelter.' },
    ],
    formulas: [
      {
        name: 'Monocot vs Dicot Structural Rule',
        expression: 'Reticulate Venation ↔ Taproot ↔ Dicot | Parallel Venation ↔ Fibrous Root ↔ Monocot',
        symbols: 'Botanical classification correlation across flowering plants',
      },
    ],
    commonMistakes: [
      'Confusing climbers (which curl around vertical supports) with creepers (which grow horizontally along the ground).',
      'Assuming trees never show parallel venation—tall monocots such as coconut palms still have parallel venation and fibrous roots.',
    ],
    tables: [
      {
        title: 'Dicot vs Monocot Plant Features',
        headers: ['Feature', 'Dicotyledons (e.g., Gram, Mango)', 'Monocotyledons (e.g., Wheat, Maize)'],
        rows: [
          ['Cotyledons in seed', 'Two cotyledons', 'One cotyledon'],
          ['Leaf venation', 'Reticulate (net-like)', 'Parallel'],
          ['Root system', 'Taproot system', 'Fibrous root system'],
        ],
      },
    ],
    summary:
      'Living organisms show remarkable biodiversity structured into recognizable patterns. Plants vary from soft herbs to towering trees and correlate consistently across leaf venation, root geometry, and seed cotyledons, while organisms develop specialized adaptations suited to deserts, mountains, forests, or water.',
    quickRevision: [
      'Herbs (soft green stems), shrubs (woody base branches), trees (thick trunk).',
      'Reticulate leaves pair with taproots; parallel leaves pair with fibrous roots.',
      'Habitat adaptations protect organisms from extremes of heat, cold, drought, or water currents.',
    ],
    practiceQuestions: [
      {
        id: 'c6-sci-2-pq1',
        question: 'How can you tell whether a hibiscus plant has a taproot without pulling it out of the soil?',
        answer: 'Examine a hibiscus leaf; its net-like reticulate venation indicates it has a taproot system.',
        explanation: 'Flowering plants with reticulate venation consistently possess a taproot system.',
      },
      {
        id: 'c6-sci-2-pq2',
        question: 'Why do cacti have spines instead of broad leaves?',
        answer: 'Spines minimize surface area and water loss by transpiration in hot, dry deserts, while green fleshy stems carry out photosynthesis.',
        explanation: 'Reducing leaf surface area preserves scarce water in arid habitats.',
      },
    ],
  },

  'c6-science-ch4': {
    id: 'c6-science-ch4',
    classNum: 6,
    subjectId: 'science',
    bookTitle: 'Curiosity — Textbook of Science for Grade 6 (NCERT 2024–25)',
    chapterNumber: 4,
    title: 'Exploring Magnets',
    edition: 'NCERT 2024–25 (Curiosity)',
    sourceUrl: 'https://ncert.nic.in/textbook.php',
    verificationDate: '2026-11-21',
    status: 'Fully reviewed',
    overview:
      'Introduces magnetic and non-magnetic materials, shows why magnetic strength concentrates at the North and South poles, explains directional navigation with a magnetic compass, and applies repulsion as the sure test for magnetism.',
    learningObjectives: [
      'Distinguish between magnetic materials (iron, nickel, cobalt) and non-magnetic materials.',
      'Locate the poles of a magnet and use a suspended magnet or compass to find geographic North–South.',
      'Explain attraction between unlike poles and repulsion between like poles.',
    ],
    topicChecklist: [
      '4.1 Magnetic vs Non-Magnetic Materials & Discovery',
      '4.2 Poles of a Magnet & Finding Directions',
      '4.3 Attraction, Repulsion & Safe Care of Magnets',
    ],
    topics: [
      {
        id: 'c6-science-ch4-t1',
        title: '4.1 Magnetic vs Non-Magnetic Materials & Discovery',
        explanation: [
          'A magnet is an object that attracts substances made of iron, nickel, and cobalt. Natural magnetite rocks (lodestone) were used by ancient travellers and sailors to locate directions long before modern GPS existed.',
          'Materials attracted towards a magnet—such as iron nails, steel pins, nickel coins, and cobalt alloys—are called magnetic materials. Materials that show no attraction to a magnet—such as plastic, wood, rubber, glass, paper, and pure copper or aluminium—are non-magnetic materials.',
          'Modern magnets are manufactured in multiple shapes including bar magnets, cylindrical magnets, horseshoe (U-shaped) magnets, ring magnets, and ball-ended magnets.',
        ],
        keyPoints: [
          'Three classic magnetic elements: Iron, Nickel, Cobalt.',
          'Wood, glass, rubber, paper, copper, and aluminium are non-magnetic.',
          'Magnetic attraction can act even through thin sheets of paper, plastic, or wood.',
        ],
        examples: [
          {
            id: 'c6-sci-4-ex1',
            difficulty: 'Easy',
            question: 'A carpenter accidentally drops steel screws into a pile of sawdust and brass shavings. Suggest a clean way to separate the steel screws.',
            steps: [
              'Steel contains iron, making the screws strongly magnetic.',
              'Sawdust (wood) and brass (copper-zinc alloy) are non-magnetic.',
              'Move a strong bar magnet through the mixture: steel screws cling to the magnet while sawdust and brass remain behind.',
            ],
            finalAnswer: 'Pass a magnet through the pile; the magnetic steel screws stick to the magnet and separate cleanly.',
          },
        ],
      },
      {
        id: 'c6-science-ch4-t2',
        title: '4.2 Poles of a Magnet & Finding Directions',
        explanation: [
          'When a bar magnet is rolled in iron filings, most filings cluster heavily near the two ends while very few stick to the middle. These two regions of maximum magnetic pull are called the poles of the magnet—specifically the North pole (N) and the South pole (S).',
          'If a bar magnet is suspended freely at its midpoint with a light thread away from iron objects, it always comes to rest pointing along the Earth’s geographic North–South direction. The end pointing north is the North-seeking pole (N) and the other end is the South-seeking pole (S).',
          'A magnetic compass houses a lightweight magnetised needle pivoted at its centre inside a brass or plastic case with a glass cover and directional dial. Travellers rotate the dial until "N" aligns with the painted end of the needle to read East, West, North, and South accurately.',
        ],
        keyPoints: [
          'Magnetic strength is strongest near the two poles and weakest at the middle.',
          'Poles always exist in pairs: cutting a bar magnet yields two smaller magnets, each with both N and S poles.',
          'A freely suspended magnet or compass needle always aligns geographically North–South.',
        ],
        examples: [
          {
            id: 'c6-sci-4-ex2',
            difficulty: 'Easy',
            question: 'If a bar magnet with painted N and S labels breaks accidentally into three pieces, how many North poles exist altogether?',
            steps: [
              'Magnetic poles always occur in North–South pairs; isolated single poles do not exist.',
              'Each broken segment immediately becomes a complete magnet with one North pole and one South pole.',
            ],
            finalAnswer: 'Three North poles (and three South poles), one pair on each piece.',
          },
        ],
      },
      {
        id: 'c6-science-ch4-t3',
        title: '4.3 Attraction, Repulsion & Safe Care of Magnets',
        explanation: [
          'Bringing two bar magnets close reveals a strict symmetry: opposite poles attract each other (N attracts S), whereas identical poles push away or repel each other (N repels N, and S repels S).',
          'Because a magnet attracts both an opposite magnetic pole and any ordinary piece of unmagnetised iron, attraction alone cannot prove whether an unknown metal bar is a true magnet. Only repulsion between an end of the unknown bar and a known magnet pole proves the unknown bar is itself magnetised—so repulsion is called the sure test of magnetism.',
          'Magnets lose their strength if hammered, dropped repeatedly from heights, or heated strongly. Store bar magnets in pairs with opposite poles side-by-side separated by wood, and bridge their ends with soft iron bars called keepers.',
        ],
        keyPoints: [
          'Like poles repel (N–N, S–S); unlike poles attract (N–S).',
          'Repulsion—never attraction—is the sure test to confirm an object is a magnet.',
          'Heating, hammering, or dropping damages magnetic alignment; store magnets with keepers.',
        ],
        examples: [
          {
            id: 'c6-sci-4-ex3',
            difficulty: 'Medium',
            question: 'You have two identical grey metal bars A and B. Both ends of bar B are attracted to the North pole of a known magnet, while one end of bar A is repelled by it. Which bar is a magnet?',
            steps: [
              'Unmagnetised iron is attracted by both N and S poles of a magnet.',
              'Only another magnet can repel a pole of a known magnet (like poles repel).',
            ],
            finalAnswer: 'Bar A is a magnet (proved by repulsion); Bar B is simply an unmagnetised iron/steel piece.',
          },
        ],
      },
    ],
    definitions: [
      { term: 'Magnetic Material', meaning: 'A substance such as iron, nickel, or cobalt that is attracted by a magnet.' },
      { term: 'Poles of a Magnet', meaning: 'The two regions near the ends of a magnet where magnetic attraction is strongest.' },
      { term: 'Magnetic Compass', meaning: 'A navigational instrument using a freely pivoted magnetised needle to indicate North–South direction.' },
    ],
    formulas: [
      {
        name: 'Law of Magnetic Poles',
        expression: 'Like poles repel (N ↔ N, S ↔ S) | Unlike poles attract (N →← S)',
        symbols: 'Repulsion is the conclusive test for identifying a magnet',
      },
    ],
    commonMistakes: [
      'Testing whether a bar is a magnet by checking only for attraction instead of checking for repulsion.',
      'Placing mobile phones, laptops, or ATM cards right next to strong magnets.',
    ],
    tables: [
      {
        title: 'Behaviour Near Known Magnet Pole (North Pole)',
        headers: ['Test Object End', 'Observation', 'Conclusion'],
        rows: [
          ['Both ends', 'Attracted strongly', 'Unmagnetised magnetic material (e.g., iron bar)'],
          ['One end attracted, other repelled', 'Clear push/repulsion on one end', 'Confirmed permanent magnet'],
          ['Neither end moves', 'No force felt', 'Non-magnetic material (e.g., aluminium, wood)'],
        ],
      },
    ],
    summary:
      'Magnets attract iron, nickel, and cobalt strongest at their paired North and South poles. Freely suspended magnets point North–South for navigation, like poles repel while unlike poles attract, and magnets retain strength longest when kept away from heat or blows with soft-iron keepers.',
    quickRevision: [
      'Magnetic metals: Iron, Nickel, Cobalt.',
      'Freely suspended bar magnet rests along geographic North–South.',
      'Like poles repel (sure test of a magnet); unlike poles attract.',
    ],
    practiceQuestions: [
      {
        id: 'c6-sci-4-pq1',
        question: 'Why is repulsion called the sure test for a magnet?',
        answer: 'Because an unmagnetised iron bar is attracted to a magnet just like an opposite pole, whereas only another magnet can repel a like pole.',
        explanation: 'Attraction happens with plain iron too; repulsion happens exclusively between two magnets.',
      },
    ],
  },

  'c6-science-ch5': {
    id: 'c6-science-ch5',
    classNum: 6,
    subjectId: 'science',
    bookTitle: 'Curiosity — Textbook of Science for Grade 6 (NCERT 2024–25)',
    chapterNumber: 5,
    title: 'Measurement of Length and Motion',
    edition: 'NCERT 2024–25 (Curiosity)',
    sourceUrl: 'https://ncert.nic.in/textbook.php',
    verificationDate: '2026-11-21',
    status: 'Fully reviewed',
    overview:
      'Explains why non-standard body measures fail, introduces the SI unit of length (metre) and correct ruler technique to avoid parallax errors, demonstrates thread measurement of curves, and distinguishes linear, circular, and oscillatory motion.',
    learningObjectives: [
      'Convert fluently between millimetres, centimetres, metres, and kilometres using SI multiples.',
      'Measure straight and curved lengths accurately while eliminating zero-edge and parallax errors.',
      'Classify motion of everyday objects as linear, circular, or oscillatory relative to a reference point.',
    ],
    topicChecklist: [
      '5.1 Need for Standard SI Units of Length',
      '5.2 Accurate Measurement & Thread Method for Curved Lines',
      '5.3 Rest, Motion & Three Primary Types of Motion',
    ],
    topics: [
      {
        id: 'c6-science-ch5-t1',
        title: '5.1 Need for Standard SI Units of Length',
        explanation: [
          'Traditional body-part units like handspan (balisht), cubit (hath), or pace vary from person to person, making trade, tailoring, and construction unreliable. To eliminate confusion worldwide, scientists adopted the International System of Units (SI units).',
          'The SI unit of length is the metre (symbol: m). Every metre is divided into 100 equal centimetres (cm), and each centimetre into 10 equal millimetres (mm). For long highway or railway distances between cities, we use the larger multiple kilometre (1 km = 1,000 m).',
        ],
        keyPoints: [
          '1 km = 1,000 m; 1 m = 100 cm; 1 cm = 10 mm.',
          'Always leave a single space before unit symbols (e.g., 15 cm, not 15cm or cms).',
        ],
        examples: [
          {
            id: 'c6-sci-5-ex1',
            difficulty: 'Easy',
            question: 'The distance between Ritu’s home and school is 2,450 m. Express this distance in kilometres and in centimetres.',
            steps: [
              'Divide metres by 1,000 to convert to km: 2,450 / 1,000 = 2.45 km.',
              'Multiply metres by 100 to convert to cm: 2,450 × 100 = 245,000 cm.',
            ],
            finalAnswer: '2.45 km (or 245,000 cm).',
          },
        ],
      },
      {
        id: 'c6-science-ch5-t2',
        title: '5.2 Accurate Measurement & Thread Method for Curved Lines',
        explanation: [
          'To measure an object reliably with a plastic or wooden ruler, three habits matter: (1) Place the scale edge straight along the object; (2) If the zero mark is worn or chipped, align any clear integer mark such as 1.0 cm with one end and subtract that starting mark from the final reading; (3) Keep your eye vertically straight above the mark being read to avoid parallax error.',
          'Rigid rulers cannot bend along curved leaf borders, river paths on maps, or circular plates. Instead, lay an inextensible cotton thread carefully point-by-point along the curve from start to end, mark both points on the thread, straighten the thread cleanly along a metre scale, and read the distance between marks.',
        ],
        keyPoints: [
          'Parallax error happens when viewing the scale mark slantwise from left or right.',
          'Broken ruler reading: Actual Length = Final Mark Reading − Starting Mark Reading.',
          'Use an inextensible thread + ruler (or divider steps) to measure curved paths.',
        ],
        examples: [
          {
            id: 'c6-sci-5-ex2',
            difficulty: 'Easy',
            question: 'A knitting needle aligns with the 2.0 cm mark at one end of a broken scale and 31.6 cm at the other end. Find its true length.',
            steps: [
              'Starting scale mark = 2.0 cm; Final scale mark = 31.6 cm.',
              'Subtract start from end: 31.6 cm − 2.0 cm = 29.6 cm.',
            ],
            finalAnswer: '29.6 cm.',
          },
        ],
      },
      {
        id: 'c6-science-ch5-t3',
        title: '5.3 Rest, Motion & Three Primary Types of Motion',
        explanation: [
          'An object is said to be at rest if its position does not change over time with respect to a chosen fixed reference point (such as a lamppost or tree). It is in motion if its position changes continuously with time relative to that reference point. A bus passenger is at rest relative to the driver beside them, yet in motion relative to roadside trees.',
          'Motion appears in three common forms: Linear motion follows a straight path (e.g., an apple falling downward or soldiers marching straight ahead). Circular motion keeps the object at a fixed distance around a central point (e.g., blades of an electric fan or a merry-go-round). Oscillatory motion moves back and forth repeatedly about a mean resting position (e.g., a playground swing or clock pendulum). Both circular and oscillatory motion are often periodic when they repeat in equal time intervals.',
        ],
        keyPoints: [
          'Reference point decides whether an object is described as at rest or in motion.',
          'Linear = straight line; Circular = fixed radius around centre; Oscillatory = to-and-fro about mean position.',
          'An electric ceiling fan rotates in circular motion while a pendulum clock swings in oscillatory motion.',
        ],
        examples: [
          {
            id: 'c6-sci-5-ex3',
            difficulty: 'Easy',
            question: 'Name the types of motion shown by (a) a bicycle wheel rolling straight on a road and (b) a child on a park swing.',
            steps: [
              'The bicycle wheel spins circularly about its axle while moving linearly forward along the road.',
              'The park swing swings repeatedly back and forth about its lowest central equilibrium point (oscillatory/periodic motion).',
            ],
            finalAnswer: '(a) Both linear and circular motion; (b) Oscillatory (periodic) motion.',
          },
        ],
      },
    ],
    definitions: [
      { term: 'Metre (m)', meaning: 'The standard SI base unit used worldwide to measure length (1 m = 100 cm).' },
      { term: 'Parallax Error', meaning: 'Apparent shift in scale reading caused by viewing the scale mark obliquely instead of vertically overhead.' },
      { term: 'Oscillatory Motion', meaning: 'To-and-fro motion of an object back and forth about a fixed central resting position.' },
    ],
    formulas: [
      {
        name: 'SI Length Unit Conversions',
        expression: '1 km = 1000 m   |   1 m = 100 cm   |   1 cm = 10 mm',
        symbols: 'Actual Length on broken scale = Final reading − Initial reading',
      },
    ],
    commonMistakes: [
      'Forgetting to subtract a non-zero starting mark when using a ruler with a damaged zero edge.',
      'Writing incorrect unit abbreviations like "10 cms" or "5 mts" instead of standard "10 cm" and "5 m".',
    ],
    tables: [
      {
        title: 'Comparison of Common Types of Motion',
        headers: ['Type of Motion', 'Path Description', 'Everyday Examples'],
        rows: [
          ['Linear Motion', 'Moves along a straight line', 'Dropped stone, car on a straight highway'],
          ['Circular Motion', 'Moves along a circle around a fixed centre', 'Giant Ferris wheel, spinning fan blades'],
          ['Oscillatory Motion', 'Moves back and forth about a mean point', 'Playground swing, vibrating guitar string'],
        ],
      },
    ],
    summary:
      'Standard SI length units (m, cm, mm, km) ensure consistent measurement everywhere. Subtracting damaged zero edges, looking straight down to prevent parallax, and wrapping inextensible thread on curves guarantee accurate measurements, while reference points clarify rest and linear, circular, or oscillatory motion.',
    quickRevision: [
      '1 km = 1,000 m; 1 m = 100 cm = 1,000 mm.',
      'Eye must sit directly above the ruler mark to avoid parallax error.',
      'Rest vs motion depends strictly on the chosen reference point.',
    ],
    practiceQuestions: [
      {
        id: 'c6-sci-5-pq1',
        question: 'Why are handspan and footstep unsuitable as standard units of length?',
        answer: 'Because handspan and footstep lengths differ from person to person, making measurements inconsistent.',
        explanation: 'Standard units must have the exact same fixed magnitude regardless of who performs the measurement.',
      },
    ],
  },

  'c7-mathematics-ch2': {
    id: 'c7-mathematics-ch2',
    classNum: 7,
    subjectId: 'mathematics',
    bookTitle: 'Mathematics — Textbook for Class VII (NCERT Rationalised)',
    chapterNumber: 2,
    title: 'Fractions and Decimals',
    edition: 'NCERT Rationalised Edition',
    sourceUrl: 'https://ncert.nic.in/textbook.php?gemh1=0-13',
    verificationDate: '2026-11-21',
    status: 'Fully reviewed',
    overview:
      'Builds fluency in multiplying and dividing proper, improper, and mixed fractions using reciprocals, and extends place-value logic to multiply and divide decimals by powers of 10 and other decimals.',
    learningObjectives: [
      'Multiply fractions by whole numbers and fractions cleanly, cancelling common factors before multiplying.',
      'Divide whole numbers or fractions by finding the reciprocal (multiplicative inverse) of the divisor.',
      'Multiply and divide decimal numbers accurately by tracking total decimal places.',
    ],
    topicChecklist: [
      '2.1 Multiplication of Fractions ("of" Operator)',
      '2.2 Reciprocal & Division of Fractions',
      '2.3 Multiplication & Division of Decimal Numbers',
    ],
    topics: [
      {
        id: 'c7-mathematics-ch2-t1',
        title: '2.1 Multiplication of Fractions ("of" Operator)',
        explanation: [
          'To multiply two fractions, multiply their numerators together and their denominators together: (a/b) × (c/d) = (a × c)/(b × d). Whenever possible, reduce diagonally or vertically by common factors first so numbers stay small.',
          'The word "of" in word problems represents multiplication. For example, 2/3 of 27 equals (2/3) × 27 = 2 × 9 = 18. Before multiplying mixed fractions like 2 1/4, always convert them into improper fractions (9/4).',
          'Note an important number-sense fact: multiplying a number by a proper fraction (less than 1) gives a product smaller than the original number, whereas multiplying by an improper fraction (greater than 1) gives a larger product.',
        ],
        keyPoints: [
          '(a/b) × (c/d) = (a × c) / (b × d); convert mixed numbers to improper fractions first.',
          'The operator "of" always means multiplication.',
        ],
        examples: [
          {
            id: 'c7-m2-ex1',
            difficulty: 'Easy',
            question: 'Sushant reads 1/3 part of a book in 1 hour. How much of the book will he read in 2 1/5 hours?',
            steps: [
              'Convert the mixed fraction time: 2 1/5 = 11/5 hours.',
              'Multiply rate by time: (1/3) × (11/5) = 11/15.',
            ],
            finalAnswer: '11/15 of the book.',
          },
        ],
      },
      {
        id: 'c7-mathematics-ch2-t2',
        title: '2.2 Reciprocal & Division of Fractions',
        explanation: [
          'Two non-zero numbers whose product equals 1 are reciprocals of each other. Thus the reciprocal of 3/7 is 7/3, and the reciprocal of whole number 5 (= 5/1) is 1/5.',
          'To divide any number or fraction by another non-zero fraction, keep the dividend unchanged and multiply by the reciprocal of the divisor: (a/b) ÷ (c/d) = (a/b) × (d/c).',
        ],
        keyPoints: [
          'Reciprocal swaps numerator and denominator; zero has no reciprocal.',
          'Keep first fraction → Change ÷ to × → Flip (take reciprocal of) the second fraction.',
        ],
        examples: [
          {
            id: 'c7-m2-ex2',
            difficulty: 'Medium',
            question: 'A ribbon of length 3 1/2 m is cut into pieces each measuring 7/8 m. How many pieces are obtained?',
            steps: [
              'Convert total length: 3 1/2 m = 7/2 m.',
              'Divide total length by piece length: (7/2) ÷ (7/8) = (7/2) × (8/7) = 8/2 = 4.',
            ],
            finalAnswer: '4 pieces.',
          },
        ],
      },
      {
        id: 'c7-mathematics-ch2-t3',
        title: '2.3 Multiplication & Division of Decimal Numbers',
        explanation: [
          'To multiply two decimals, multiply them as ordinary whole integers ignoring decimal points, then count the total number of digits to the right of the decimal point in both factors and place the point that many digits from the right.',
          'Multiplying by 10, 100, or 1,000 shifts the decimal point 1, 2, or 3 places to the RIGHT. Dividing by 10, 100, or 1,000 shifts it 1, 2, or 3 places to the LEFT. When dividing by another decimal (e.g., 2.5 ÷ 0.5), shift the point equally in both numbers until the divisor becomes a whole number (25 ÷ 5 = 5).',
        ],
        keyPoints: [
          'Product decimal places = sum of decimal places of both factors.',
          '× 10ⁿ shifts decimal RIGHT by n places; ÷ 10ⁿ shifts decimal LEFT by n places.',
        ],
        examples: [
          {
            id: 'c7-m2-ex3',
            difficulty: 'Medium',
            question: 'A vehicle covers 43.2 km in 2.4 litres of petrol. How far will it travel in 1 litre of petrol?',
            steps: [
              'Distance per litre = 43.2 ÷ 2.4.',
              'Multiply both numerator and denominator by 10 to remove decimals: 432 ÷ 24 = 18.',
            ],
            finalAnswer: '18 km per litre.',
          },
        ],
      },
    ],
    definitions: [
      { term: 'Reciprocal', meaning: 'The multiplicative inverse obtained by interchanging numerator and denominator of a non-zero fraction (product = 1).' },
      { term: 'Proper Fraction', meaning: 'A fraction whose numerator is strictly smaller than its denominator (value less than 1).' },
    ],
    formulas: [
      {
        name: 'Division of Fractions Rule',
        expression: '(a / b) ÷ (c / d) = (a / b) × (d / c)',
        symbols: 'b ≠ 0, c ≠ 0, d ≠ 0',
      },
    ],
    commonMistakes: [
      'Taking the reciprocal of the first fraction instead of the divisor during division.',
      'Forgetting to add zeros on the left when shifting a decimal left by 2 or 3 places (e.g., 0.7 ÷ 100 = 0.007).',
    ],
    tables: [
      {
        title: 'Quick Decimal Point Shift Guide',
        headers: ['Operation', 'Direction of Decimal Shift', 'Example'],
        rows: [
          ['× 10 / × 100 / × 1000', 'Right by 1, 2, or 3 digits', '3.45 × 100 = 345'],
          ['÷ 10 / ÷ 100 / ÷ 1000', 'Left by 1, 2, or 3 digits', '3.45 ÷ 10 = 0.345'],
        ],
      },
    ],
    summary:
      'Fraction multiplication multiplies numerators over denominators, while fraction division multiplies by the divisor’s reciprocal. Decimal arithmetic obeys base-10 place value: count total decimal digits when multiplying and scale out divisor decimals when dividing.',
    quickRevision: [
      'Convert mixed numbers to improper fractions before multiplying or dividing.',
      'Only the second fraction (divisor) gets flipped in division.',
      'For decimal division a ÷ b, shift both decimal points right equally until b is an integer.',
    ],
    practiceQuestions: [
      {
        id: 'c7-m2-pq1',
        question: 'Evaluate: 0.04 × 0.005.',
        answer: '0.0002',
        explanation: '4 × 5 = 20; total decimal places = 2 + 3 = 5, so 0.00020 = 0.0002.',
      },
    ],
  },

  'c7-science-ch2': {
    id: 'c7-science-ch2',
    classNum: 7,
    subjectId: 'science',
    bookTitle: 'Science — Textbook for Class VII (NCERT Rationalised)',
    chapterNumber: 2,
    title: 'Nutrition in Animals',
    edition: 'NCERT Rationalised Edition',
    sourceUrl: 'https://ncert.nic.in/textbook.php?gesc1=0-13',
    verificationDate: '2026-11-21',
    status: 'Fully reviewed',
    overview:
      'Explains how animals ingest and break down complex food into simple soluble nutrients, detailing every organ of the human alimentary canal, rumination in cattle, and intracellular digestion in Amoeba.',
    learningObjectives: [
      'Trace food through ingestion, digestion, absorption, assimilation, and egestion in humans.',
      'Describe the roles of salivary amylase, gastric HCl, bile juice, pancreatic enzymes, and intestinal villi.',
      'Explain cellulose digestion in ruminants and pseudopodia feeding in Amoeba.',
    ],
    topicChecklist: [
      '2.1 Five Steps of Holozoic Nutrition & Human Mouth',
      '2.2 Stomach, Liver, Pancreas & Small Intestine Absorption',
      '2.3 Digestion in Grass-Eating Ruminants & Amoeba',
    ],
    topics: [
      {
        id: 'c7-science-ch2-t1',
        title: '2.1 Five Steps of Holozoic Nutrition & Human Mouth',
        explanation: [
          'Animals obtain complex solid organic food and convert it into simpler soluble molecules through five sequential stages: Ingestion (taking in food), Digestion (breaking complex molecules into soluble forms), Absorption (passing digested nutrients into blood), Assimilation (building body substances and releasing energy inside cells), and Egestion (eliminating undigested waste).',
          'Digestion begins right in the buccal cavity (mouth). Four types of human teeth mechanically crush food: incisors cut/bite, canines pierce/tear, and premolars and molars chew and grind. Simultaneously, salivary glands secrete saliva containing enzymes that convert insoluble starch into sweet soluble sugar.',
        ],
        keyPoints: [
          'Mouth: mechanical chewing by 32 adult teeth + chemical breakdown of starch to sugar by saliva.',
          'Oesophagus pushes crushed food downward to the stomach via wave-like muscular contraction (peristalsis).',
        ],
        examples: [
          {
            id: 'c7-s7-2-ex1',
            difficulty: 'Easy',
            question: 'Why does chewed boiled rice stop turning blue-black with iodine solution, whereas unchewed boiled rice turns dark blue-black?',
            steps: [
              'Boiled rice contains abundant starch, which reacts with iodine to turn blue-black.',
              'Chewing mixes food with saliva, which breaks down starch into simple sugars that do not react with iodine.',
            ],
            finalAnswer: 'Saliva converts starch in rice into simple sugar during chewing.',
          },
        ],
      },
      {
        id: 'c7-science-ch2-t2',
        title: '2.2 Stomach, Liver, Pancreas & Small Intestine Absorption',
        explanation: [
          'The J-shaped muscular stomach wall secretes mucus (which protects the inner lining), hydrochloric acid (which kills swallowed bacteria and activates digestive enzymes), and gastric digestive juices that begin breaking down proteins.',
          'Food then enters the coiled ~7.5 m small intestine, where digestion finishes completely. The liver—our body’s largest gland—secretes bile (stored in the gall bladder) to emulsify fats into tiny droplets. The pancreas releases pancreatic juice acting on carbohydrates, fats, and proteins, while intestinal juice turns carbohydrates into glucose, fats into fatty acids + glycerol, and proteins into amino acids.',
          'Thousands of finger-like projections called villi line the inner small intestine, multiplying surface area so blood vessels rapidly absorb nutrients. The ~1.5 m large intestine absorbs leftover water and salts from undigested residue before egestion.',
        ],
        keyPoints: [
          'End products of complete digestion: Glucose, Fatty acids + Glycerol, and Amino acids.',
          'Bile from the liver helps digest fats; villi increase absorptive surface area inside the small intestine.',
        ],
        examples: [
          {
            id: 'c7-s7-2-ex2',
            difficulty: 'Medium',
            question: 'Name the small finger-like projections on the inner wall of the small intestine and state their exact function.',
            steps: [
              'These projections are called villi (singular: villus).',
              'They increase the surface area of the small intestine for rapid absorption of digested food into blood capillaries.',
            ],
            finalAnswer: 'Villi; they maximize surface area to absorb digested nutrients into the bloodstream.',
          },
        ],
      },
      {
        id: 'c7-science-ch2-t3',
        title: '2.3 Digestion in Grass-Eating Ruminants & Amoeba',
        explanation: [
          'Grazing herbivores such as cows, buffaloes, and deer quickly swallow grass and store it in a specialized stomach chamber called the rumen. There, beneficial bacteria partially digest tough plant cellulose into a soft lump called cud. Later, the animal brings small lumps of cud back to the mouth and chews them thoroughly—a process known as rumination.',
          'Microscopic single-celled Amoeba living in pond water lacks a mouth or gut. When it senses food, it pushes out temporary finger-like extensions of cytoplasm called pseudopodia ("false feet") to engulf the food particle inside a food vacuole, where digestive juices break it down.',
        ],
        keyPoints: [
          'Rumen bacteria help cattle digest cellulose—something human digestive enzymes cannot digest.',
          'Amoeba engulfs food using pseudopodia and digests it inside a food vacuole.',
        ],
        examples: [
          {
            id: 'c7-s7-2-ex3',
            difficulty: 'Easy',
            question: 'Why can cows obtain energy directly from grass cellulose whereas humans cannot?',
            steps: [
              'Grass is rich in cellulose, a tough plant carbohydrate.',
              'Ruminants like cows possess a rumen and caecum containing specialized bacteria capable of digesting cellulose, which humans lack.',
            ],
            finalAnswer: 'Cows host cellulose-digesting bacteria in their rumen, whereas humans lack these bacteria.',
          },
        ],
      },
    ],
    definitions: [
      { term: 'Villi', meaning: 'Thousands of tiny finger-like outgrowths lining the inner small intestine that boost surface area for nutrient absorption.' },
      { term: 'Rumination', meaning: 'The process in which cud returns to a ruminant animal’s mouth in small lumps for thorough secondary chewing.' },
      { term: 'Pseudopodia', meaning: 'Temporary finger-like cytoplasmic extensions pushed out by Amoeba for movement and capturing food.' },
    ],
    formulas: [
      {
        name: 'End Products of Human Digestion',
        expression: 'Carbohydrates → Glucose | Proteins → Amino Acids | Fats → Fatty Acids + Glycerol',
        symbols: 'Completed in the small intestine before absorption through villi',
      },
    ],
    commonMistakes: [
      'Thinking digestion ends in the stomach—almost all final digestion and nutrient absorption occur in the small intestine.',
      'Confusing egestion (undigested food faeces via anus) with excretion (metabolic waste like urea via kidneys).',
    ],
    tables: [
      {
        title: 'Human Alimentary Canal Secretions Summary',
        headers: ['Organ / Gland', 'Secretion', 'Key Nutrient Acted Upon'],
        rows: [
          ['Salivary Glands (Mouth)', 'Saliva', 'Breaks starch into simple sugar'],
          ['Stomach', 'HCl, Mucus, Gastric Juice', 'Kills bacteria; begins protein breakdown'],
          ['Liver (via Gall Bladder)', 'Bile Juice', 'Emulsifies fats for digestion'],
          ['Small Intestine', 'Intestinal Juice (+ Pancreatic juice)', 'Completes digestion into glucose, amino acids, fatty acids'],
        ],
      },
    ],
    summary:
      'Animal nutrition transforms complex food into soluble nutrients via coordinated mechanical and chemical steps. In humans, saliva, gastric acid, bile, pancreatic juice, and small-intestinal villi complete digestion and absorption; ruminants digest cellulose via rumen microbes, and Amoeba digests inside food vacuoles formed by pseudopodia.',
    quickRevision: [
      'Five steps: Ingestion → Digestion → Absorption → Assimilation → Egestion.',
      'Liver is the largest gland and secretes bile; villi absorb digested nutrients in the small intestine.',
      'Amoeba uses pseudopodia and food vacuoles; cows ferment cellulose in the rumen.',
    ],
    practiceQuestions: [
      {
        id: 'c7-s7-2-pq1',
        question: 'What are the three final absorbable end products of carbohydrate, protein, and fat digestion in humans?',
        answer: 'Glucose (from carbohydrates), amino acids (from proteins), and fatty acids plus glycerol (from fats).',
        explanation: 'All three become small, soluble molecules ready to cross intestinal villi into blood and lymph.',
      },
    ],
  },

  'c7-science-ch4': {
    id: 'c7-science-ch4',
    classNum: 7,
    subjectId: 'science',
    bookTitle: 'Science — Textbook for Class VII (NCERT Rationalised)',
    chapterNumber: 4,
    title: 'Acids, Bases and Salts',
    edition: 'NCERT Rationalised Edition',
    sourceUrl: 'https://ncert.nic.in/textbook.php?gesc1=0-13',
    verificationDate: '2026-11-21',
    status: 'Fully reviewed',
    overview:
      'Distinguishes acidic, basic, and neutral substances safely using litmus, turmeric, China rose, and phenolphthalein indicators, and connects neutralisation reactions to indigestion, ant stings, soil treatment, and factory waste.',
    learningObjectives: [
      'Predict colour changes of red/blue litmus, turmeric, China rose, and phenolphthalein in acids, bases, and neutral liquids.',
      'Define neutralisation as an exothermic acid–base reaction producing salt and water.',
      'Apply neutralisation principles to everyday remedies (antacids, calamine, soil slaked lime, organic manure).',
    ],
    topicChecklist: [
      '4.1 Acids vs Bases & Natural Indicators',
      '4.2 Phenolphthalein & Acid Rain',
      '4.3 Neutralisation Reaction & Everyday Applications',
    ],
    topics: [
      {
        id: 'c7-science-ch4-t1',
        title: '4.1 Acids vs Bases & Natural Indicators',
        explanation: [
          'Acids are sour-tasting substances found naturally in foods—citric acid in lemons, lactic acid in curd, acetic acid in vinegar, tartaric acid in tamarind, and oxalic acid in spinach. Bases feel soapy to the touch and taste bitter, such as baking soda solution, soap, milk of magnesia, and lime water.',
          'Because tasting unknown laboratory chemicals is unsafe, chemists rely on indicators—special dyes that change colour when added to acidic or basic media. Litmus (extracted from lichens) turns blue litmus RED in acids, turns red litmus BLUE in bases, and causes no change in neutral solutions like distilled water.',
          'Turmeric paper stays yellow in acidic or neutral solutions but turns bright reddish-brown in bases (which is why soap turns a yellow curry stain red!). China rose (Gudhal) petals extract turns dark pink (magenta) in acids and green in bases.',
        ],
        keyPoints: [
          'Acids: Blue litmus → Red; Bases: Red litmus → Blue.',
          'Turmeric turns reddish-brown only in bases; China rose turns magenta in acids and green in bases.',
        ],
        examples: [
          {
            id: 'c7-s7-4-ex1',
            difficulty: 'Easy',
            question: 'A turmeric stain on a white school shirt turns brick-red when washed with soap. Why?',
            steps: [
              'Soap solution is basic (alkaline) in nature.',
              'Turmeric is a natural indicator that stays yellow in neutral/acidic liquids but turns reddish-brown in a basic medium.',
            ],
            finalAnswer: 'Because soap is basic and turns turmeric indicator reddish-brown.',
          },
        ],
      },
      {
        id: 'c7-science-ch4-t2',
        title: '4.2 Phenolphthalein & Acid Rain',
        explanation: [
          'Phenolphthalein is a synthetic indicator widely used in titrations: it remains completely colourless in acidic and neutral solutions, and turns vibrant pink in basic solutions.',
          'When industrial air pollutants such as carbon dioxide, sulphur dioxide, and nitrogen dioxide dissolve in raindrops, they form carbonic, sulphuric, and nitric acids. This rain (acid rain) damages marble monuments like the Taj Mahal, corrodes metal structures, and harms crops and aquatic organisms.',
        ],
        keyPoints: [
          'Phenolphthalein: Colourless in acid/neutral → Bright pink in base.',
          'SO₂, NO₂, and CO₂ dissolve in rain water to cause damaging acid rain.',
        ],
        examples: [
          {
            id: 'c7-s7-4-ex2',
            difficulty: 'Medium',
            question: 'Three unlabelled test tubes contain dilute HCl, NaOH solution, and sugar water. Using only phenolphthalein, how can you identify at least one solution immediately?',
            steps: [
              'Add 2 drops of phenolphthalein to a small sample from each tube.',
              'Only the tube containing basic sodium hydroxide (NaOH) will turn bright pink; both HCl and neutral sugar solution stay colourless.',
            ],
            finalAnswer: 'The sample that turns bright pink is NaOH (base).',
          },
        ],
      },
      {
        id: 'c7-science-ch4-t3',
        title: '4.3 Neutralisation Reaction & Everyday Applications',
        explanation: [
          'When an acidic solution is mixed with a basic solution in the right proportion, both cancel each other’s acidic and basic nature, producing a new substance called a salt and water while releasing heat (exothermic). Word equation: Acid + Base → Salt + Water (Heat evolved). Example: HCl + NaOH → NaCl + H₂O.',
          'Neutralisation solves real everyday problems: (1) Indigestion caused by excess stomach HCl is relieved by taking milk of magnesia (magnesium hydroxide base); (2) Painful formic acid injected by an ant sting is rubbed with baking soda (NaHCO₃) or calamine lotion (zinc carbonate); (3) Over-acidic soil is treated with quicklime (CaO) or slaked lime, while overly basic soil is treated with acid-releasing organic compost; (4) Acidic factory effluents are neutralised with bases before discharge into rivers.',
        ],
        keyPoints: [
          'Acid + Base → Salt + Water + Heat (Exothermic neutralisation).',
          'Milk of magnesia relieves acidity; baking soda / calamine soothes ant stings.',
        ],
        examples: [
          {
            id: 'c7-s7-4-ex3',
            difficulty: 'Easy',
            question: 'A farmer tests his field soil and finds it too acidic for healthy wheat growth. Suggest two materials he should add.',
            steps: [
              'To bring acidic soil toward neutral pH, add a basic substance.',
              'Farmers mix quicklime (calcium oxide, CaO) or slaked lime (calcium hydroxide, Ca(OH)₂).',
            ],
            finalAnswer: 'Quicklime (calcium oxide) or slaked lime (calcium hydroxide).',
          },
        ],
      },
    ],
    definitions: [
      { term: 'Indicator', meaning: 'A natural or synthetic substance that changes colour to signal whether a solution is acidic or basic.' },
      { term: 'Neutralisation', meaning: 'Reaction between an acid and a base producing salt, water, and evolved heat.' },
      { term: 'Salt', meaning: 'A new ionic compound formed (along with water) when an acid reacts with a base; salts may be neutral, acidic, or basic.' },
    ],
    formulas: [
      {
        name: 'General Neutralisation Equation',
        expression: 'Acid + Base → Salt + Water (+ Heat)',
        symbols: 'Example: HCl + NaOH → NaCl + H₂O',
      },
    ],
    commonMistakes: [
      'Assuming every salt is strictly neutral—salts formed from strong acid + weak base are slightly acidic.',
      'Reversing China rose indicator colours: remember Acids → Magenta (dark pink) and Bases → Green.',
    ],
    tables: [
      {
        title: 'Summary of Acid–Base Indicators',
        headers: ['Indicator', 'Colour in Acid', 'Colour in Base', 'Neutral'],
        rows: [
          ['Blue Litmus', 'Turns Red', 'Stays Blue', 'Blue'],
          ['Red Litmus', 'Stays Red', 'Turns Blue', 'Red'],
          ['Turmeric', 'Stays Yellow', 'Turns Reddish-brown', 'Yellow'],
          ['China Rose (Gudhal)', 'Dark Pink (Magenta)', 'Green', 'Light Pink'],
          ['Phenolphthalein', 'Colourless', 'Bright Pink', 'Colourless'],
        ],
      },
    ],
    summary:
      'Natural and synthetic indicators let us classify acids and bases cleanly without tasting chemicals. Neutralisation combines acids and bases to form salt, water, and heat, solving practical problems in medicine, skincare, agriculture, and effluent control.',
    quickRevision: [
      'Blue litmus turns Red in acid; Red litmus turns Blue in base.',
      'Phenolphthalein is pink in bases and colourless in acids.',
      'Antacids, calamine, and slaked lime are everyday neutralisation remedies.',
    ],
    practiceQuestions: [
      {
        id: 'c7-s7-4-pq1',
        question: 'Why should factory waste be neutralised before being released into rivers?',
        answer: 'Factory wastes often contain strong acids that would kill fish and aquatic life unless neutralised with basic substances first.',
        explanation: 'Maintaining neutral river water protects aquatic ecosystems.',
      },
    ],
  },

  'c8-mathematics-ch2': {
    id: 'c8-mathematics-ch2',
    classNum: 8,
    subjectId: 'mathematics',
    bookTitle: 'Mathematics — Textbook for Class VIII (NCERT Rationalised)',
    chapterNumber: 2,
    title: 'Linear Equations in One Variable',
    edition: 'NCERT Rationalised Edition',
    sourceUrl: 'https://ncert.nic.in/textbook.php?hemh1=0-13',
    verificationDate: '2026-11-21',
    status: 'Fully reviewed',
    overview:
      'Teaches systematic transposition and cross-multiplication techniques to solve linear equations when variables appear on both sides or in fractional denominators, and applies them to word problems on numbers, ages, and geometry.',
    learningObjectives: [
      'Solve linear equations having the variable on both sides by grouping variable terms cleanly.',
      'Reduce fractional linear equations to simpler form using LCM and cross-multiplication.',
      'Verify solutions by checking LHS = RHS in the original equation.',
    ],
    topicChecklist: [
      '2.1 Equations Having the Variable on Both Sides',
      '2.2 Reducing Fractional Equations & Cross-Multiplication',
      '2.3 Word Problems & Verification',
    ],
    topics: [
      {
        id: 'c8-mathematics-ch2-t1',
        title: '2.1 Equations Having the Variable on Both Sides',
        explanation: [
          'A linear equation in one variable uses a single variable (such as x) raised strictly to power 1 and equates two algebraic expressions (e.g., 5x − 3 = 3x + 7).',
          'When terms with x appear on both LHS and RHS, use transposition: move all variable terms to one side (typically LHS) and all constant numbers to the opposite side, flipping the sign (+ ↔ −) whenever a term crosses the equals sign.',
          'Always verify the answer by plugging the found value of x back into both the original LHS and RHS separately to confirm equality.',
        ],
        keyPoints: [
          'Moving a term across "=" flips its sign (+ becomes −, × becomes ÷).',
          'Group all x terms on one side and constants on the other before dividing by x’s coefficient.',
        ],
        examples: [
          {
            id: 'c8-m2-ex1',
            difficulty: 'Easy',
            question: 'Solve and check your answer: 5x + 9 = 5 + 3x.',
            steps: [
              'Transpose 3x to LHS and 9 to RHS: 5x − 3x = 5 − 9.',
              'Simplify: 2x = −4 ⇒ x = −2.',
              'Check: LHS = 5(−2) + 9 = −1; RHS = 5 + 3(−2) = −1. LHS = RHS.',
            ],
            finalAnswer: 'x = −2.',
          },
        ],
      },
      {
        id: 'c8-mathematics-ch2-t2',
        title: '2.2 Reducing Fractional Equations & Cross-Multiplication',
        explanation: [
          'Equations containing fractions with numerical denominators such as (x/2) − (1/5) = (x/3) + (1/4) are simplified cleanly in one step by multiplying BOTH sides of the entire equation by the LCM of all denominators.',
          'If an equation appears directly as a single fraction on each side with variables in denominators, (ax + b)/(cx + d) = p/q, apply cross-multiplication: q(ax + b) = p(cx + d), then expand brackets carefully.',
        ],
        keyPoints: [
          'Multiplying both sides by the LCM of denominators clears every fraction in one step.',
          'When multiplying brackets like −2(x − 3), distribute the minus sign to BOTH terms: −2x + 6.',
        ],
        examples: [
          {
            id: 'c8-m2-ex2',
            difficulty: 'Medium',
            question: 'Solve: (x − 5)/3 = (x − 3)/5.',
            steps: [
              'Cross-multiply (or multiply both sides by 15): 5(x − 5) = 3(x − 3).',
              'Expand brackets: 5x − 25 = 3x − 9.',
              'Transpose: 5x − 3x = 25 − 9 ⇒ 2x = 16 ⇒ x = 8.',
            ],
            finalAnswer: 'x = 8.',
          },
        ],
      },
      {
        id: 'c8-mathematics-ch2-t3',
        title: '2.3 Word Problems & Verification',
        explanation: [
          'In age, ratio, digit, or perimeter word problems, choose one unknown as x, express all other quantities in terms of x, form a clean linear equation from the stated relationship, and solve step by step.',
          'After finding x, make sure you answer what the question actually asked—for instance, if the question asks for a rectangle’s area or a father’s current age, substitute x back to compute the final quantity with correct units.',
        ],
        keyPoints: [
          'Ratio a : b can always be written directly as ax and bx.',
          'Double-check whether the problem asks for x or an expression involving x.',
        ],
        examples: [
          {
            id: 'c8-m2-ex3',
            difficulty: 'Medium',
            question: 'The ages of Hari and Harry are in the ratio 5 : 7. Four years from now the ratio of their ages will be 3 : 4. Find their present ages.',
            steps: [
              'Let their present ages be 5x and 7x.',
              'After 4 years, their ages are (5x + 4) and (7x + 4), so (5x + 4)/(7x + 4) = 3/4.',
              'Cross-multiply: 4(5x + 4) = 3(7x + 4) ⇒ 20x + 16 = 21x + 12 ⇒ x = 4.',
              'Present ages: Hari = 5 × 4 = 20 years; Harry = 7 × 4 = 28 years.',
            ],
            finalAnswer: 'Hari is 20 years old and Harry is 28 years old.',
          },
        ],
      },
    ],
    definitions: [
      { term: 'Linear Equation', meaning: 'An algebraic equality involving variables whose highest power is strictly 1.' },
      { term: 'Transposition', meaning: 'Shifting a term from one side of an equation to the other while reversing its + or − sign.' },
    ],
    formulas: [
      {
        name: 'Cross-Multiplication Identity',
        expression: '(ax + b) / (cx + d) = p / q   ⇒   q(ax + b) = p(cx + d)',
        symbols: 'Valid when cx + d ≠ 0 and q ≠ 0',
      },
    ],
    commonMistakes: [
      'Changing only the first term sign when removing a minus bracket: −(x − 4) is −x + 4, never −x − 4.',
      'Forgetting to multiply constant terms (like + 1) when clearing fractions using the LCM.',
    ],
    tables: [
      {
        title: 'Four-Step Equation Solving Checklist',
        headers: ['Step', 'Action', 'Example: 3(t − 3) = 5(2t + 1)'],
        rows: [
          ['1. Expand', 'Clear brackets carefully', '3t − 9 = 10t + 5'],
          ['2. Transpose', 'Move variables left, numbers right', '3t − 10t = 5 + 9'],
          ['3. Simplify', 'Combine like terms', '−7t = 14 ⇒ t = −2'],
          ['4. Check', 'Verify LHS equals RHS', 'LHS = −15, RHS = −15 ✓'],
        ],
      },
    ],
    summary:
      'Linear equations in one variable always simplify to ax + b = 0 using bracket expansion, LCM clearing of fractions, and transposition. Systematic verification guarantees zero arithmetic errors across both pure equations and word problems.',
    quickRevision: [
      'Always clear denominators by multiplying every term on both sides by the LCM.',
      'Verify every solution by substituting back into LHS and RHS.',
    ],
    practiceQuestions: [
      {
        id: 'c8-m2-pq1',
        question: 'Solve: 8x + 4 = 3(x − 1) + 7.',
        answer: 'x = 0',
        explanation: '8x + 4 = 3x − 3 + 7 = 3x + 4 ⇒ 5x = 0 ⇒ x = 0.',
      },
    ],
  },

  'c8-science-ch2': {
    id: 'c8-science-ch2',
    classNum: 8,
    subjectId: 'science',
    bookTitle: 'Science — Textbook for Class VIII (NCERT Rationalised)',
    chapterNumber: 2,
    title: 'Microorganisms: Friend and Foe',
    edition: 'NCERT Rationalised Edition',
    sourceUrl: 'https://ncert.nic.in/textbook.php?hesc1=0-13',
    verificationDate: '2026-11-21',
    status: 'Fully reviewed',
    overview:
      'Classifies bacteria, fungi, protozoa, algae, and viruses, highlights beneficial roles in curd formation, baking, antibiotics, vaccines, and nitrogen fixation, and explains disease transmission and food preservation methods.',
    learningObjectives: [
      'Identify the major groups of microorganisms and understand how viruses differ from cellular microbes.',
      'Explain beneficial roles of Lactobacillus, Yeast, Penicillium, vaccines, and Rhizobium.',
      'Describe food preservation methods and trace the biological nitrogen cycle.',
    ],
    topicChecklist: [
      '2.1 Major Groups of Microorganisms',
      '2.2 Friendly Microbes: Food, Medicine & Agriculture',
      '2.3 Pathogens, Food Preservation & Nitrogen Cycle',
    ],
    topics: [
      {
        id: 'c8-science-ch2-t1',
        title: '2.1 Major Groups of Microorganisms',
        explanation: [
          'Microorganisms (microbes) are tiny organisms invisible to the unaided eye and studied under a microscope. Four cellular groups exist: Bacteria (unicellular, e.g., Lactobacillus, Rhizobium), Fungi (e.g., yeast, bread mould, Penicillium), Protozoa (e.g., Amoeba, Paramecium, Plasmodium), and Algae (e.g., Chlamydomonas, Spirogyra).',
          'Viruses stand apart on the borderline between living and non-living: outside a living cell they remain inert, yet inside a host bacterium, plant, or animal cell they hijack the host machinery to multiply rapidly. Common cold, influenza, polio, measles, and dengue are caused by viruses.',
        ],
        keyPoints: [
          'Four cellular microbe groups: Bacteria, Fungi, Protozoa, Algae.',
          'Viruses reproduce strictly inside living host cells.',
        ],
        examples: [
          {
            id: 'c8-s8-2-ex1',
            difficulty: 'Easy',
            question: 'Name one common human disease caused by (a) a bacterium, (b) a virus, and (c) a protozoan.',
            steps: [
              'Bacterial disease: Tuberculosis, Typhoid, or Cholera.',
              'Viral disease: Polio, Measles, Influenza, or Hepatitis A.',
              'Protozoan disease: Malaria (Plasmodium, carried by female Anopheles mosquito) or Amoebic dysentery.',
            ],
            finalAnswer: '(a) Typhoid/Tuberculosis, (b) Polio/Measles, (c) Malaria.',
          },
        ],
      },
      {
        id: 'c8-science-ch2-t2',
        title: '2.2 Friendly Microbes: Food, Medicine & Agriculture',
        explanation: [
          'In the kitchen, Lactobacillus bacteria multiply in lukewarm milk and convert lactose sugar into lactic acid, setting curd. Yeast respires rapidly and releases carbon dioxide gas bubbles during dough fermentation, making bread, idli, and bhatura soft and fluffy; yeast also converts fruit/grain sugars into alcohol (fermentation, discovered by Louis Pasteur).',
          'In medicine, Alexander Fleming discovered penicillin (the first antibiotic, extracted from Penicillium mould). Antibiotics kill or halt bacterial infections, though they DO NOT work against viruses. Vaccines introduce weakened or dead pathogens so white blood cells produce memory antibodies (Edward Jenner developed the smallpox vaccine in 1798).',
          'In soil fertility, Rhizobium bacteria inside root nodules of leguminous plants (peas, beans, gram) and blue-green algae fix atmospheric nitrogen gas into usable soil nitrates.',
        ],
        keyPoints: [
          'Yeast produces CO₂ during baking and alcohol during fermentation.',
          'Antibiotics cure bacterial infections only—never viral colds or flu.',
          'Vaccines stimulate memory antibodies for lifelong immunity.',
        ],
        examples: [
          {
            id: 'c8-s8-2-ex2',
            difficulty: 'Medium',
            question: 'Why does dough rise and smell slightly fruity when mixed with sugar, warm water, and baker’s yeast?',
            steps: [
              'Yeast cells use sugar for anaerobic respiration.',
              'This releases carbon dioxide gas (whose trapped bubbles expand the dough volume) along with trace ethanol.',
            ],
            finalAnswer: 'Yeast respires rapidly and produces CO₂ bubbles that make the dough rise.',
          },
        ],
      },
      {
        id: 'c8-science-ch2-t3',
        title: '2.3 Pathogens, Food Preservation & Nitrogen Cycle',
        explanation: [
          'Disease-causing microbes are called pathogens. Insects and animals act as carriers: female Anopheles mosquitoes spread Malaria, female Aedes mosquitoes spread Dengue, and houseflies contaminate uncovered food with typhoid and cholera bacteria.',
          'Food spoilage releases toxic chemicals (food poisoning). Preservation slows microbe growth using chemical preservatives (sodium benzoate), common salt (pickles, meat), thick sugar syrup (jams, jellies), oil & vinegar, refrigeration, or Louis Pasteur’s Pasteurisation—heating milk to ~70°C for 15–30 seconds and suddenly chilling it before sealing.',
          'The Nitrogen Cycle keeps Earth’s ~78% atmospheric nitrogen constant: lightning and Rhizobium bacteria fix N₂ into soil nitrates → plants absorb nitrates to build proteins → animals eat plants → decomposers convert wastes back into ammonia/nitrates → denitrifying bacteria release N₂ back to the air.',
        ],
        keyPoints: [
          'Pasteurisation: 70°C for 15–30 s followed by rapid chilling destroys microbes in milk.',
          'Salt, sugar, oil/vinegar, and refrigeration stop microbes by removing moisture or lowering temperature.',
          'Nitrogen cycle balances atmospheric N₂ fixation and denitrification.',
        ],
        examples: [
          {
            id: 'c8-s8-2-ex3',
            difficulty: 'Easy',
            question: 'Why can pasteurised packet milk be consumed safely without boiling it first?',
            steps: [
              'During commercial pasteurisation, milk is heated to around 70°C for 15–30 seconds and chilled abruptly.',
              'This thermal shock eliminates harmful microbes before airtight sealing.',
            ],
            finalAnswer: 'Pasteurisation has already destroyed harmful microbes by rapid heating and cooling.',
          },
        ],
      },
    ],
    definitions: [
      { term: 'Fermentation', meaning: 'Conversion of sugar into alcohol (and CO₂) by yeast in the absence of oxygen, discovered by Louis Pasteur.' },
      { term: 'Antibiotics', meaning: 'Medicines produced by bacteria or fungi that kill or stop the growth of disease-causing bacteria.' },
      { term: 'Pasteurisation', meaning: 'Heating milk to about 70°C for 15–30 seconds followed by sudden chilling and storage to prevent spoilage.' },
    ],
    formulas: [
      {
        name: 'Nitrogen Cycle Summary',
        expression: 'Atmospheric N₂ (78%) → Fixed Nitrates (Rhizobium / Lightning) → Plant/Animal Proteins → Decomposers → N₂ Gas',
        symbols: 'Maintains atmospheric nitrogen constant across ecosystems',
      },
    ],
    commonMistakes: [
      'Taking antibiotics for viral infections like the common cold or flu—antibiotics target bacteria only.',
      'Confusing Anopheles mosquito (Malaria carrier) with Aedes mosquito (Dengue carrier).',
    ],
    tables: [
      {
        title: 'Common Human Diseases Caused by Microorganisms',
        headers: ['Disease', 'Causative Microbe', 'Mode of Transmission'],
        rows: [
          ['Tuberculosis & Measles', 'Bacterium (TB) / Virus (Measles)', 'Air droplets'],
          ['Cholera & Typhoid', 'Bacteria', 'Contaminated water / food'],
          ['Malaria', 'Protozoan (Plasmodium)', 'Female Anopheles mosquito'],
          ['Dengue', 'Virus', 'Female Aedes mosquito'],
        ],
      },
    ],
    summary:
      'Microorganisms encompass both helpful allies in fermentation, medicine, and soil fertility and dangerous pathogens spreading via air, water, food, and vectors. Vaccines, sensible antibiotic use, hygienic preservation, and nitrogen-fixing bacteria illustrate how microbiology touches daily life.',
    quickRevision: [
      'Lactobacillus sets curd; Yeast releases CO₂ for baking and ethanol for brewing.',
      'Alexander Fleming discovered Penicillin; Edward Jenner discovered the smallpox vaccine.',
      'Rhizobium lives in legume root nodules and fixes atmospheric nitrogen.',
    ],
    practiceQuestions: [
      {
        id: 'c8-s8-2-pq1',
        question: 'How does Rhizobium benefit leguminous crops such as pea and gram?',
        answer: 'Rhizobium bacteria live inside legume root nodules and convert atmospheric nitrogen gas into soluble nitrogen compounds that plants absorb.',
        explanation: 'This symbiotic partnership naturally enriches soil nitrogen without extra chemical fertiliser.',
      },
    ],
  },

  'c8-science-ch8': {
    id: 'c8-science-ch8',
    classNum: 8,
    subjectId: 'science',
    bookTitle: 'Science — Textbook for Class VIII (NCERT Rationalised)',
    chapterNumber: 8,
    title: 'Force and Pressure',
    edition: 'NCERT Rationalised Edition',
    sourceUrl: 'https://ncert.nic.in/textbook.php?hesc1=0-13',
    verificationDate: '2026-11-21',
    status: 'Fully reviewed',
    overview:
      'Defines force as a push or pull arising from interaction, classifies contact and non-contact forces, introduces Pressure = Force / Area (Pascal), and explains liquid column pressure and atmospheric pressure.',
    learningObjectives: [
      'Identify the five physical effects a force can produce on an object’s speed, direction, or shape.',
      'Compare contact forces (muscular, friction) with non-contact forces (magnetic, electrostatic, gravitational).',
      'Calculate pressure accurately and explain why fluids exert sideways/upward pressure and atmospheric pressure.',
    ],
    topicChecklist: [
      '8.1 Force as Interaction & Effects of Force',
      '8.2 Contact vs Non-Contact Forces',
      '8.3 Pressure, Fluid Pressure & Atmospheric Pressure',
    ],
    topics: [
      {
        id: 'c8-science-ch8-t1',
        title: '8.1 Force as Interaction & Effects of Force',
        explanation: [
          'A push or a pull acting on an object is called a force. Crucially, forces only arise when at least two objects interact—a bat striking a ball, or two magnets facing each other. Force has both magnitude (strength) and direction.',
          'Forces acting in the same direction add together, whereas forces acting in opposite directions subtract (net force = difference between magnitudes, acting in the stronger force’s direction). An applied force can make a stationary object move, speed up or slow down a moving body, change its direction of motion, or change its shape (like squeezing a sponge or kneading dough).',
        ],
        keyPoints: [
          'Same direction forces add (F₁ + F₂); opposite forces subtract (|F₁ − F₂|).',
          'Force can alter an object’s state of motion (speed/direction) or deform its shape.',
        ],
        examples: [
          {
            id: 'c8-s8-8-ex1',
            difficulty: 'Easy',
            question: 'Two teams pull a rope in opposite directions during tug-of-war with 450 N east and 380 N west. Find the net force and direction.',
            steps: [
              'Opposite forces subtract: Net Force = 450 N − 380 N = 70 N.',
              'The net force acts toward the stronger pull (east).',
            ],
            finalAnswer: '70 N toward East.',
          },
        ],
      },
      {
        id: 'c8-science-ch8-t2',
        title: '8.2 Contact vs Non-Contact Forces',
        explanation: [
          'Contact forces require physical touching between bodies: Muscular force uses muscle action (lifting a bucket, bullocks pulling a cart), while Friction always opposes relative sliding or rolling motion between touching surfaces.',
          'Non-contact forces act across empty space without physical contact: Magnetic force pulls or pushes magnets/iron across a gap; Electrostatic force acts between electrically charged bodies (a rubbed plastic comb attracting paper bits); and Gravitational force pulls every object in the universe toward every other mass—giving objects weight on Earth.',
        ],
        keyPoints: [
          'Contact: Muscular force, Friction.',
          'Non-contact: Magnetic force, Electrostatic force, Gravitational force (always attractive).',
        ],
        examples: [
          {
            id: 'c8-s8-8-ex2',
            difficulty: 'Easy',
            question: 'Identify the type of force acting when (a) a straw rubbed with paper sticks to a wall and (b) an apple falls toward the ground.',
            steps: [
              'Rubbing transfers electric charge to the straw, creating an attractive electrostatic force across air.',
              'Earth attracts the detached apple downward via gravitational force.',
            ],
            finalAnswer: '(a) Electrostatic force (non-contact); (b) Gravitational force (non-contact).',
          },
        ],
      },
      {
        id: 'c8-science-ch8-t3',
        title: '8.3 Pressure, Fluid Pressure & Atmospheric Pressure',
        explanation: [
          'Pressure is the perpendicular force (thrust) acting per unit surface area: Pressure = Force / Area (SI unit: N/m² or Pascal, Pa). Because Area sits in the denominator, smaller contact area multiplies pressure—explaining why sharp knives cut effortlessly, pointed nails pierce wood easily, and wide school-bag straps reduce shoulder pain.',
          'Liquids and gases (fluids) exert pressure on both the bottom and sidewalls of their container; liquid pressure increases with depth (explaining why dam walls are built thickest at the base) and is equal at the same depth in all directions. Finally, the blanket of air above us exerts huge atmospheric pressure (roughly the weight of a 225 kg mass on a 15 cm × 15 cm area!) which holds rubber suction cups flat onto glass and pushes liquids up drinking straws.',
        ],
        keyPoints: [
          'P = F / A (unit: Pa = N/m²); reducing contact area increases pressure.',
          'Liquid pressure depends on depth, not container width; equal depth → equal pressure.',
          'Atmospheric pressure is balanced inside our bodies by internal blood/air pressure.',
        ],
        examples: [
          {
            id: 'c8-s8-8-ex3',
            difficulty: 'Medium',
            question: 'A wooden crate weighing 300 N rests on a flat face of area 0.5 m². Calculate the pressure it exerts on the floor.',
            steps: [
              'Force F = 300 N, Contact Area A = 0.5 m².',
              'Apply P = F / A = 300 / 0.5 = 600 N/m² (Pa).',
            ],
            finalAnswer: '600 Pa (N/m²).',
          },
        ],
      },
    ],
    definitions: [
      { term: 'Force', meaning: 'A push or pull resulting from an interaction between two objects that can alter motion or shape.' },
      { term: 'Pressure', meaning: 'The perpendicular force acting per unit area of surface (P = F / A; SI unit: Pascal).' },
      { term: 'Atmospheric Pressure', meaning: 'The weight-driven pressure exerted in all directions by the column of air surrounding Earth.' },
    ],
    formulas: [
      {
        name: 'Pressure Formula',
        expression: 'Pressure (P) = Force (F) / Area (A)',
        symbols: 'P in Pascals (N/m²), F in Newtons (N), A in square metres (m²)',
      },
    ],
    commonMistakes: [
      'Dividing force by area in cm² instead of m² when computing Pascals (1 m² = 10,000 cm²).',
      'Thinking atmospheric pressure pushes only downward—fluid pressure acts equally in all directions.',
    ],
    tables: [
      {
        title: 'Why Small vs Large Contact Areas Matter',
        headers: ['Situation', 'Design Choice', 'Effect on Pressure (P = F/A)'],
        rows: [
          ['Sewing needle / sharp knife', 'Tiny tip or blade area', 'Very high pressure cuts/pierces with little force'],
          ['Heavy tractor tyres / wide straps', 'Large surface area', 'Spreads weight to lower pressure on mud or shoulders'],
        ],
      },
    ],
    summary:
      'Forces arise from interactions and can be contact or non-contact, altering speed, direction, or shape. Concentrating force on small areas multiplies pressure (P = F/A), while fluids and Earth’s atmosphere exert substantial pressure at every depth.',
    quickRevision: [
      'Forces in same direction add; opposite forces subtract.',
      'P = F / A (Pa); sharper edges create higher pressure for equal force.',
      'Liquid pressure increases directly with depth below the free surface.',
    ],
    practiceQuestions: [
      {
        id: 'c8-s8-8-pq1',
        question: 'Why are porters seen placing a round twisted cloth under heavy suitcases on their heads?',
        answer: 'The rolled cloth increases the area of contact between the heavy luggage and the head, lowering the pressure felt.',
        explanation: 'Since Pressure = Force / Area, widening the area cuts pressure for the same load.',
      },
    ],
  },

  'c9-mathematics-ch2': {
    id: 'c9-mathematics-ch2',
    classNum: 9,
    subjectId: 'mathematics',
    bookTitle: 'Ganita Manjari (गणित मंजरी) — Textbook of Mathematics for Grade 9',
    chapterNumber: 2,
    title: 'Introduction to Linear & Higher Polynomials',
    edition: 'NCERT 2026–27 Official Edition',
    sourceUrl: 'https://ncert.nic.in/textbook.php',
    verificationDate: '2026-11-21',
    status: 'Fully reviewed',
    overview:
      'Covers algebraic polynomials in one variable, degree classification, finding zeroes, proving and applying the Remainder Theorem and Factor Theorem, and factorising quadratic and cubic polynomials using algebraic identities.',
    learningObjectives: [
      'Identify valid polynomials, coefficients, degree, and zeroes cleanly.',
      'Compute remainders and test linear factors without long division using p(a).',
      'Factorise quadratics by splitting the middle term and apply cubic identities.',
    ],
    topicChecklist: [
      '2.1 Degree, Coefficients & Zeroes of Polynomials',
      '2.2 Remainder Theorem & Factor Theorem',
      '2.3 Splitting the Middle Term & Algebraic Identities',
    ],
    topics: [
      {
        id: 'c9-mathematics-ch2-t1',
        title: '2.1 Degree, Coefficients & Zeroes of Polynomials',
        explanation: [
          'An algebraic expression in variable x is a polynomial only if every exponent on x is a whole number (0, 1, 2, 3, ...). Expressions with negative exponents like 1/x or fractional exponents like √x are NOT polynomials. The highest exponent with a non-zero coefficient is the polynomial’s degree.',
          'Polynomials of degree 1, 2, and 3 are named linear, quadratic, and cubic respectively. A non-zero constant like 7 has degree 0, whereas the zero polynomial (0) has an undefined degree. A real number c is called a zero of p(x) if p(c) = 0.',
        ],
        keyPoints: [
          'Polynomial exponents on variables must be non-negative integers.',
          'Degree 1 = linear; Degree 2 = quadratic; Degree 3 = cubic.',
          'To find the zero of linear p(x) = ax + b, solve ax + b = 0 ⇒ x = −b/a.',
        ],
        examples: [
          {
            id: 'c9-m2-ex1',
            difficulty: 'Easy',
            question: 'Determine whether x + 1/x is a polynomial, and find the zero of p(x) = 3x − 6.',
            steps: [
              'Rewrite 1/x as x⁻¹. Since −1 is a negative integer, x + x⁻¹ is NOT a polynomial.',
              'Set p(x) = 0: 3x − 6 = 0 ⇒ 3x = 6 ⇒ x = 2.',
            ],
            finalAnswer: 'x + 1/x is not a polynomial; the zero of 3x − 6 is x = 2.',
          },
        ],
      },
      {
        id: 'c9-mathematics-ch2-t2',
        title: '2.2 Remainder Theorem & Factor Theorem',
        explanation: [
          'Remainder Theorem: When a polynomial p(x) of degree ≥ 1 is divided by a linear polynomial (x − a), the remainder is simply the numerical value p(a)—saving time over full long division.',
          'Factor Theorem follows directly when the remainder is zero: (x − a) is an exact factor of p(x) if and only if p(a) = 0. Equivalently, if (x − a) is a factor, p(a) must equal 0.',
        ],
        keyPoints: [
          'Remainder when dividing p(x) by (x − a) is p(a).',
          '(x + a) divides p(x) without remainder ⇔ p(−a) = 0.',
        ],
        examples: [
          {
            id: 'c9-m2-ex2',
            difficulty: 'Medium',
            question: 'Find the value of k if (x − 1) is a factor of p(x) = x² + x + k.',
            steps: [
              'By the Factor Theorem, if (x − 1) is a factor, then p(1) = 0.',
              'Substitute x = 1: (1)² + 1 + k = 0 ⇒ 2 + k = 0 ⇒ k = −2.',
            ],
            finalAnswer: 'k = −2.',
          },
        ],
      },
      {
        id: 'c9-mathematics-ch2-t3',
        title: '2.3 Splitting the Middle Term & Algebraic Identities',
        explanation: [
          'To factorise quadratic ax² + bx + c, look for two integers p and q whose sum equals b and whose product equals a × c, then factor by grouping. For cubic polynomials, first guess a root r among factors of the constant term so (x − r) divides p(x), leaving a quadratic factor.',
          'Core Class 9 identities also accelerate expansion and factorisation: (x + y)² = x² + 2xy + y², x² − y² = (x + y)(x − y), (x + y)³ = x³ + y³ + 3xy(x + y), and the conditional cubic rule: if x + y + z = 0, then x³ + y³ + z³ = 3xyz.',
        ],
        keyPoints: [
          'Quadratic ax² + bx + c: choose p + q = b and pq = ac.',
          'If x + y + z = 0, then x³ + y³ + z³ = 3xyz immediately.',
        ],
        examples: [
          {
            id: 'c9-m2-ex3',
            difficulty: 'Medium',
            question: 'Without direct cubing, evaluate (−12)³ + (7)³ + (5)³.',
            steps: [
              'Observe that (−12) + 7 + 5 = 0, so x + y + z = 0 holds.',
              'Apply x³ + y³ + z³ = 3xyz = 3(−12)(7)(5) = −1260.',
            ],
            finalAnswer: '−1260.',
          },
        ],
      },
    ],
    definitions: [
      { term: 'Zero of a Polynomial', meaning: 'A number c for which evaluating the polynomial yields p(c) = 0.' },
      { term: 'Factor Theorem', meaning: '(x − a) is a factor of polynomial p(x) if and only if p(a) = 0.' },
    ],
    formulas: [
      {
        name: 'Conditional Cubic Identity',
        expression: 'x + y + z = 0  ⇒  x³ + y³ + z³ = 3xyz',
        symbols: 'Derived from x³ + y³ + z³ − 3xyz = (x+y+z)(x²+y²+z²−xy−yz−zx)',
      },
    ],
    commonMistakes: [
      'Plugging x = +a instead of x = −a when testing divisor (x + a).',
      'Forgetting that cubic polynomial p(x) can have at most 3 linear factors.',
    ],
    tables: [
      {
        title: 'Essential Algebraic Identities',
        headers: ['Identity Name', 'Formula'],
        rows: [
          ['Difference of Squares', 'x² − y² = (x + y)(x − y)'],
          ['Cube of Sum', '(x + y)³ = x³ + y³ + 3xy(x + y)'],
          ['Sum of Cubes', 'x³ + y³ = (x + y)(x² − xy + y²)'],
        ],
      },
    ],
    summary:
      'Polynomials rely on non-negative integer powers and classify cleanly by degree. The Remainder and Factor Theorems replace tedious division with single-point substitution p(a), while splitting the middle term and cubic identities solve higher factorisations.',
    quickRevision: [
      'Division by (x − a) gives remainder p(a); p(a) = 0 means (x − a) is a factor.',
      'Check x + y + z = 0 before computing sums of three cubes.',
    ],
    practiceQuestions: [
      {
        id: 'c9-m2-pq1',
        question: 'Factorise 6x² + 17x + 5 completely.',
        answer: '(2x + 5)(3x + 1)',
        explanation: 'Product = 6 × 5 = 30, sum = 17 → split as 15x + 2x: 3x(2x + 5) + 1(2x + 5) = (2x + 5)(3x + 1).',
      },
    ],
  },

  'c9-science-ch2': {
    id: 'c9-science-ch2',
    classNum: 9,
    subjectId: 'science',
    bookTitle: 'Exploration (जिज्ञासा) — Textbook of Science for Grade 9',
    chapterNumber: 2,
    title: 'Cell: The Building Block of Life',
    edition: 'NCERT 2026–27 Official Edition',
    sourceUrl: 'https://ncert.nic.in/textbook.php',
    verificationDate: '2026-11-21',
    status: 'Fully reviewed',
    overview:
      'Examines the fundamental structural and functional unit of life—covering Robert Hooke’s discovery, selective permeability and osmosis across the plasma membrane, prokaryotic vs eukaryotic nuclei, and specialized organelles.',
    learningObjectives: [
      'Compare diffusion and osmosis across hypotonic, isotonic, and hypertonic solutions.',
      'Differentiate prokaryotic cells from eukaryotic cells, and plant cells from animal cells.',
      'State the exact functions of mitochondria, plastids, ER, Golgi apparatus, lysosomes, and vacuoles.',
    ],
    topicChecklist: [
      '2.1 Cell Discovery, Plasma Membrane & Osmosis',
      '2.2 Nucleus, Cell Wall & Prokaryotes vs Eukaryotes',
      '2.3 Major Cell Organelles & Cell Division',
    ],
    topics: [
      {
        id: 'c9-science-ch2-t1',
        title: '2.1 Cell Discovery, Plasma Membrane & Osmosis',
        explanation: [
          'In 1665, Robert Hooke coined the term "cell" after observing honeycomb-like cork compartments under a primitive microscope. Anton van Leeuwenhoek observed free-living pond cells in 1674, and Robert Brown discovered the nucleus in 1831. Schleiden, Schwann, and Virchow established Cell Theory: every organism consists of cells, and new cells arise strictly from pre-existing cells.',
          'The outermost flexible lipid-and-protein boundary in animal cells is the plasma membrane, which is selectively permeable—letting gases like O₂ and CO₂ pass via diffusion from higher to lower concentration while controlling solute entry.',
          'Osmosis is the net movement of water molecules through a selectively permeable membrane from higher water concentration (dilute) to lower water concentration (concentrated). In a hypotonic solution, cells swell (endosmosis); in an isotonic bath, net size stays unchanged; in a hypertonic solution, cells shrink (exosmosis / plasmolysis).',
        ],
        keyPoints: [
          'Hypotonic medium → water enters cell (swells); Hypertonic medium → water leaves cell (shrinks).',
          'Plasma membrane flexibility enables Amoeba to engulf food by endocytosis.',
        ],
        examples: [
          {
            id: 'c9-s2-ex1',
            difficulty: 'Easy',
            question: 'Dry raisins soaked in plain water swell up after a few hours, then shrink again if placed in thick sugar syrup. Explain why.',
            steps: [
              'Plain water has higher water concentration than inside the raisin (hypotonic), so water enters by endosmosis.',
              'Concentrated sugar syrup has lower water concentration outside (hypertonic), so water exits by exosmosis.',
            ],
            finalAnswer: 'Endosmosis occurs in plain water (swelling); exosmosis occurs in concentrated syrup (shrinking).',
          },
        ],
      },
      {
        id: 'c9-science-ch2-t2',
        title: '2.2 Nucleus, Cell Wall & Prokaryotes vs Eukaryotes',
        explanation: [
          'Plant, fungal, and bacterial cells possess a rigid outer cell wall outside the plasma membrane—built of tough cellulose in plants—that prevents cells from bursting even in dilute hypotonic solutions.',
          'The nucleus is enclosed by a double nuclear membrane with pores and houses chromatin DNA that condenses into rod-shaped chromosomes before cell division. Bacteria and blue-green algae lack a defined nuclear membrane (their nuclear region is called a nucleoid) and lack membrane-bound organelles—these are prokaryotes. Plants, animals, and fungi with membrane-bound nuclei and organelles are eukaryotes.',
        ],
        keyPoints: [
          'Plant cell wall is cellulose; prevents bursting by exerting wall pressure against water inflow.',
          'Prokaryotes lack a nuclear membrane (nucleoid region only) and membrane-bound organelles.',
        ],
        examples: [
          {
            id: 'c9-s2-ex2',
            difficulty: 'Medium',
            question: 'State two key structural differences between a bacterial (prokaryotic) cell and a plant cheek-like (eukaryotic) cell.',
            steps: [
              'Nuclear region: Prokaryotes have an undefined nucleoid without a nuclear membrane; eukaryotes have a well-defined membrane-bound nucleus.',
              'Organelles: Prokaryotes lack membrane-bound organelles like mitochondria and Golgi bodies, which eukaryotes possess.',
            ],
            finalAnswer: 'Prokaryotes lack a nuclear membrane and membrane-bound organelles; eukaryotes have both.',
          },
        ],
      },
      {
        id: 'c9-science-ch2-t3',
        title: '2.3 Major Cell Organelles & Cell Division',
        explanation: [
          'Eukaryotic cytoplasm houses division-of-labour organelles: Endoplasmic Reticulum (Rough ER synthesises proteins on attached ribosomes; Smooth ER synthesises lipids and detoxifies poisons in liver cells). The Golgi apparatus packages, modifies, and dispatches ER products to targets.',
          'Lysosomes contain potent digestive enzymes to digest worn-out organelles or damaged cells ("suicidal bags"). Mitochondria have folded inner cristae and their own DNA/ribosomes; they release cellular energy as ATP ("powerhouses of the cell"). Plant-exclusive plastids include green chloroplasts for photosynthesis, chromoplasts for flower/fruit colours, and colourless leucoplasts for storing starch, oils, and proteins. Large central vacuoles occupy 50–90% of mature plant cell volume to provide turgidity.',
        ],
        keyPoints: [
          'Mitochondria & Plastids carry their own DNA and 70S-type ribosomes.',
          'Mitochondria make ATP; Chloroplasts run photosynthesis; Lysosomes digest waste.',
        ],
        examples: [
          {
            id: 'c9-s2-ex3',
            difficulty: 'Easy',
            question: 'Which two eukaryotic organelles contain their own genetic material (DNA) and ribosomes?',
            steps: [
              'Most DNA resides in the nucleus, but two semi-autonomous organelles maintain circular DNA and ribosomes.',
              'These are mitochondria (in plants and animals) and plastids (in plants and algae).',
            ],
            finalAnswer: 'Mitochondria and Plastids.',
          },
        ],
      },
    ],
    definitions: [
      { term: 'Osmosis', meaning: 'Net movement of water molecules across a selectively permeable membrane from a region of higher water concentration to lower water concentration.' },
      { term: 'Mitochondria', meaning: 'Double-membraned organelles that generate ATP via cellular respiration, containing their own DNA and ribosomes.' },
      { term: 'Lysosomes', meaning: 'Membrane-bound sacs packed with hydrolytic digestive enzymes that clean cellular debris and self-digest damaged cells.' },
    ],
    formulas: [
      {
        name: 'Osmotic Outcomes',
        expression: 'Hypotonic → Swells | Isotonic → Unchanged | Hypertonic → Shrinks',
        symbols: 'Plant cells resist bursting in hypotonic baths due to rigid cellulose cell walls',
      },
    ],
    commonMistakes: [
      'Writing that animal cells have cell walls—only plant, fungal, and bacterial cells possess cell walls.',
      'Confusing Rough ER (ribosomes → protein synthesis) with Smooth ER (no ribosomes → lipid synthesis).',
    ],
    tables: [
      {
        title: 'Plant Cell vs Animal Cell Comparison',
        headers: ['Feature', 'Plant Cell', 'Animal Cell'],
        rows: [
          ['Cell Wall', 'Present (Cellulose)', 'Absent'],
          ['Plastids (Chloroplasts)', 'Present', 'Absent'],
          ['Vacuole Size', 'Single, huge central vacuole', 'Small, temporary vacuoles or absent'],
        ],
      },
    ],
    summary:
      'Every organism operates through specialized cells bounded by selectively permeable plasma membranes. Prokaryotes maintain simple nucleoids, while eukaryotes coordinate protein/lipid manufacture, ATP energy generation, waste digestion, and osmotic balance via distinct membrane-bound organelles.',
    quickRevision: [
      'Plasma membrane is selectively permeable; plant cell wall is rigid cellulose.',
      'RER makes proteins; SER makes lipids; Golgi packages; Mitochondria supply ATP.',
    ],
    practiceQuestions: [
      {
        id: 'c9-s2-pq1',
        question: 'What happens to a peeled boiled potato vs a fresh raw potato strip placed in concentrated salt water?',
        answer: 'Only the living raw potato strip shrinks because boiling kills plasma membranes, stopping living osmosis.',
        explanation: 'Osmosis requires an intact, living, selectively permeable plasma membrane.',
      },
    ],
  },

  'c9-science-ch6': {
    id: 'c9-science-ch6',
    classNum: 9,
    subjectId: 'science',
    bookTitle: 'Exploration (जिज्ञासा) — Textbook of Science for Grade 9',
    chapterNumber: 6,
    title: 'How Forces Affect Motion & Gravitation',
    edition: 'NCERT 2026–27 Official Edition',
    sourceUrl: 'https://ncert.nic.in/textbook.php',
    verificationDate: '2026-11-21',
    status: 'Fully reviewed',
    overview:
      'Unifies Newton’s three laws of motion, momentum conservation, Newton’s Universal Law of Gravitation, free fall near Earth (g ≈ 9.8 m/s²), mass vs weight, and buoyancy governed by Archimedes’ Principle.',
    learningObjectives: [
      'State and apply Newton’s three laws and F = Δp/Δt = ma to momentum and impact problems.',
      'Calculate gravitational force F = GMm/d² and relate weight W = mg cleanly to mass.',
      'Predict floating vs sinking using buoyant force and Archimedes’ Principle.',
    ],
    topicChecklist: [
      '6.1 Inertia, Momentum & Newton’s Three Laws of Motion',
      '6.2 Universal Law of Gravitation & Free Fall (g)',
      '6.3 Mass vs Weight, Thrust, Pressure & Archimedes’ Principle',
    ],
    topics: [
      {
        id: 'c9-science-ch6-t1',
        title: '6.1 Inertia, Momentum & Newton’s Three Laws of Motion',
        explanation: [
          'Balanced forces cancel out (net force = 0) and cannot alter an object’s state of rest or uniform motion. An unbalanced external force is needed to accelerate a body. Newton’s First Law (Law of Inertia) states that a body continues at rest or in uniform straight-line motion unless acted upon by an unbalanced force; mass measures inertia.',
          'Linear momentum (p = m × v, SI unit: kg·m/s) combines mass and velocity. Newton’s Second Law states that the rate of change of momentum is directly proportional to the applied unbalanced force and occurs in its direction: F = m(v − u)/t = ma (SI unit: Newton, N). Cricket fielders pull hands backward while catching to lengthen Δt and shrink impact force F.',
          'Newton’s Third Law: To every action there is an equal and opposite reaction acting on TWO DIFFERENT bodies (rocket propulsion, walking, boat stepping).',
        ],
        keyPoints: [
          'Inertia grows directly with mass; heavier objects resist acceleration more strongly.',
          'F = ma (1 N produces 1 m/s² acceleration in 1 kg mass).',
          'Action and reaction always act simultaneously on two distinct objects, never cancelling on one.',
        ],
        examples: [
          {
            id: 'c9-s6-ex1',
            difficulty: 'Medium',
            question: 'A constant force acts on a 5 kg object for 2 s, raising its velocity from 3 m/s to 7 m/s. Find the force applied.',
            steps: [
              'Acceleration a = (v − u) / t = (7 − 3) / 2 = 2 m/s².',
              'Force F = m × a = 5 kg × 2 m/s² = 10 N.',
            ],
            finalAnswer: '10 N.',
          },
        ],
      },
      {
        id: 'c9-science-ch6-t2',
        title: '6.2 Universal Law of Gravitation & Free Fall (g)',
        explanation: [
          'Every mass in the universe attracts every other mass with a force proportional to the product of their masses and inversely proportional to the square of the centre-to-centre distance: F = G M m / d², where G = 6.67 × 10⁻¹¹ N·m²/kg².',
          'When an object falls solely under Earth’s gravity (free fall), its acceleration is g = G M_E / R_E² ≈ 9.8 m/s²—completely independent of the falling object’s mass! On the Moon’s surface, g_Moon = (1/6) g_Earth because the Moon has smaller mass and radius.',
        ],
        keyPoints: [
          'Doubling separation distance d cuts gravitational attraction to 1/4 of its original value.',
          'In vacuum, a feather and a hammer fall at identical acceleration g = 9.8 m/s².',
        ],
        examples: [
          {
            id: 'c9-s6-ex2',
            difficulty: 'Medium',
            question: 'If the distance between two spheres is halved, how does the gravitational attraction between them change?',
            steps: [
              'F ∝ 1 / d².',
              'Replacing d by d/2 gives denominator (d/2)² = d²/4, making F′ = 4 F.',
            ],
            finalAnswer: 'The gravitational force becomes 4 times stronger.',
          },
        ],
      },
      {
        id: 'c9-science-ch6-t3',
        title: '6.3 Mass vs Weight, Thrust, Pressure & Archimedes’ Principle',
        explanation: [
          'Mass (m, kg) is the scalar quantity of matter in a body and stays constant everywhere in the universe. Weight (W = m × g, N) is the downward gravitational pull vector on the body, so it drops to one-sixth on the Moon even though mass never changes.',
          'When an object is immersed partly or completely in a fluid, the fluid exerts an upward buoyant force (upthrust). Archimedes’ Principle states that the upward buoyant force equals the weight of the fluid displaced by the body. Objects whose density is less than the liquid’s density float; denser objects sink.',
        ],
        keyPoints: [
          'W = m g; a 60 kg person weighs ~588 N on Earth and ~98 N on the Moon.',
          'Upthrust = Weight of displaced fluid (Archimedes’ Principle).',
        ],
        examples: [
          {
            id: 'c9-s6-ex3',
            difficulty: 'Easy',
            question: 'A stone has a mass of 12 kg on Earth (g = 10 m/s²). Find its mass and weight on the Moon.',
            steps: [
              'Mass never depends on gravity: m_Moon = 12 kg.',
              'Earth weight = 12 × 10 = 120 N; Moon weight = (1/6) × 120 = 20 N.',
            ],
            finalAnswer: 'Mass on Moon = 12 kg; Weight on Moon = 20 N.',
          },
        ],
      },
    ],
    definitions: [
      { term: 'Inertia', meaning: 'Natural tendency of a body to resist any change in its state of rest or uniform straight-line motion.' },
      { term: 'Weight', meaning: 'Gravitational pull force acting on a body (W = m g, SI unit: Newton); varies with local g.' },
      { term: 'Archimedes’ Principle', meaning: 'An immersed body experiences an upward buoyant force equal to the weight of the fluid it displaces.' },
    ],
    formulas: [
      {
        name: 'Newton’s Second Law & Gravitation',
        expression: 'F = m a   |   p = m v   |   F_g = G M m / d²   |   W = m g',
        symbols: 'G = 6.67 × 10⁻¹¹ N·m²/kg², g ≈ 9.8 m/s² on Earth',
      },
    ],
    commonMistakes: [
      'Thinking action and reaction cancel each other—they act on two separate objects.',
      'Confusing mass in kilograms with weight in Newtons.',
    ],
    tables: [
      {
        title: 'Mass vs Weight Comparison',
        headers: ['Property', 'Mass (m)', 'Weight (W = mg)'],
        rows: [
          ['Definition', 'Quantity of matter / measure of inertia', 'Gravitational force exerted by planet'],
          ['SI Unit & Nature', 'kilogram (kg), Scalar', 'Newton (N), Vector (downward)'],
          ['Location dependence', 'Constant everywhere', 'Changes with g (1/6 on Moon)'],
        ],
      },
    ],
    summary:
      'Newton’s laws connect force to inertia, acceleration (F = ma), and paired action-reaction interactions. The Universal Law of Gravitation governs both planetary orbits and free fall near Earth, while Archimedes’ Principle explains buoyancy through displaced fluid weight.',
    quickRevision: [
      'F = m(v − u)/t = ma; p = mv.',
      'F_g = GMm/d²; g does not depend on falling object mass.',
      'Buoyant upthrust equals weight of displaced fluid.',
    ],
    practiceQuestions: [
      {
        id: 'c9-s6-pq1',
        question: 'Why does a heavy steel ship float on ocean water whereas a tiny steel nail sinks?',
        answer: 'A ship is hollow-shaped so it displaces a huge volume of water whose weight exceeds the ship’s weight, whereas a solid nail displaces less water weight than its own weight.',
        explanation: 'Floating depends on average density (including hollow air volume) and total displaced fluid weight.',
      },
    ],
  },

  'c10-mathematics-ch2': {
    id: 'c10-mathematics-ch2',
    classNum: 10,
    subjectId: 'mathematics',
    bookTitle: 'Mathematics — Textbook for Class X (NCERT Rationalised)',
    chapterNumber: 2,
    title: 'Polynomials',
    edition: 'NCERT Rationalised Edition',
    sourceUrl: 'https://ncert.nic.in/textbook.php?jemh1=0-14',
    verificationDate: '2026-11-21',
    status: 'Fully reviewed',
    overview:
      'Interprets polynomial zeroes geometrically as x-intercepts of graphs and derives Vieta’s algebraic sum and product relations linking quadratic zeroes α, β directly to coefficients a, b, c.',
    learningObjectives: [
      'Read the number of real zeroes directly from the graph y = p(x) crossing the x-axis.',
      'Verify α + β = −b/a and αβ = c/a for quadratic polynomials.',
      'Construct a quadratic polynomial cleanly from given sum and product of zeroes.',
    ],
    topicChecklist: [
      '2.1 Geometrical Meaning of Zeroes of a Polynomial',
      '2.2 Zeroes–Coefficients Relationship for Quadratics',
      '2.3 Constructing Quadratics & Symmetric Zero Expressions',
    ],
    topics: [
      {
        id: 'c10-mathematics-ch2-t1',
        title: '2.1 Geometrical Meaning of Zeroes of a Polynomial',
        explanation: [
          'For any polynomial y = p(x), a real number k is a zero if p(k) = 0, meaning the graph point (k, 0) lies squarely on the x-axis. Therefore, the number of real zeroes of y = p(x) equals the exact number of distinct points where the curve intersects (or touches) the x-axis.',
          'A linear graph y = ax + b (a ≠ 0) is a straight line cutting the x-axis once. A quadratic graph y = ax² + bx + c (a ≠ 0) forms an upward parabola (if a > 0) or downward parabola (if a < 0) that cuts the x-axis at 2, 1 (touching tangentially), or 0 points—meaning a polynomial of degree n has at most n real zeroes.',
        ],
        keyPoints: [
          'Real zeroes of y = p(x) = number of x-axis intersections (ignore y-axis cuts).',
          'Touching the x-axis without crossing counts as one repeated real zero.',
        ],
        examples: [
          {
            id: 'c10-m2-ex1',
            difficulty: 'Easy',
            question: 'A parabolic curve y = p(x) opens upward and its vertex touches the x-axis at (3, 0). How many real zeroes does it have?',
            steps: [
              'The parabola touches the x-axis at only one point x = 3.',
              'Hence it has 1 distinct real zero (two equal real zeroes: α = β = 3).',
            ],
            finalAnswer: '1 real zero at x = 3.',
          },
        ],
      },
      {
        id: 'c10-mathematics-ch2-t2',
        title: '2.2 Zeroes–Coefficients Relationship for Quadratics',
        explanation: [
          'If α and β are the zeroes of p(x) = ax² + bx + c (a ≠ 0), then (x − α) and (x − β) are factors, giving k(x − α)(x − β) = kx² − k(α + β)x + kαβ.',
          'Matching coefficients term-by-term reveals two classic identities: Sum of zeroes α + β = −b/a = −(coefficient of x)/(coefficient of x²), and Product of zeroes αβ = c/a = (constant term)/(coefficient of x²).',
        ],
        keyPoints: [
          'α + β = −b / a   and   αβ = c / a.',
          'Always write polynomials in standard descending order ax² + bx + c before reading a, b, c.',
        ],
        examples: [
          {
            id: 'c10-m2-ex2',
            difficulty: 'Medium',
            question: 'Find the zeroes of p(x) = x² − 2x − 8 and verify the relationship between zeroes and coefficients.',
            steps: [
              'Factorise: x² − 4x + 2x − 8 = (x − 4)(x + 2) = 0 ⇒ zeroes are α = 4 and β = −2.',
              'Compare with a = 1, b = −2, c = −8.',
              'Sum: α + β = 4 + (−2) = 2; Formula: −b/a = −(−2)/1 = 2 ✓.',
              'Product: αβ = 4 × (−2) = −8; Formula: c/a = −8/1 = −8 ✓.',
            ],
            finalAnswer: 'Zeroes are 4 and −2; both sum (2) and product (−8) match −b/a and c/a.',
          },
        ],
      },
      {
        id: 'c10-mathematics-ch2-t3',
        title: '2.3 Constructing Quadratics & Symmetric Zero Expressions',
        explanation: [
          'Given the sum S = α + β and product P = αβ, any quadratic polynomial having those zeroes takes the form p(x) = k[x² − Sx + P] for any non-zero constant k (clearing fractional denominators neatly with k).',
          'For board problems asking for 1/α + 1/β or α² + β² without finding α and β individually, rewrite them in terms of S and P: 1/α + 1/β = (α + β)/(αβ) = S/P, and α² + β² = (α + β)² − 2αβ = S² − 2P.',
        ],
        keyPoints: [
          'Quadratic formula from sum S & product P: k[x² − Sx + P].',
          'α² + β² = (α + β)² − 2αβ;   1/α + 1/β = (α + β)/(αβ).',
        ],
        examples: [
          {
            id: 'c10-m2-ex3',
            difficulty: 'Medium',
            question: 'Write a quadratic polynomial whose sum and product of zeroes are 1/4 and −1 respectively.',
            steps: [
              'Use k[x² − Sx + P] with S = 1/4 and P = −1: k[x² − (1/4)x − 1].',
              'Choose k = 4 to obtain integer coefficients: 4x² − x − 4.',
            ],
            finalAnswer: '4x² − x − 4 (or k(x² − x/4 − 1)).',
          },
        ],
      },
    ],
    definitions: [
      { term: 'Parabola', meaning: 'The U-shaped curve (opening upward if a > 0 or downward if a < 0) representing a quadratic polynomial y = ax² + bx + c.' },
      { term: 'Zeroes of p(x)', meaning: 'Values of x where p(x) = 0, corresponding geometrically to points where y = p(x) meets the x-axis.' },
    ],
    formulas: [
      {
        name: 'Vieta’s Quadratic Relations',
        expression: 'α + β = −b / a   |   αβ = c / a   |   p(x) = k[x² − (α + β)x + αβ]',
        symbols: 'For p(x) = ax² + bx + c with a ≠ 0',
      },
    ],
    commonMistakes: [
      'Counting y-axis intersections instead of x-axis intersections when reading graphs.',
      'Reordering terms mentally incorrectly in polynomials like 6x² − 3 − 7x (here b = −7 and c = −3, not b = −3!).',
    ],
    tables: [
      {
        title: 'Useful Symmetric Zero Identities',
        headers: ['Expression Needed', 'Rewrite Using S = α+β, P = αβ'],
        rows: [
          ['1/α + 1/β', 'S / P'],
          ['α² + β²', 'S² − 2P'],
          ['(α − β)²', 'S² − 4P'],
        ],
      },
    ],
    summary:
      'Zeroes of a polynomial correspond to its x-axis intercepts. For quadratics ax² + bx + c, α + β = −b/a and αβ = c/a let us solve board questions on coefficients, construct new polynomials, and evaluate symmetric expressions directly.',
    quickRevision: [
      'Graph crosses x-axis n times → n real zeroes.',
      'Always sort ax² + bx + c into standard descending order before reading a, b, c.',
    ],
    practiceQuestions: [
      {
        id: 'c10-m2-pq1',
        question: 'If α and β are zeroes of x² − 5x + 6, find α² + β².',
        answer: '13',
        explanation: 'α + β = 5 and αβ = 6, so α² + β² = 5² − 2(6) = 25 − 12 = 13.',
      },
    ],
  },

  'c10-mathematics-ch4': {
    id: 'c10-mathematics-ch4',
    classNum: 10,
    subjectId: 'mathematics',
    bookTitle: 'Mathematics — Textbook for Class X (NCERT Rationalised)',
    chapterNumber: 4,
    title: 'Quadratic Equations',
    edition: 'NCERT Rationalised Edition',
    sourceUrl: 'https://ncert.nic.in/textbook.php?jemh1=0-14',
    verificationDate: '2026-11-21',
    status: 'Fully reviewed',
    overview:
      'Covers standard quadratic form ax² + bx + c = 0, root-finding by splitting the middle term and Sridharacharya’s quadratic formula, and classifying root nature via the discriminant D = b² − 4ac.',
    learningObjectives: [
      'Test whether algebraic equations simplify to standard quadratic degree 2.',
      'Find exact roots via factorisation and the quadratic formula x = (−b ± √D)/(2a).',
      'Determine whether roots are distinct real, equal real, or non-real using D = b² − 4ac.',
    ],
    topicChecklist: [
      '4.1 Standard Form & Factorisation of Quadratics',
      '4.2 Quadratic Formula (Sridharacharya’s Formula)',
      '4.3 Discriminant D & Nature of Roots',
    ],
    topics: [
      {
        id: 'c10-mathematics-ch4-t1',
        title: '4.1 Standard Form & Factorisation of Quadratics',
        explanation: [
          'Any equation reducible to ax² + bx + c = 0 where a, b, c are real numbers and a ≠ 0 is a quadratic equation. Checking degree after expanding BOTH sides is essential: an apparent x² term may cancel out, leaving a linear equation.',
          'Roots satisfy the equation (making LHS = 0). By splitting the middle term bx into px + qx where p + q = b and p × q = a × c, factorise ax² + bx + c into two linear brackets and set each bracket to zero.',
        ],
        keyPoints: [
          'Always expand and collect terms on one side to verify a ≠ 0 before calling an equation quadratic.',
          'Only valid physically positive/real roots are retained in age, speed, or time word problems.',
        ],
        examples: [
          {
            id: 'c10-m4-ex1',
            difficulty: 'Medium',
            question: 'Find the roots of √2 x² + 7x + 5√2 = 0 by factorisation.',
            steps: [
              'Product a × c = √2 × 5√2 = 10; split 7x into 5x + 2x.',
              'Factor by grouping: √2 x² + 2x + 5x + 5√2 = √2 x(x + √2) + 5(x + √2) = (√2 x + 5)(x + √2) = 0.',
              'Set each factor to zero: x = −5/√2 or x = −√2.',
            ],
            finalAnswer: 'x = −5/√2 and x = −√2.',
          },
        ],
      },
      {
        id: 'c10-mathematics-ch4-t2',
        title: '4.2 Quadratic Formula (Sridharacharya’s Formula)',
        explanation: [
          'When factorising integers proves difficult or leads to irrational surds, Sridharacharya’s Quadratic Formula directly gives the roots of ax² + bx + c = 0 whenever b² − 4ac ≥ 0:',
          'x = [−b ± √(b² − 4ac)] / (2a). Notice the ± produces two solutions (one taking +, the other taking −). Always simplify surds like √24 = 2√6 before dividing numerator and denominator.',
        ],
        keyPoints: [
          'Quadratic Formula: x = (−b ± √D) / (2a), where D = b² − 4ac.',
          'If D < 0, √D is not a real number, so stop and state "No real roots".',
        ],
        examples: [
          {
            id: 'c10-m4-ex2',
            difficulty: 'Medium',
            question: 'Solve 2x² − 7x + 3 = 0 using the Quadratic Formula.',
            steps: [
              'Identify a = 2, b = −7, c = 3.',
              'Compute D = (−7)² − 4(2)(3) = 49 − 24 = 25 (√D = 5).',
              'x = (7 ± 5) / 4 ⇒ x₁ = 12/4 = 3 and x₂ = 2/4 = 1/2.',
            ],
            finalAnswer: 'x = 3 and x = 1/2.',
          },
        ],
      },
      {
        id: 'c10-mathematics-ch4-t3',
        title: '4.3 Discriminant D & Nature of Roots',
        explanation: [
          'The expression D = b² − 4ac is called the discriminant because its sign decides the nature of the equation’s roots without solving completely:',
          'Case 1 (D > 0): Two distinct real roots exist. Case 2 (D = 0): Two equal real roots exist, each equal to −b/(2a). Case 3 (D < 0): No real roots exist. Setting D = 0 is the standard CBSE board technique for finding an unknown coefficient k when equal roots are given.',
        ],
        keyPoints: [
          'D > 0 → Two distinct real roots; D = 0 → Two equal real roots; D < 0 → No real roots.',
          'Real roots exist whenever D ≥ 0.',
        ],
        examples: [
          {
            id: 'c10-m4-ex3',
            difficulty: 'Medium',
            question: 'Find the values of k so that kx(x − 2) + 6 = 0 has two equal real roots.',
            steps: [
              'Expand to standard form: kx² − 2kx + 6 = 0 (with k ≠ 0).',
              'For equal roots, D = b² − 4ac = (−2k)² − 4(k)(6) = 4k² − 24k = 0.',
              '4k(k − 6) = 0 ⇒ k = 0 (rejected since x² vanishes) or k = 6.',
            ],
            finalAnswer: 'k = 6.',
          },
        ],
      },
    ],
    definitions: [
      { term: 'Discriminant (D)', meaning: 'The quantity b² − 4ac that determines whether ax² + bx + c = 0 has two distinct real, equal real, or no real roots.' },
      { term: 'Roots of a Quadratic', meaning: 'Values of x satisfying ax² + bx + c = 0.' },
    ],
    formulas: [
      {
        name: 'Quadratic Formula & Discriminant',
        expression: 'D = b² − 4ac   |   x = (−b ± √D) / (2a)',
        symbols: 'Real roots exist only when D ≥ 0',
      },
    ],
    commonMistakes: [
      'Accepting k = 0 in "equal roots" problems when k is the coefficient of x² (k = 0 destroys the quadratic!).',
      'Dividing only −b by 2a instead of the entire numerator (−b ± √D).',
    ],
    tables: [
      {
        title: 'Discriminant Classification Table',
        headers: ['Condition on D = b² − 4ac', 'Nature of Roots', 'Formula'],
        rows: [
          ['D > 0', 'Two distinct real roots', '(−b + √D)/2a and (−b − √D)/2a'],
          ['D = 0', 'Two equal real roots', '−b/(2a), −b/(2a)'],
          ['D < 0', 'No real roots', 'None in real numbers'],
        ],
      },
    ],
    summary:
      'Every quadratic equation ax² + bx + c = 0 is analysed through D = b² − 4ac. Factorisation solves clean rational cases quickly, while Sridharacharya’s quadratic formula resolves every case with D ≥ 0.',
    quickRevision: [
      'Equal roots condition: b² − 4ac = 0 (and verify a ≠ 0!).',
      'Always reject negative time, speed, or side-length roots in word problems.',
    ],
    practiceQuestions: [
      {
        id: 'c10-m4-pq1',
        question: 'Find the nature of roots of 3x² − 4√3 x + 4 = 0.',
        answer: 'Two equal real roots (x = 2/√3, 2/√3)',
        explanation: 'D = (−4√3)² − 4(3)(4) = 48 − 48 = 0, giving two equal real roots −b/(2a) = 2/√3.',
      },
    ],
  },

  'c10-mathematics-ch8': {
    id: 'c10-mathematics-ch8',
    classNum: 10,
    subjectId: 'mathematics',
    bookTitle: 'Mathematics — Textbook for Class X (NCERT Rationalised)',
    chapterNumber: 8,
    title: 'Introduction to Trigonometry',
    edition: 'NCERT Rationalised Edition',
    sourceUrl: 'https://ncert.nic.in/textbook.php?jemh1=0-14',
    verificationDate: '2026-11-21',
    status: 'Fully reviewed',
    overview:
      'Defines the six trigonometric ratios in right-angled triangles, constructs the exact trigonometric table for 0°, 30°, 45°, 60°, and 90°, and proves and applies the three fundamental Pythagorean identities.',
    learningObjectives: [
      'Evaluate sin, cos, tan, cosec, sec, and cot cleanly using opposite, adjacent, and hypotenuse sides.',
      'Recall exact values at 0°, 30°, 45°, 60°, and 90° without a calculator.',
      'Prove algebraic trigonometric identities using sin²θ + cos²θ = 1, 1 + tan²θ = sec²θ, and 1 + cot²θ = cosec²θ.',
    ],
    topicChecklist: [
      '8.1 Six Trigonometric Ratios & Reciprocal Links',
      '8.2 Trigonometric Ratios of Standard Angles (0°–90°)',
      '8.3 Three Fundamental Pythagorean Identities',
    ],
    topics: [
      {
        id: 'c10-mathematics-ch8-t1',
        title: '8.1 Six Trigonometric Ratios & Reciprocal Links',
        explanation: [
          'In a right triangle ABC right-angled at B, for acute angle A: the side facing angle A is Opposite (Perpendicular P), the side touching A (other than the 90°-facing Hypotenuse H) is Adjacent (Base B). Note that switching focus to acute angle C swaps Opposite and Adjacent!',
          'The three primary ratios are sin A = P/H, cos A = B/H, and tan A = P/B = sin A / cos A. Their exact reciprocals are cosec A = H/P = 1/sin A, sec A = H/B = 1/cos A, and cot A = B/P = cos A / sin A.',
        ],
        keyPoints: [
          'SOH-CAH-TOA: sin = Opp/Hyp, cos = Adj/Hyp, tan = Opp/Adj.',
          'Always compute the third triangle side via Pythagoras H² = P² + B² when given one ratio.',
        ],
        examples: [
          {
            id: 'c10-m8-ex1',
            difficulty: 'Easy',
            question: 'Given tan A = 4/3, find sin A and cos A for acute angle A.',
            steps: [
              'Let Opposite P = 4k and Adjacent B = 3k.',
              'By Pythagoras Theorem, Hypotenuse H = √((4k)² + (3k)²) = √(25k²) = 5k.',
              'sin A = P/H = 4/5; cos A = B/H = 3/5.',
            ],
            finalAnswer: 'sin A = 4/5, cos A = 3/5.',
          },
        ],
      },
      {
        id: 'c10-mathematics-ch8-t2',
        title: '8.2 Trigonometric Ratios of Standard Angles (0°–90°)',
        explanation: [
          'Exact geometric ratios for 30°, 45°, and 60° come from an isosceles right triangle (1–1–√2 for 45°) and half an equilateral triangle (1–√3–2 for 30° and 60°). Memorizing √0/2, √1/2, √2/2, √3/2, √4/2 gives sin θ for 0°, 30°, 45°, 60°, and 90° instantly.',
          'Reversing that sequence gives cos θ (since cos θ increases backward: 1, √3/2, 1/√2, 1/2, 0). Dividing sin θ / cos θ yields tan θ (0, 1/√3, 1, √3, undefined at 90°).',
        ],
        keyPoints: [
          'As θ goes from 0° to 90°, sin θ increases (0 → 1) while cos θ decreases (1 → 0).',
          'Only at θ = 45° does sin θ = cos θ = 1/√2.',
        ],
        examples: [
          {
            id: 'c10-m8-ex2',
            difficulty: 'Easy',
            question: 'Evaluate: 2 tan²45° + cos²30° − sin²60°.',
            steps: [
              'Substitute standard values: tan 45° = 1, cos 30° = √3/2, sin 60° = √3/2.',
              '2(1)² + (√3/2)² − (√3/2)² = 2 + 3/4 − 3/4 = 2.',
            ],
            finalAnswer: '2.',
          },
        ],
      },
      {
        id: 'c10-mathematics-ch8-t3',
        title: '8.3 Three Fundamental Pythagorean Identities',
        explanation: [
          'Dividing P² + B² = H² by H², B², and P² yields the three universal identities valid across acute angles:',
          '(1) sin²θ + cos²θ = 1;  (2) 1 + tan²θ = sec²θ (so sec²θ − tan²θ = 1);  (3) 1 + cot²θ = cosec²θ (so cosec²θ − cot²θ = 1). Rewriting LHS ratios purely into sin θ and cos θ or using difference of squares (sec θ − tan θ)(sec θ + tan θ) = 1 cracks almost every board identity proof.',
        ],
        keyPoints: [
          'Convert tan, cot, sec, cosec to sin & cos when stuck on LHS = RHS proofs.',
          'sec θ + tan θ and sec θ − tan θ are exact reciprocals.',
        ],
        examples: [
          {
            id: 'c10-m8-ex3',
            difficulty: 'Medium',
            question: 'Evaluate 9 sec²A − 9 tan²A.',
            steps: [
              'Factor out 9: 9(sec²A − tan²A).',
              'Since 1 + tan²A = sec²A ⇒ sec²A − tan²A = 1, the product equals 9 × 1 = 9.',
            ],
            finalAnswer: '9.',
          },
        ],
      },
    ],
    definitions: [
      { term: 'Trigonometric Identity', meaning: 'An equation relating trigonometric ratios of an angle that holds true for every permissible value of that angle.' },
      { term: 'Hypotenuse', meaning: 'The longest side of a right triangle, located directly opposite the 90° angle.' },
    ],
    formulas: [
      {
        name: 'Three Pythagorean Identities',
        expression: 'sin²θ + cos²θ = 1  |  1 + tan²θ = sec²θ  |  1 + cot²θ = cosec²θ',
        symbols: 'Also tan θ = sin θ / cos θ and cot θ = cos θ / sin θ',
      },
    ],
    commonMistakes: [
      'Forgetting that sin(A + B) ≠ sin A + sin B.',
      'Not flipping Opposite and Adjacent sides when switching from angle A to angle C in the same right triangle.',
    ],
    tables: [
      {
        title: 'Standard Angle Exact Values (0° to 90°)',
        headers: ['Ratio', '0°', '30°', '45°', '60°', '90°'],
        rows: [
          ['sin θ', '0', '1/2', '1/√2', '√3/2', '1'],
          ['cos θ', '1', '√3/2', '1/√2', '1/2', '0'],
          ['tan θ', '0', '1/√3', '1', '√3', 'Not defined'],
        ],
      },
    ],
    summary:
      'Trigonometry links triangle side ratios cleanly to angles. Knowing exact standard angles (0°–90°), reciprocal relations, and the three Pythagorean identities equips students for both geometry and higher calculus.',
    quickRevision: [
      'sin θ grows 0 → 1; cos θ drops 1 → 0 across 0°–90°.',
      'sin²θ + cos²θ = 1; sec²θ − tan²θ = 1; cosec²θ − cot²θ = 1.',
    ],
    practiceQuestions: [
      {
        id: 'c10-m8-pq1',
        question: 'If sin(A − B) = 1/2 and cos(A + B) = 1/2 for acute A > B, find A and B.',
        answer: 'A = 45°, B = 15°',
        explanation: 'A − B = 30° and A + B = 60°; adding gives 2A = 90° ⇒ A = 45°, B = 15°.',
      },
    ],
  },

  'c10-science-ch2': {
    id: 'c10-science-ch2',
    classNum: 10,
    subjectId: 'science',
    bookTitle: 'Science — Textbook for Class X (NCERT Rationalised)',
    chapterNumber: 2,
    title: 'Acids, Bases and Salts',
    edition: 'NCERT Rationalised Edition',
    sourceUrl: 'https://ncert.nic.in/textbook.php?jesc1=0-13',
    verificationDate: '2026-11-21',
    status: 'Fully reviewed',
    overview:
      'Explains ionisation of acids (H⁺/H₃O⁺) and bases (OH⁻), chemical reactions with metals, carbonates, and oxides, the logarithmic pH scale (0–14) in biology, and industrial manufacture of NaOH, bleaching powder, baking soda, washing soda, and Plaster of Paris.',
    learningObjectives: [
      'Write balanced equations for reactions of acids/bases with metals, metal carbonates, and oxides.',
      'Interpret pH values (0–14) for digestive acid, tooth decay, soil health, and stings.',
      'Write formulas, preparation equations, and uses of five major industrial salts.',
    ],
    topicChecklist: [
      '2.1 Reactions of Acids and Bases & Water Ionisation',
      '2.2 pH Scale (0–14) & Biology of pH',
      '2.3 Five Major Industrial Salts & Water of Crystallisation',
    ],
    topics: [
      {
        id: 'c10-science-ch2-t1',
        title: '2.1 Reactions of Acids and Bases & Water Ionisation',
        explanation: [
          'Acids release H⁺(aq) [or hydronium H₃O⁺] ions ONLY in aqueous solution, whereas dry HCl gas fails to change dry blue litmus. Bases soluble in water are alkalis that release OH⁻(aq) ions.',
          'Dilute acids react with active metals (Zn, Fe) liberating hydrogen gas that burns with a pop sound: Zn + H₂SO₄ → ZnSO₄ + H₂↑. With metal carbonates or hydrogencarbonates, acids liberate brisk CO₂ gas (which turns lime water milky via CaCO₃ precipitate): Na₂CO₃ + 2HCl → 2NaCl + H₂O + CO₂↑.',
          'Metallic oxides are generally basic (reacting with acids to yield salt + water), while non-metallic oxides like CO₂ and SO₂ are acidic (reacting with bases to yield salt + water). Note: Always add acid slowly to water with constant stirring—never water to concentrated acid—because dilution is strongly exothermic.',
        ],
        keyPoints: [
          'Metal + Acid → Salt + H₂ (burns with pop sound); Carbonate + Acid → Salt + H₂O + CO₂.',
          'Dry acid gas shows no acidic litmus change without water for H⁺ ionisation.',
        ],
        examples: [
          {
            id: 'c10-s2-ex1',
            difficulty: 'Medium',
            question: 'Why does passing excess CO₂ gas into milky lime water make the solution clear and colourless again?',
            steps: [
              'Initial CO₂ reacts with Ca(OH)₂ to form white insoluble CaCO₃ precipitate (milky appearance).',
              'Passing excess CO₂ converts CaCO₃ + H₂O + CO₂ into soluble calcium hydrogencarbonate Ca(HCO₃)₂.',
            ],
            finalAnswer: 'Insoluble CaCO₃ turns into water-soluble Ca(HCO₃)₂ when excess CO₂ is bubbled.',
          },
        ],
      },
      {
        id: 'c10-science-ch2-t2',
        title: '2.2 pH Scale (0–14) & Biology of pH',
        explanation: [
          'The pH scale measures H⁺(aq) ion concentration from 0 (strongly acidic) through 7 (pure neutral) to 14 (strongly alkaline). Lower pH means higher [H⁺]; higher pH means higher [OH⁻]. Strong acids (HCl, H₂SO₄) ionise almost completely; weak acids (CH₃COOH) ionise only partly.',
          'Everyday biological systems demand tight pH ranges: human blood/tissues stay near pH 7.0–7.8; rain below pH 5.6 is acid rain; gastric HCl helps pepsin digest proteins; tooth enamel (calcium hydroxyapatite) begins corroding whenever mouth bacteria drop pH below 5.5 (prevented by basic toothpaste); and bee/nettle stings inject methanoic acid, neutralized by mild baking soda.',
        ],
        keyPoints: [
          'pH < 7 acidic (lower pH = stronger acid); pH = 7 neutral; pH > 7 basic.',
          'Tooth decay starts below mouth pH 5.5; acid rain means rainwater pH < 5.6.',
        ],
        examples: [
          {
            id: 'c10-s2-ex2',
            difficulty: 'Easy',
            question: 'Four solutions A, B, C, and D have pH values 4, 1, 11, and 7. Arrange them in increasing order of H⁺ ion concentration.',
            steps: [
              'Lower pH strictly corresponds to higher [H⁺] concentration.',
              'Increasing order of [H⁺] runs from highest pH (11) down to lowest pH (1).',
            ],
            finalAnswer: 'C (pH 11) < D (pH 7) < A (pH 4) < B (pH 1).',
          },
        ],
      },
      {
        id: 'c10-science-ch2-t3',
        title: '2.3 Five Major Industrial Salts & Water of Crystallisation',
        explanation: [
          'Electrolysing aqueous NaCl (brine) — the Chlor-Alkali process — produces NaOH (at cathode region), Cl₂ gas (at anode), and H₂ gas (at cathode): 2NaCl + 2H₂O → 2NaOH + Cl₂ + H₂.',
          'Chlorine reacts with dry slaked lime to yield Bleaching Powder (Ca(OH)₂ + Cl₂ → CaOCl₂ + H₂O). Solvay reaction yields Baking Soda (NaHCO₃), which decomposes on gentle heating into Na₂CO₃ + H₂O + CO₂ (lifting cakes!). Recrystallising Na₂CO₃ yields Washing Soda (Na₂CO₃·10H₂O), used to remove permanent water hardness.',
          'Heating Gypsum (CaSO₄·2H₂O) carefully at 373 K yields Plaster of Paris (CaSO₄·½H₂O)—only half a water molecule is shared per formula unit (two CaSO₄ units share one H₂O). Mixing PoP with water quickly hardens back into rigid gypsum.',
        ],
        keyPoints: [
          'Chlor-Alkali products: NaOH + Cl₂ (anode) + H₂ (cathode).',
          'Washing Soda = Na₂CO₃·10H₂O; Gypsum = CaSO₄·2H₂O; Plaster of Paris = CaSO₄·½H₂O.',
        ],
        examples: [
          {
            id: 'c10-s2-ex3',
            difficulty: 'Medium',
            question: 'Why must Plaster of Paris always be stored in moisture-proof sealed containers?',
            steps: [
              'Plaster of Paris is CaSO₄·½H₂O.',
              'If exposed to atmospheric humidity, it slowly absorbs water and sets into a hard solid mass of gypsum (CaSO₄·2H₂O), making it useless.',
            ],
            finalAnswer: 'Absorbing moisture converts PoP prematurely into hard solid gypsum.',
          },
        ],
      },
    ],
    definitions: [
      { term: 'pH Scale', meaning: 'A scale from 0 to 14 measuring hydrogen ion [H⁺] concentration in aqueous solutions (pH 7 = neutral).' },
      { term: 'Chlor-Alkali Process', meaning: 'Electrolysis of aqueous NaCl brine yielding chlorine gas, hydrogen gas, and sodium hydroxide alkali.' },
      { term: 'Water of Crystallisation', meaning: 'The fixed number of water molecules chemically bound per formula unit of a crystalline salt (e.g., 5 H₂O in CuSO₄·5H₂O).' },
    ],
    formulas: [
      {
        name: 'Chlor-Alkali & Plaster of Paris',
        expression: '2NaCl + 2H₂O → 2NaOH + Cl₂ + H₂   |   CaSO₄·½H₂O + 1½H₂O → CaSO₄·2H₂O',
        symbols: 'Cl₂ forms at anode; H₂ & NaOH at cathode; heating gypsum at 373 K gives PoP',
      },
    ],
    commonMistakes: [
      'Overheating gypsum above 373 K during PoP manufacture—too much heat produces anhydrous dead-burnt plaster.',
      'Swapping anode/cathode gases in chlor-alkali: negatively charged Cl⁻ migrates to Anode (Cl₂), positively charged H⁺ to Cathode (H₂).',
    ],
    tables: [
      {
        title: 'Five Core Industrial Compounds from Common Salt',
        headers: ['Common Name', 'Formula', 'Key Use'],
        rows: [
          ['Caustic Soda', 'NaOH', 'Soaps, paper, degreasing metals'],
          ['Bleaching Powder', 'CaOCl₂', 'Disinfecting drinking water, textile bleaching'],
          ['Baking Soda', 'NaHCO₃', 'Antacids, soda-acid fire extinguishers, baking'],
          ['Washing Soda', 'Na₂CO₃·10H₂O', 'Removing permanent hardness of water, glass/soap'],
          ['Plaster of Paris', 'CaSO₄·½H₂O', 'Setting fractured bones, smooth walls, casts'],
        ],
      },
    ],
    summary:
      'Water unlocks H⁺ and OH⁻ ions inside acids and alkalis. The pH scale governs digestion, dental health, and ecology, while common salt (NaCl) serves as the chemical feedstock for NaOH, bleaching powder, baking soda, washing soda, and Plaster of Paris.',
    quickRevision: [
      'Never add water directly into concentrated acid—always pour acid slowly into water.',
      'Tooth decay begins at mouth pH < 5.5; nettle/bee stings inject methanoic acid.',
    ],
    practiceQuestions: [
      {
        id: 'c10-s2-pq1',
        question: 'What is baking powder, and why does it work better in cakes than plain baking soda?',
        answer: 'Baking powder is baking soda (NaHCO₃) mixed with a mild edible acid like tartaric acid; the acid neutralises bitter Na₂CO₃ formed during heating.',
        explanation: 'Without tartaric acid, leftover sodium carbonate gives cakes a soapy bitter taste.',
      },
    ],
  },

  'c10-science-ch5': {
    id: 'c10-science-ch5',
    classNum: 10,
    subjectId: 'science',
    bookTitle: 'Science — Textbook for Class X (NCERT Rationalised)',
    chapterNumber: 5,
    title: 'Life Processes',
    edition: 'NCERT Rationalised Edition',
    sourceUrl: 'https://ncert.nic.in/textbook.php?jesc1=0-13',
    verificationDate: '2026-11-21',
    status: 'Fully reviewed',
    overview:
      'Covers the four essential maintenance processes in living organisms: autotrophic/human nutrition, aerobic and anaerobic cellular respiration pathways, double circulation & plant xylem/phloem transport, and nephron filtration in human kidneys.',
    learningObjectives: [
      'Compare photosynthesis events and explain every enzyme in the human digestive tract.',
      'Trace the three glucose/pyruvate respiration pathways (yeast, muscle fatigue, mitochondria).',
      'Explain double circulation in the four-chambered heart, xylem transpiration pull, phloem translocation, and nephron urine formation.',
    ],
    topicChecklist: [
      '5.1 Autotrophic Photosynthesis & Human Nutrition',
      '5.2 Cellular Respiration Pathways (Pyruvate Breakdown)',
      '5.3 Heart Double Circulation, Plant Transport & Nephron Excretion',
    ],
    topics: [
      {
        id: 'c10-science-ch5-t1',
        title: '5.1 Autotrophic Photosynthesis & Human Nutrition',
        explanation: [
          'Autotrophs manufacture carbohydrates via photosynthesis: 6CO₂ + 12H₂O —(chlorophyll, sunlight)→ C₆H₁₂O₆ + 6O₂ + 6H₂O. Three steps occur: (1) Light absorption by chlorophyll; (2) Splitting water into H₂ and O₂ while converting light into chemical energy; (3) Reduction of CO₂ into glucose (desert plants absorb CO₂ at night when stomata open to conserve water).',
          'In humans, salivary amylase breaks starch to maltose; stomach gastric juice supplies HCl (kills microbes, activates pepsin) and mucus; bile salts from the liver emulsify fat globules and alkalise food for pancreatic trypsin (proteins) and lipase (fats); small intestinal villi absorb nutrients.',
        ],
        keyPoints: [
          'Stomatal pore opening is regulated by water swelling or shrinking inside guard cells.',
          'Bile contains zero enzymes—its bile salts mechanically emulsify large fat drops.',
        ],
        examples: [
          {
            id: 'c10-s5-ex1',
            difficulty: 'Medium',
            question: 'State the exact function of hydrochloric acid and mucus inside the human stomach.',
            steps: [
              'HCl creates an acidic medium (pH ~1.5–2) needed to activate pepsin for protein digestion and kills ingested bacteria.',
              'Mucus coats the stomach inner lining to shield it from corrosion by HCl and pepsin.',
            ],
            finalAnswer: 'HCl creates acidic pH for pepsin and kills germs; mucus protects the stomach wall.',
          },
        ],
      },
      {
        id: 'c10-science-ch5-t2',
        title: '5.2 Cellular Respiration Pathways (Pyruvate Breakdown)',
        explanation: [
          'In the cell cytoplasm, 6-carbon glucose splits universally into 3-carbon pyruvate. Its fate then diverges along three routes:',
          '(1) Absence of oxygen (Yeast fermentation): converts pyruvate → ethanol + CO₂ + ~2 ATP. (2) Lack of oxygen (human skeletal muscles during sprinting): converts pyruvate → lactic acid + ~2 ATP (causing muscle cramps). (3) Presence of oxygen (Mitochondria): breaks pyruvate completely → CO₂ + H₂O + ~38 ATP energy.',
          'Human lungs pack millions of balloon-like alveoli richly wrapped in blood capillaries, maximizing surface area for rapid O₂–CO₂ gas exchange driven by diaphragm movement.',
        ],
        keyPoints: [
          'Glucose (6C) → Pyruvate (3C) occurs in cytoplasm for ALL organisms.',
          'Aerobic respiration in mitochondria yields far more ATP than anaerobic pathways.',
        ],
        examples: [
          {
            id: 'c10-s5-ex2',
            difficulty: 'Easy',
            question: 'Why does an athlete develop leg muscle cramps after a sudden 400-metre sprint?',
            steps: [
              'During intense exercise, oxygen supply to muscle cells falls short of demand.',
              'Muscles switch briefly to anaerobic breakdown of pyruvate, accumulating lactic acid which triggers cramps.',
            ],
            finalAnswer: 'Lack of sufficient oxygen converts pyruvate into lactic acid in muscle cells.',
          },
        ],
      },
      {
        id: 'c10-science-ch5-t3',
        title: '5.3 Heart Double Circulation, Plant Transport & Nephron Excretion',
        explanation: [
          'The human heart separates oxygenated blood (left side) and deoxygenated blood (right side) completely across four chambers so warm-blooded mammals maintain high energy output. Blood passes through the heart TWICE per body cycle (pulmonary circuit to lungs + systemic circuit to body = double circulation).',
          'In plants, dead xylem vessels lift water and minerals upward passively via root pressure and day-time transpiration pull, whereas living phloem sieve tubes actively transport sucrose and amino acids both upward and downward (translocation) using ATP energy.',
          'Each kidney contains ~1 million filtering nephrons: Bowman’s capsule and glomerulus filter blood plasma; tubular reabsorption reclaims 100% glucose, amino acids, salts, and needed water; remaining urea exits as urine.',
        ],
        keyPoints: [
          'Xylem = passive unidirectional water transport; Phloem = active ATP-driven bidirectional food translocation.',
          'Nephron filtration + selective reabsorption leaves urea in urine while saving glucose and water.',
        ],
        examples: [
          {
            id: 'c10-s5-ex3',
            difficulty: 'Medium',
            question: 'Why do ventricles have thicker muscular walls than atria?',
            steps: [
              'Atria only pump blood short distances into the ventricles directly below them.',
              'Ventricles must pump blood under high pressure all the way to the lungs (right ventricle) and the entire body (left ventricle).',
            ],
            finalAnswer: 'Ventricles pump blood to distant organs under higher pressure, requiring thicker walls.',
          },
        ],
      },
    ],
    definitions: [
      { term: 'Double Circulation', meaning: 'Circulatory pathway in birds and mammals where blood passes twice through a four-chambered heart during one complete body cycle.' },
      { term: 'Translocation', meaning: 'Active, ATP-dependent transport of soluble photosynthetic food through phloem to growing and storage tissues.' },
      { term: 'Nephron', meaning: 'Microscopic structural and functional filtration unit inside kidneys consisting of glomerulus, Bowman’s capsule, and coiled tubules.' },
    ],
    formulas: [
      {
        name: 'Photosynthesis Equation',
        expression: '6CO₂ + 12H₂O —(Chlorophyll, Sunlight)→ C₆H₁₂O₆ + 6O₂ + 6H₂O',
        symbols: 'Autotrophic conversion of solar energy to chemical carbohydrate energy',
      },
    ],
    commonMistakes: [
      'Writing that arteries always carry oxygenated blood—pulmonary artery carries deoxygenated blood to the lungs!',
      'Claiming urine contains glucose in healthy people—glucose is completely selectively reabsorbed inside nephron tubules.',
    ],
    tables: [
      {
        title: 'Xylem vs Phloem Transport Comparison',
        headers: ['Feature', 'Xylem', 'Phloem'],
        rows: [
          ['Substance Moved', 'Water and mineral ions', 'Sucrose food and amino acids'],
          ['Direction', 'Strictly upward (roots → leaves)', 'Bidirectional (upward and downward)'],
          ['Energy Required', 'Passive (transpiration pull + root pressure)', 'Active (requires ATP energy)'],
        ],
      },
    ],
    summary:
      'Nutrition, respiration, circulation, and excretion operate as integrated survival systems across plants and animals. Enzymatic digestion supplies monomers, mitochondrial respiration harvests ATP, double circulation and vascular bundles move cargo cleanly, and nephrons purge nitrogenous urea.',
    quickRevision: [
      'Aerobic pathway in mitochondria releases carbon dioxide, water, and maximum ATP.',
      'Left side of heart holds oxygenated blood; right side holds deoxygenated blood.',
      'Nephron reabsorbs glucose, amino acids, and water back into blood.',
    ],
    practiceQuestions: [
      {
        id: 'c10-s5-pq1',
        question: 'Why is it necessary for birds and mammals to keep oxygenated and deoxygenated blood completely separated?',
        answer: 'To ensure maximally efficient oxygen delivery for generating the high energy needed to maintain constant body temperature.',
        explanation: 'Warm-blooded animals need continuous high aerobic ATP output.',
      },
    ],
  },

  'c10-science-ch9': {
    id: 'c10-science-ch9',
    classNum: 10,
    subjectId: 'science',
    bookTitle: 'Science — Textbook for Class X (NCERT Rationalised)',
    chapterNumber: 9,
    title: 'Light — Reflection and Refraction',
    edition: 'NCERT Rationalised Edition',
    sourceUrl: 'https://ncert.nic.in/textbook.php?jesc1=0-13',
    verificationDate: '2026-11-21',
    status: 'Fully reviewed',
    overview:
      'Develops Cartesian sign conventions, spherical mirror ray diagrams and Mirror Formula (1/v + 1/u = 1/f), Snell’s Law of Refraction and refractive index (n = c/v), and thin-lens optics with optical power in Dioptres.',
    learningObjectives: [
      'Apply New Cartesian Sign Conventions accurately to mirrors and thin lenses.',
      'Solve numerical problems using Mirror Formula, Lens Formula, and Magnification.',
      'Calculate refractive index and combined lens power P = 1/f(m) in Dioptres.',
    ],
    topicChecklist: [
      '9.1 Spherical Mirrors, Ray Diagrams & Mirror Formula',
      '9.2 Laws of Refraction & Refractive Index (n = c/v)',
      '9.3 Thin Lenses, Lens Formula & Power (Dioptres)',
    ],
    topics: [
      {
        id: 'c10-science-ch9-t1',
        title: '9.1 Spherical Mirrors, Ray Diagrams & Mirror Formula',
        explanation: [
          'For spherical mirrors with small apertures, focal length equals half the radius of curvature: f = R/2. Under the New Cartesian Sign Convention, object distance u is ALWAYS negative (object sits to the left of Pole P), concave mirror focal length f is negative, and convex mirror f is positive.',
          'Mirror Formula: 1/v + 1/u = 1/f. Lateral magnification m = h′/h = −v/u. Negative m marks a real, inverted image; positive m marks a virtual, erect image. Convex mirrors always produce virtual, erect, diminished images over a wide field of view (ideal for vehicle rear-view mirrors), whereas concave mirrors focus sunlight, form magnified shaving/dentist views, and project real inverted images.',
        ],
        keyPoints: [
          'Mirror Formula: 1/v + 1/u = 1/f; Magnification m = −v/u.',
          'Concave f < 0; Convex f > 0; object distance u is always negative.',
        ],
        examples: [
          {
            id: 'c10-s9-ex1',
            difficulty: 'Medium',
            question: 'A convex rear-view mirror has a radius of curvature of 3.0 m. A bus sits 5.0 m behind it. Find the image position and magnification.',
            steps: [
              'Given R = +3.0 m ⇒ f = +1.5 m; u = −5.0 m.',
              '1/v = 1/f − 1/u = 1/1.5 − 1/(−5.0) = 2/3 + 1/5 = 13/15 ⇒ v = +15/13 ≈ +1.15 m behind mirror.',
              'm = −v/u = −(1.15)/(−5.0) = +0.23 (virtual, erect, diminished).',
            ],
            finalAnswer: 'v = +1.15 m behind the mirror; virtual and erect with m = +0.23.',
          },
        ],
      },
      {
        id: 'c10-science-ch9-t2',
        title: '9.2 Laws of Refraction & Refractive Index (n = c/v)',
        explanation: [
          'Refraction occurs because light changes speed when crossing obliquely between transparent media. Travelling from optically rarer to denser medium bends light TOWARD the normal; denser to rarer bends light AWAY from the normal.',
          'Snell’s Law states sin i / sin r = constant = n₂₁ = v₁ / v₂. Absolute refractive index compares vacuum speed c = 3 × 10⁸ m/s with medium speed v: n = c / v. Diamond has the highest common refractive index (n = 2.42), slowing light to ~41% of its vacuum speed.',
        ],
        keyPoints: [
          'n = c / v (always ≥ 1 for matter media; dimensionless ratio).',
          'Snell’s Law: n₁ sin i = n₂ sin r.',
        ],
        examples: [
          {
            id: 'c10-s9-ex2',
            difficulty: 'Easy',
            question: 'Light enters glass of refractive index 1.50 from vacuum (c = 3 × 10⁸ m/s). Find the speed of light inside glass.',
            steps: [
              'Use n = c / v ⇒ v = c / n.',
              'v = (3 × 10⁸) / 1.50 = 2.0 × 10⁸ m/s.',
            ],
            finalAnswer: '2.0 × 10⁸ m/s.',
          },
        ],
      },
      {
        id: 'c10-science-ch9-t3',
        title: '9.3 Thin Lenses, Lens Formula & Power (Dioptres)',
        explanation: [
          'A converging convex lens has positive focal length (f > 0); a diverging concave lens has negative focal length (f < 0). Notice the sign change between mirror and lens equations: Lens Formula is 1/v − 1/u = 1/f, and magnification is m = +v/u.',
          'The optical power P of a lens measures how strongly it converges or diverges light: P = 1 / f(in metres), with SI unit Dioptre (D). Convex lenses have positive power (+D); concave lenses have negative power (−D). Placing thin lenses in contact simply adds their powers: P_net = P₁ + P₂.',
        ],
        keyPoints: [
          'Lens Formula: 1/v − 1/u = 1/f; Magnification m = +v/u.',
          'Power P = 1/f(m) = 100/f(cm) in Dioptres (D).',
        ],
        examples: [
          {
            id: 'c10-s9-ex3',
            difficulty: 'Easy',
            question: 'An optician prescribes a corrective lens of power −2.5 D. Find its focal length and state whether it is converging or diverging.',
            steps: [
              'Negative power indicates a diverging (concave) lens.',
              'f = 1 / P = 1 / (−2.5) = −0.4 m = −40 cm.',
            ],
            finalAnswer: 'f = −0.4 m (−40 cm); diverging (concave) lens.',
          },
        ],
      },
    ],
    definitions: [
      { term: 'Refractive Index (n)', meaning: 'Dimensionless ratio of speed of light in vacuum (c) to speed of light in the given medium (v).' },
      { term: '1 Dioptre (D)', meaning: 'Power of a lens whose focal length equals exactly 1 metre.' },
    ],
    formulas: [
      {
        name: 'Mirror, Lens & Power Equations',
        expression: 'Mirror: 1/v + 1/u = 1/f (m = −v/u)   |   Lens: 1/v − 1/u = 1/f (m = v/u)   |   P = 1/f(m)',
        symbols: 'u always < 0; Concave mirror / lens f < 0; Convex mirror / lens f > 0',
      },
    ],
    commonMistakes: [
      'Mixing up the + sign in Mirror Formula (1/v + 1/u) with the − sign in Lens Formula (1/v − 1/u).',
      'Calculating Dioptre power P = 1/f using focal length in centimetres without converting to metres.',
    ],
    tables: [
      {
        title: 'Sign Convention Quick Reference',
        headers: ['Optical Element', 'f sign', 'u sign', 'Real Image m sign'],
        rows: [
          ['Concave Mirror', 'Negative (−)', 'Negative (−)', 'Negative (−)'],
          ['Convex Mirror', 'Positive (+)', 'Negative (−)', 'Always virtual (+ m)'],
          ['Convex Lens', 'Positive (+)', 'Negative (−)', 'Negative (−)'],
          ['Concave Lens', 'Negative (−)', 'Negative (−)', 'Always virtual (+ m)'],
        ],
      },
    ],
    summary:
      'Consistent sign conventions unite spherical mirror reflection and thin-lens refraction. Mirrors satisfy 1/v + 1/u = 1/f, Snell’s Law governs bending across media via n = c/v, and lenses obey 1/v − 1/u = 1/f with power P = 1/f(m) in Dioptres.',
    quickRevision: [
      'Mirror: 1/v + 1/u = 1/f, m = −v/u.',
      'Lens: 1/v − 1/u = 1/f, m = +v/u; P = 100 / f(cm).',
    ],
    practiceQuestions: [
      {
        id: 'c10-s9-pq1',
        question: 'Where should an object be placed before a convex lens of focal length 15 cm to get a real image of the exact same size?',
        answer: '30 cm in front of the lens (at 2F₁).',
        explanation: 'At u = −2f = −30 cm, image forms at v = +2f = +30 cm with m = −1.',
      },
    ],
  },

  'c10-science-ch11': {
    id: 'c10-science-ch11',
    classNum: 10,
    subjectId: 'science',
    bookTitle: 'Science — Textbook for Class X (NCERT Rationalised)',
    chapterNumber: 11,
    title: 'Electricity',
    edition: 'NCERT Rationalised Edition',
    sourceUrl: 'https://ncert.nic.in/textbook.php?jesc1=0-13',
    verificationDate: '2026-11-21',
    status: 'Fully reviewed',
    overview:
      'Derives electric current (I = Q/t), potential difference (V = W/Q), Ohm’s Law (V = IR), electrical resistivity (R = ρl/A), series and parallel resistor networks, Joule’s heating law (H = I²Rt), and commercial energy in kWh.',
    learningObjectives: [
      'Calculate charge, current, potential difference, resistance, and resistivity cleanly with SI units.',
      'Solve equivalent resistance, current, and voltage across series and parallel circuits.',
      'Compute heating effect H = I²Rt, electric power P = VI, and household electricity bills in kWh.',
    ],
    topicChecklist: [
      '11.1 Current, Potential Difference, Ohm’s Law & Resistivity',
      '11.2 Series vs Parallel Combinations of Resistors',
      '11.3 Joule’s Heating Effect, Electric Power & kWh',
    ],
    topics: [
      {
        id: 'c10-science-ch11-t1',
        title: '11.1 Current, Potential Difference, Ohm’s Law & Resistivity',
        explanation: [
          'Electric charge Q is measured in Coulombs (1 C ≈ 6.25 × 10¹⁸ electrons, since e = 1.6 × 10⁻¹⁹ C). Electric current I = Q / t (SI unit: Ampere = C/s), measured by a low-resistance ammeter connected in SERIES. Potential difference V = W / Q (SI unit: Volt = J/C), measured by a high-resistance voltmeter connected in PARALLEL.',
          'Ohm’s Law: At constant temperature, potential difference across a metallic conductor is proportional to current (V = I × R, where R is resistance in Ohms Ω). Resistance scales directly with length l and inversely with cross-sectional area A: R = ρ (l / A). Unlike R, resistivity ρ (Ω·m) depends ONLY on material and temperature—never on wire length or thickness.',
        ],
        keyPoints: [
          'Ammeter is always wired in series; Voltmeter is always wired in parallel.',
          'Stretching a wire to double its length halves its area → resistance becomes 4×.',
          'Resistivity ρ is an intrinsic material constant unaffected by cutting or stretching.',
        ],
        examples: [
          {
            id: 'c10-s11-ex1',
            difficulty: 'Medium',
            question: 'A 6 Ω uniform wire is doubled over on itself so its length halves and cross-sectional area doubles. Find the new resistance.',
            steps: [
              'Initial resistance R = ρ l / A = 6 Ω.',
              'New length l′ = l / 2 and new area A′ = 2A.',
              'R′ = ρ (l/2) / (2A) = (1/4)(ρ l / A) = 6 / 4 = 1.5 Ω.',
            ],
            finalAnswer: '1.5 Ω.',
          },
        ],
      },
      {
        id: 'c10-science-ch11-t2',
        title: '11.2 Series vs Parallel Combinations of Resistors',
        explanation: [
          'In a series circuit, identical current I flows through every resistor while voltage splits across them: R_s = R₁ + R₂ + R₃ (equivalent resistance exceeds the largest resistor). If one bulb fails in series, the whole chain goes dark.',
          'In a parallel circuit, identical voltage V applies across every branch while total current splits (I = I₁ + I₂ + I₃): 1/R_p = 1/R₁ + 1/R₂ + 1/R₃ (equivalent resistance is smaller than the smallest resistor!). Household wiring uses parallel connections so every appliance receives full 220 V independently.',
        ],
        keyPoints: [
          'Series: I is same everywhere; R_s = R₁ + R₂ + ...',
          'Parallel: V is same across every branch; 1/R_p = 1/R₁ + 1/R₂ + ...',
        ],
        examples: [
          {
            id: 'c10-s11-ex2',
            difficulty: 'Medium',
            question: 'Two resistors of 12 Ω and 24 Ω are connected in parallel across a 12 V battery. Find total resistance and total circuit current.',
            steps: [
              '1/R_p = 1/12 + 1/24 = 3/24 = 1/8 ⇒ R_p = 8 Ω.',
              'Total current I = V / R_p = 12 V / 8 Ω = 1.5 A.',
            ],
            finalAnswer: 'Equivalent resistance = 8 Ω; Total current = 1.5 A.',
          },
        ],
      },
      {
        id: 'c10-science-ch11-t3',
        title: '11.3 Joule’s Heating Effect, Electric Power & kWh',
        explanation: [
          'Joule’s Law of Heating states that heat generated in a resistor equals H = I² R t (Joules), proportional to current squared, resistance, and time. High-resistivity, non-oxidising alloys like nichrome heat electric irons and toasters; high-melting tungsten (3380°C) lights bulb filaments; low-melting tin-lead alloy fuse wires melt safely in series whenever fault current surges.',
          'Electric power P = V I = I² R = V² / R (SI unit: Watt = J/s). Because Watt-seconds are tiny for monthly bills, utilities bill energy in kilowatt-hours (1 unit = 1 kWh = 1,000 W × 3,600 s = 3.6 × 10⁶ Joules).',
        ],
        keyPoints: [
          'H = I² R t = V I t; P = V I = I² R = V² / R.',
          '1 kWh (1 commercial unit) = 3.6 × 10⁶ J.',
        ],
        examples: [
          {
            id: 'c10-s11-ex3',
            difficulty: 'Easy',
            question: 'A 400 W refrigerator runs 8 hours per day. Find the energy consumed in 30 days and its cost at ₹3.00 per kWh.',
            steps: [
              'Daily energy = 0.4 kW × 8 h = 3.2 kWh.',
              '30-day total = 3.2 × 30 = 96 kWh (units).',
              'Total cost = 96 × ₹3.00 = ₹288.',
            ],
            finalAnswer: '96 kWh, costing ₹288.',
          },
        ],
      },
    ],
    definitions: [
      { term: 'Ohm’s Law', meaning: 'At constant temperature, current through a metallic conductor is directly proportional to the potential difference across its ends (V = I R).' },
      { term: 'Resistivity (ρ)', meaning: 'Characteristic resistance of a unit cube of a material (R = ρ l / A; unit: Ω·m), independent of shape.' },
      { term: '1 Kilowatt-hour (kWh)', meaning: 'Commercial unit of electrical energy equal to 3.6 × 10⁶ Joules.' },
    ],
    formulas: [
      {
        name: 'Core Electricity Equations',
        expression: 'I = Q/t  |  V = IR  |  R = ρl/A  |  P = VI = I²R = V²/R  |  H = I²Rt',
        symbols: '1 kWh = 3.6 × 10⁶ J; Series R_s = ΣRᵢ; Parallel 1/R_p = Σ(1/Rᵢ)',
      },
    ],
    commonMistakes: [
      'Forgetting to take the final reciprocal of (1/R₁ + 1/R₂) when finding R_p!',
      'Using bulb power P = I²R when appliances are wired across constant 220 V parallel mains—use R = V²/P for rated bulbs.',
    ],
    tables: [
      {
        title: 'Series vs Parallel Circuits',
        headers: ['Feature', 'Series Connection', 'Parallel Connection'],
        rows: [
          ['Current through each element', 'Identical (I)', 'Divides inversely with R'],
          ['Voltage across each element', 'Splits proportionally', 'Identical (V)'],
          ['Total Resistance', 'Increases (ΣRᵢ)', 'Decreases (below smallest Rᵢ)'],
        ],
      },
    ],
    summary:
      'Electric circuits follow Ohm’s Law (V = IR) and geometry scaling R = ρl/A. Parallel circuits deliver full voltage independently to homes, while Joule heating (I²Rt) and power (VI) govern heat devices, fuses, and monthly kWh utility billing.',
    quickRevision: [
      '1/R_p = 1/R₁ + 1/R₂ (always invert the sum at the end!).',
      'Bulb filament resistance from rating (V_rated, P_rated): R = V² / P.',
      '1 kWh = 3.6 × 10⁶ J.',
    ],
    practiceQuestions: [
      {
        id: 'c10-s11-pq1',
        question: 'Why are coils of electric toasters made of an alloy (nichrome) rather than a pure metal like copper?',
        answer: 'Alloys have much higher electrical resistivity and do not oxidise (burn) readily at high red-hot temperatures.',
        explanation: 'High resistivity generates more heat (H = I²Rt) without melting or rapid oxidation.',
      },
    ],
  },

  'c11-physics-ch2': {
    id: 'c11-physics-ch2',
    classNum: 11,
    subjectId: 'physics',
    bookTitle: 'Physics Part I & II — Class XI (NCERT Rationalised)',
    chapterNumber: 2,
    title: 'Motion in a Straight Line',
    edition: 'NCERT Rationalised Edition',
    sourceUrl: 'https://ncert.nic.in/textbook.php?keph1=0-7',
    verificationDate: '2026-11-21',
    status: 'Fully reviewed',
    overview:
      'Formalizes 1-D kinematics using differential calculus—instantaneous velocity v = dx/dt and acceleration a = dv/dt—interprets x–t and v–t graphs, derives the three kinematic equations for uniform acceleration, and solves free-fall and stopping-distance problems.',
    learningObjectives: [
      'Distinguish distance/speed from displacement/velocity and average from instantaneous rates.',
      'Read slopes and areas under x–t and v–t graphs accurately.',
      'Derive and apply v = u + at, s = ut + ½at², and v² − u² = 2as plus relative 1-D velocity.',
    ],
    topicChecklist: [
      '2.1 Position, Average vs Instantaneous Velocity & Graphs',
      '2.2 Calculus Kinematic Equations & Stopping Distance',
      '2.3 Free Fall & Stopping Distance / Braking Analysis',
    ],
    topics: [
      {
        id: 'c11-physics-ch2-t1',
        title: '2.1 Position, Average vs Instantaneous Velocity & Graphs',
        explanation: [
          'Path length (distance) is a non-negative scalar, whereas displacement Δx = x₂ − x₁ is a signed vector satisfying |displacement| ≤ distance. Average velocity equals Δx / Δt; average speed equals total path length / total time.',
          'Instantaneous velocity is the time derivative of position: v = dx/dt, equal geometrically to the slope of the tangent on an x–t curve. Instantaneous acceleration is a = dv/dt = d²x/dt², equal to the slope of a v–t graph—while the area bounded between a v–t curve and the time axis yields net displacement!',
        ],
        keyPoints: [
          'v = dx/dt (slope of x–t graph); a = dv/dt (slope of v–t graph); Displacement = area under v–t curve.',
          'Uniform speed back-and-forth harmonic average speed: 2v₁v₂ / (v₁ + v₂).',
        ],
        examples: [
          {
            id: 'c11-p2-ex1',
            difficulty: 'Medium',
            question: 'The position of a particle moving along the x-axis is given by x(t) = a + bt², where a = 8.5 m and b = 2.5 m/s². Find its instantaneous velocity at t = 2.0 s.',
            steps: [
              'Differentiate position with respect to t: v(t) = dx/dt = 0 + 2bt = 2(2.5)t = 5t m/s.',
              'Substitute t = 2.0 s: v(2) = 5 × 2.0 = 10.0 m/s.',
            ],
            finalAnswer: '10.0 m/s.',
          },
        ],
      },
      {
        id: 'c11-physics-ch2-t2',
        title: '2.2 Calculus Kinematic Equations & Stopping Distance',
        explanation: [
          'When acceleration a is strictly constant, integrating dv = a dt from u to v gives v = u + at. Integrating dx = (u + at) dt from 0 to t yields x − x₀ = ut + ½at². Eliminating t via the chain rule a = v(dv/dx) integrates directly into v² − u² = 2as.',
          'During braking under constant deceleration −a from initial speed u to rest (v = 0), stopping distance obeys 0 − u² = 2(−a)d_s ⇒ d_s = u² / (2a). Doubling vehicle speed quadruples stopping distance!',
        ],
        keyPoints: [
          'Kinematic trio applies ONLY when acceleration is constant.',
          'Stopping distance d_s = u² / (2a) scales with the SQUARE of initial speed.',
        ],
        examples: [
          {
            id: 'c11-p2-ex2',
            difficulty: 'Medium',
            question: 'A car moving at 50 km/h stops within 6 m on applying brakes. If the same car runs at 100 km/h with identical braking deceleration, find its new stopping distance.',
            steps: [
              'Stopping distance d_s ∝ u² for fixed deceleration a.',
              'Since speed doubles (100/50 = 2), stopping distance multiplies by 2² = 4.',
              'd_s′ = 4 × 6 m = 24 m.',
            ],
            finalAnswer: '24 m.',
          },
        ],
      },
      {
        id: 'c11-physics-ch2-t3',
        title: '2.3 Free Fall & Stopping Distance / Braking Analysis',
        explanation: [
          'Objects released near Earth’s surface without air resistance experience constant downward acceleration a = −g ≈ −9.8 m/s² (taking upward as +y). When a stone is thrown straight up at speed u, it climbs to H_max = u² / (2g) where instantaneous velocity is 0 (though acceleration stays −g!), and takes total flight time 2u / g to return.',
          'Galileo’s Law of Odd Numbers reveals that a body dropped from rest covers distances in consecutive equal 1-second intervals in the clean odd integer ratio 1 : 3 : 5 : 7 : ...',
        ],
        keyPoints: [
          'At the highest point of vertical throw, velocity v = 0, but acceleration a = −9.8 m/s² ≠ 0!',
          'Maximum height H = u² / (2g); time of ascent = time of descent = u / g.',
        ],
        examples: [
          {
            id: 'c11-p2-ex3',
            difficulty: 'Easy',
            question: 'A ball is thrown vertically upward at 20 m/s (take g = 10 m/s²). How high does it rise and how long does it stay in the air?',
            steps: [
              'H_max = u² / (2g) = 20² / (2 × 10) = 400 / 20 = 20 m.',
              'Total flight time T = 2u / g = 40 / 10 = 4 s.',
            ],
            finalAnswer: 'Maximum height = 20 m; Total time in air = 4 s.',
          },
        ],
      },
    ],
    definitions: [
      { term: 'Instantaneous Velocity', meaning: 'Time derivative of position v = dx/dt as Δt → 0; geometrically the tangent slope on an x–t graph.' },
      { term: 'Stopping Distance', meaning: 'Distance travelled by a braking vehicle from first brake contact until coming to rest (d_s = u² / 2a).' },
    ],
    formulas: [
      {
        name: '1-D Uniform Acceleration Equations',
        expression: 'v = u + at  |  s = ut + ½at²  |  v² − u² = 2as  |  d_s = u² / 2a',
        symbols: 'Valid strictly for constant acceleration a; v = dx/dt, a = dv/dt',
      },
    ],
    commonMistakes: [
      'Applying v = u + at when acceleration varies with time—always integrate a(t) when a is non-constant.',
      'Assuming acceleration becomes zero at the apex of a vertical throw—gravity stays −9.8 m/s² continuously.',
    ],
    tables: [
      {
        title: '1-D Kinematics Graphical Rules',
        headers: ['Graph Type', 'Slope Gives', 'Area Under Curve Gives'],
        rows: [
          ['Position–Time (x–t)', 'Instantaneous Velocity (v)', 'Not physically meaningful'],
          ['Velocity–Time (v–t)', 'Instantaneous Acceleration (a)', 'Displacement (magnitude = distance if v ≥ 0)'],
          ['Acceleration–Time (a–t)', 'Jerk (da/dt)', 'Change in Velocity (v − u)'],
        ],
      },
    ],
    summary:
      'Calculus frames 1-D kinematics precisely via v = dx/dt and a = dv/dt. For uniform acceleration, integration yields the three core equations governing free fall, braking distances, and Galileo’s odd-number distance ratios.',
    quickRevision: [
      'Slope of v–t = acceleration; area under v–t = displacement.',
      'Doubling car speed quadruples braking distance d_s = u²/(2a).',
    ],
    practiceQuestions: [
      {
        id: 'c11-p2-pq1',
        question: 'Can a particle have zero velocity and still have non-zero acceleration? Give an example.',
        answer: 'Yes—a ball thrown straight upward has zero velocity at its peak height while downward acceleration remains g = 9.8 m/s².',
        explanation: 'Zero instantaneous velocity does not imply zero rate of change of velocity.',
      },
    ],
  },

  'c11-chemistry-ch1': {
    id: 'c11-chemistry-ch1',
    classNum: 11,
    subjectId: 'chemistry',
    bookTitle: 'Chemistry Part I & II — Class XI (NCERT Rationalised)',
    chapterNumber: 1,
    title: 'Some Basic Concepts of Chemistry',
    edition: 'NCERT Rationalised Edition',
    sourceUrl: 'https://ncert.nic.in/textbook.php?kech1=0-6',
    verificationDate: '2026-11-21',
    status: 'Fully reviewed',
    overview:
      'Establishes quantitative chemical stoichiometry—Laws of Chemical Combination, Avogadro’s Mole Concept (N_A = 6.022 × 10²³), empirical vs molecular formulas, limiting reagents, and solution concentration units (Molarity, Molality, Mole Fraction).',
    learningObjectives: [
      'Interconvert mass, moles, particle counts (N_A), and gas volumes at STP (22.4 L).',
      'Derive empirical and molecular formulas from percentage elemental composition.',
      'Identify the limiting reagent and calculate Molarity (M) vs temperature-independent Molality (m).',
    ],
    topicChecklist: [
      '1.1 Laws of Combination & The Mole Concept',
      '1.2 Empirical/Molecular Formulas & Limiting Reagent',
      '1.3 Concentration Units: Molarity, Molality & Mole Fraction',
    ],
    topics: [
      {
        id: 'c11-chemistry-ch1-t1',
        title: '1.1 Laws of Combination & The Mole Concept',
        explanation: [
          'Five classical laws underlie chemical reactions: Conservation of Mass (Lavoisier), Definite Proportions (Proust), Multiple Proportions (Dalton), Gay-Lussac’s Gaseous Volumes, and Avogadro’s Law (equal gas volumes at equal T and P contain equal molecules).',
          'One mole is defined as exactly 6.02214076 × 10²³ elementary entities (Avogadro’s number N_A). Thus moles n = Given Mass / Molar Mass = Particles / N_A = Gas Volume at STP (in L) / 22.4 L (older STP at 1 atm, 273 K; 22.7 L at 1 bar).',
        ],
        keyPoints: [
          'n = w / M = N / N_A = V(L at STP) / 22.4.',
          '1 atomic mass unit (1 u) = 1/12th mass of a C-12 atom = 1.66 × 10⁻²⁴ g.',
        ],
        examples: [
          {
            id: 'c11-c1-ex1',
            difficulty: 'Easy',
            question: 'Calculate the number of moles and molecules present in 11.2 L of CO₂ gas at STP (1 atm, 273 K).',
            steps: [
              'Moles n = 11.2 L / 22.4 L·mol⁻¹ = 0.5 mol.',
              'Molecules = 0.5 × 6.022 × 10²³ = 3.011 × 10²³ molecules.',
            ],
            finalAnswer: '0.5 mol (3.011 × 10²³ molecules).',
          },
        ],
      },
      {
        id: 'c11-chemistry-ch1-t2',
        title: '1.2 Empirical/Molecular Formulas & Limiting Reagent',
        explanation: [
          'Empirical formula shows the simplest whole-number atomic ratio (e.g., CH₂O for glucose), while Molecular formula shows actual atoms per molecule (C₆H₁₂O₆ = n × Empirical formula, where n = Molar Mass / Empirical Formula Mass).',
          'In chemical equations with two reactants, the reactant consumed completely first stops further product formation—this is the Limiting Reagent (LR). Always divide initial moles of each reactant by its stoichiometric coefficient; the smaller ratio identifies the LR, and product moles depend solely on the LR.',
        ],
        keyPoints: [
          'Molecular Formula = n × Empirical Formula, with n = Molar mass / Empirical mass.',
          'Always determine the Limiting Reagent using (Moles given ÷ Stoichiometric coefficient).',
        ],
        examples: [
          {
            id: 'c11-c1-ex2',
            difficulty: 'Medium',
            question: 'A compound contains 40% carbon, 6.67% hydrogen, and 53.33% oxygen with molar mass 180 g/mol. Determine its molecular formula.',
            steps: [
              'Divide % by atomic masses: C = 40/12 = 3.33; H = 6.67/1 = 6.67; O = 53.33/16 = 3.33.',
              'Simplest ratio C : H : O = 1 : 2 : 1 ⇒ Empirical formula = CH₂O (mass = 12 + 2 + 16 = 30).',
              'n = 180 / 30 = 6 ⇒ Molecular formula = C₆H₁₂O₆.',
            ],
            finalAnswer: 'C₆H₁₂O₆.',
          },
        ],
      },
      {
        id: 'c11-chemistry-ch1-t3',
        title: '1.3 Concentration Units: Molarity, Molality & Mole Fraction',
        explanation: [
          'Molarity (M) = Moles of solute / Volume of solution (in L). Because solution volume expands when heated, Molarity changes with temperature. Dilution obeys M₁V₁ = M₂V₂.',
          'Molality (m) = Moles of solute / Mass of SOLVENT (in kg), and Mole fraction (χ_A) = n_A / (n_A + n_B). Since masses never vary with temperature, Molality, Mole Fraction, and Mass Percentage (% w/w) are completely temperature-independent!',
        ],
        keyPoints: [
          'Molarity M (volume-based) depends on temperature; Molality m & Mole Fraction χ do NOT.',
          'Watch the denominator carefully: Molarity uses solution litres, Molality uses solvent kilograms!',
        ],
        examples: [
          {
            id: 'c11-c1-ex3',
            difficulty: 'Medium',
            question: 'Calculate the molarity of NaOH in a solution prepared by dissolving 4 g of NaOH in enough water to make 250 mL solution.',
            steps: [
              'Molar mass of NaOH = 23 + 16 + 1 = 40 g/mol ⇒ Moles = 4 / 40 = 0.1 mol.',
              'Volume = 250 mL = 0.25 L.',
              'Molarity M = 0.1 / 0.25 = 0.4 M.',
            ],
            finalAnswer: '0.4 M (mol/L).',
          },
        ],
      },
    ],
    definitions: [
      { term: 'Limiting Reagent', meaning: 'The reactant completely consumed first during a reaction, fixing the maximum amount of product formed.' },
      { term: 'Molarity (M)', meaning: 'Number of moles of solute dissolved per litre of total solution (temperature dependent).' },
      { term: 'Molality (m)', meaning: 'Number of moles of solute dissolved per kilogram of pure solvent (temperature independent).' },
    ],
    formulas: [
      {
        name: 'Stoichiometry & Solution Formulas',
        expression: 'n = w / M   |   M = n_solute / V_sol(L)   |   m = n_solute / W_solvent(kg)   |   M₁V₁ = M₂V₂',
        symbols: 'N_A = 6.022 × 10²³ mol⁻¹; sum of all mole fractions χ_A + χ_B = 1',
      },
    ],
    commonMistakes: [
      'Dividing by total solution mass instead of pure solvent mass in Molality (m).',
      'Ignoring stoichiometric coefficients when comparing two reactants to pick the limiting reagent.',
    ],
    tables: [
      {
        title: 'Comparison of Concentration Scales',
        headers: ['Term', 'Formula', 'Temperature Dependent?'],
        rows: [
          ['Molarity (M)', 'Moles solute / Litres solution', 'Yes (volume changes with T)'],
          ['Molality (m)', 'Moles solute / kg solvent', 'No (mass-only)'],
          ['Mole Fraction (χ)', 'n_component / n_total', 'No (mole ratio only)'],
        ],
      },
    ],
    summary:
      'Quantitative stoichiometry ties mass, volume, and molecular counts together through the Mole Concept. Empirical/molecular analysis, limiting-reagent discipline, and Molarity vs Molality form the backbone of all physical and analytical chemistry.',
    quickRevision: [
      '1 mole = 6.022 × 10²³ particles = Molar mass in grams.',
      'Molality (m) and Mole Fraction (χ) stay unaffected by temperature changes.',
    ],
    practiceQuestions: [
      {
        id: 'c11-c1-pq1',
        question: 'Which is preferred for laboratory experiments across varying temperatures: Molarity or Molality, and why?',
        answer: 'Molality, because it depends only on masses which remain constant regardless of temperature changes.',
        explanation: 'Solution volume expands slightly on heating, altering Molarity values.',
      },
    ],
  },

  'c11-mathematics-ch1': {
    id: 'c11-mathematics-ch1',
    classNum: 11,
    subjectId: 'mathematics',
    bookTitle: 'Mathematics — Class XI (NCERT Rationalised)',
    chapterNumber: 1,
    title: 'Sets',
    edition: 'NCERT Rationalised Edition',
    sourceUrl: 'https://ncert.nic.in/textbook.php?kemh1=0-14',
    verificationDate: '2026-11-21',
    status: 'Fully reviewed',
    overview:
      'Introduces well-defined sets in roster and set-builder notation, subsets and power sets (2ⁿ elements), interval notation on ℝ, Venn diagrams, and De Morgan’s Laws connecting union, intersection, and complements.',
    learningObjectives: [
      'Convert cleanly between roster (tabular) form and set-builder notation.',
      'Count subsets and power-set size 2ⁿ for any finite set of n elements.',
      'Prove and apply Union, Intersection, Difference, Complement, and De Morgan’s Laws.',
    ],
    topicChecklist: [
      '1.1 Roster vs Set-Builder Form, Subsets & Power Set',
      '1.2 Intervals on ℝ & Venn Diagram Operations',
      '1.3 Complement of a Set & De Morgan’s Laws',
    ],
    topics: [
      {
        id: 'c11-mathematics-ch1-t1',
        title: '1.1 Roster vs Set-Builder Form, Subsets & Power Set',
        explanation: [
          'A set is a well-defined collection of distinct objects—subjective adjectives like "best", "tall", or "clever" fail to define a set. Roster form lists distinct elements inside braces (without repetition, e.g., letters of SCHOOL = {S, C, H, O, L}); set-builder form specifies a defining rule {x : P(x)}.',
          'Set A is a subset of B (A ⊆ B) if every element of A belongs to B. The empty set ϕ is a subset of EVERY set, and every set is a subset of itself. For a finite set with n elements, the collection of all its subsets is the Power Set P(A), containing exactly n(P(A)) = 2ⁿ subsets.',
        ],
        keyPoints: [
          'Number of subsets of an n-element set = 2ⁿ; proper subsets = 2ⁿ − 1.',
          'Elements belong (∈) to sets; subsets are contained (⊆) inside sets—never confuse {1} ∈ A vs 1 ∈ A.',
        ],
        examples: [
          {
            id: 'c11-m1-ex1',
            difficulty: 'Easy',
            question: 'Write all subsets of A = {1, 2, 3} and state how many elements belong to P(A).',
            steps: [
              'Here n(A) = 3, so P(A) has 2³ = 8 subsets.',
              'List them by size: ϕ; {1}, {2}, {3}; {1,2}, {1,3}, {2,3}; {1,2,3}.',
            ],
            finalAnswer: '8 subsets in P(A): ϕ, {1}, {2}, {3}, {1,2}, {1,3}, {2,3}, {1,2,3}.',
          },
        ],
      },
      {
        id: 'c11-mathematics-ch1-t2',
        title: '1.2 Intervals on ℝ & Venn Diagram Operations',
        explanation: [
          'Continuous real intervals use square brackets [ ] to include endpoints and parentheses ( ) to exclude endpoints: (a, b) = {x ∈ ℝ : a < x < b}, whereas [a, b] = {x ∈ ℝ : a ≤ x ≤ b}.',
          'Venn diagrams represent Universal Set U as a rectangle and subsets as circles. Union A ∪ B collects elements in A OR B; Intersection A ∩ B collects elements in BOTH A and B (disjoint if A ∩ B = ϕ); Difference A − B holds elements in A ONLY (and not in B). Cardinality inclusion–exclusion: n(A ∪ B) = n(A) + n(B) − n(A ∩ B).',
        ],
        keyPoints: [
          'A − B = {x : x ∈ A and x ∉ B}; generally A − B ≠ B − A.',
          'n(A ∪ B) = n(A) + n(B) − n(A ∩ B).',
        ],
        examples: [
          {
            id: 'c11-m1-ex2',
            difficulty: 'Easy',
            question: 'In a class of 50 students, 30 play cricket, 25 play football, and every student plays at least one game. How many play both?',
            steps: [
              'Use n(C ∪ F) = n(C) + n(F) − n(C ∩ F).',
              '50 = 30 + 25 − n(C ∩ F) ⇒ n(C ∩ F) = 55 − 50 = 5.',
            ],
            finalAnswer: '5 students play both games.',
          },
        ],
      },
      {
        id: 'c11-mathematics-ch1-t3',
        title: '1.3 Complement of a Set & De Morgan’s Laws',
        explanation: [
          'The complement A′ (relative to Universal set U) is U − A—all elements in U outside A. Clearly A ∪ A′ = U, A ∩ A′ = ϕ, and (A′)′ = A.',
          'De Morgan’s Laws elegantly swap unions and intersections under complementation: (A ∪ B)′ = A′ ∩ B′, and (A ∩ B)′ = A′ ∪ B′. These identities simplify both algebraic set proofs and probability ("neither A nor B").',
        ],
        keyPoints: [
          'De Morgan’s Laws: (A ∪ B)′ = A′ ∩ B′ and (A ∩ B)′ = A′ ∪ B′.',
          'Complement of U is ϕ, and complement of ϕ is U.',
        ],
        examples: [
          {
            id: 'c11-m1-ex3',
            difficulty: 'Easy',
            question: 'If U = {1, 2, 3, 4, 5, 6}, A = {2, 3}, and B = {3, 4, 5}, verify (A ∪ B)′ = A′ ∩ B′.',
            steps: [
              'A ∪ B = {2, 3, 4, 5} ⇒ (A ∪ B)′ = {1, 6}.',
              'A′ = {1, 4, 5, 6} and B′ = {1, 2, 6} ⇒ A′ ∩ B′ = {1, 6}. Both match!',
            ],
            finalAnswer: 'Verified: LHS = RHS = {1, 6}.',
          },
        ],
      },
    ],
    definitions: [
      { term: 'Power Set P(A)', meaning: 'The set consisting of all subsets of set A; if n(A) = m, then n(P(A)) = 2ᵐ.' },
      { term: 'Disjoint Sets', meaning: 'Two sets A and B sharing zero common elements (A ∩ B = ϕ).' },
    ],
    formulas: [
      {
        name: 'Set Cardinality & De Morgan’s Laws',
        expression: 'n(A ∪ B) = n(A) + n(B) − n(A ∩ B)  |  (A ∪ B)′ = A′ ∩ B′  |  (A ∩ B)′ = A′ ∪ B′',
        symbols: 'Power set count n(P(A)) = 2^(n(A))',
      },
    ],
    commonMistakes: [
      'Confusing the empty set ϕ with {ϕ}—{ϕ} is a singleton set containing 1 element!',
      'Writing {0} for an empty set instead of {} or ϕ.',
    ],
    tables: [
      {
        title: 'Interval Notation on Real Line ℝ',
        headers: ['Interval', 'Set-Builder Definition', 'Endpoints Included?'],
        rows: [
          ['(a, b)', '{x ∈ ℝ : a < x < b}', 'Neither a nor b'],
          ['[a, b]', '{x ∈ ℝ : a ≤ x ≤ b}', 'Both a and b'],
          ['[a, b)', '{x ∈ ℝ : a ≤ x < b}', 'a included, b excluded'],
        ],
      },
    ],
    summary:
      'Set theory gives mathematics a universal foundation through roster/set-builder representations, subsets, real intervals, Venn diagrams, and De Morgan’s Laws—forming the direct language needed for relations, functions, and probability.',
    quickRevision: [
      'Power set size = 2ⁿ; proper subset count = 2ⁿ − 1.',
      '(A ∪ B)′ = A′ ∩ B′ and (A ∩ B)′ = A′ ∪ B′.',
    ],
    practiceQuestions: [
      {
        id: 'c11-m1-pq1',
        question: 'If A has 4 elements, how many proper subsets does A possess?',
        answer: '15 proper subsets',
        explanation: 'Total subsets = 2⁴ = 16; excluding A itself leaves 16 − 1 = 15 proper subsets.',
      },
    ],
  },

  'c12-physics-ch3': {
    id: 'c12-physics-ch3',
    classNum: 12,
    subjectId: 'physics',
    bookTitle: 'Physics Part I & II — Class XII (NCERT Rationalised)',
    chapterNumber: 3,
    title: 'Current Electricity',
    edition: 'NCERT Rationalised Edition',
    sourceUrl: 'https://ncert.nic.in/textbook.php?leph1=0-8',
    verificationDate: '2026-11-21',
    status: 'Fully reviewed',
    overview:
      'Explains microscopic electron drift velocity and mobility, derives vector Ohm’s Law j = σE, tracks temperature dependence of resistivity across metals vs semiconductors, models cell internal resistance, and solves circuits with Kirchhoff’s Rules and Wheatstone Bridges.',
    learningObjectives: [
      'Derive I = n e A v_d and relate drift velocity, relaxation time τ, and mobility μ.',
      'Compare positive thermal coefficient α in metals vs negative α in semiconductors.',
      'Solve multi-loop networks using Kirchhoff’s Junction & Loop Rules and Wheatstone balance P/Q = R/S.',
    ],
    topicChecklist: [
      '3.1 Drift Velocity, Relaxation Time & Microscopic Ohm’s Law',
      '3.2 Temperature Dependence of Resistivity & Cell Internal Resistance',
      '3.3 Kirchhoff’s Rules & Balanced Wheatstone Bridge',
    ],
    topics: [
      {
        id: 'c12-physics-ch3-t1',
        title: '3.1 Drift Velocity, Relaxation Time & Microscopic Ohm’s Law',
        explanation: [
          'Free conduction electrons inside copper collide constantly with lattice ions, yielding zero net thermal velocity. Applying an external electric field E accelerates electrons opposite to E with magnitude eE/m between average collision intervals (relaxation time τ), creating average drift velocity v_d = −(e E τ) / m (typically ~10⁻⁴ m/s).',
          'Current relates to free-electron number density n via I = n e A v_d, so current density j = I / A = (n e² τ / m) E = σ E (vector Ohm’s Law), giving resistivity ρ = m / (n e² τ). Mobility μ = |v_d| / E = e τ / m (SI unit: m²/V·s).',
        ],
        keyPoints: [
          'I = n e A v_d; ρ = m / (n e² τ); Mobility μ = v_d / E.',
          'Electric signals travel near light speed (c), even though physical electron drift v_d is millimetres per second!',
        ],
        examples: [
          {
            id: 'c12-p3-ex1',
            difficulty: 'Medium',
            question: 'Compute the drift speed of free electrons in a copper wire of cross-sectional area 1.0 × 10⁻⁷ m² carrying 1.5 A, given n = 8.5 × 10²⁸ m⁻³.',
            steps: [
              'Use I = n e A v_d ⇒ v_d = I / (n e A).',
              'v_d = 1.5 / (8.5 × 10²⁸ × 1.6 × 10⁻¹⁹ × 1.0 × 10⁻⁷) = 1.5 / 1360 ≈ 1.1 × 10⁻³ m/s.',
            ],
            finalAnswer: '1.1 × 10⁻³ m/s (1.1 mm/s).',
          },
        ],
      },
      {
        id: 'c12-physics-ch3-t2',
        title: '3.2 Temperature Dependence of Resistivity & Cell Internal Resistance',
        explanation: [
          'As temperature rises: (1) In conductors (copper, silver), frequent lattice collisions slash relaxation time τ while n stays flat, so resistivity rises (α > 0); (2) In alloys (manganin, constantan), α is almost zero, making them ideal standard resistors; (3) In semiconductors (Si, Ge), surging free carriers n outpaces τ drop, so resistivity drops exponentially (α < 0).',
          'A real chemical cell with emf ε and internal resistance r delivers terminal voltage V = ε − I r during discharge (and V = ε + I r when being charged). Maximum power enters an external load R when R = r.',
        ],
        keyPoints: [
          'Metals: α > 0 (ρ rises with T); Semiconductors: α < 0 (ρ drops with T).',
          'Discharging cell: V = ε − Ir (so V = ε only on open circuit, I = 0).',
        ],
        examples: [
          {
            id: 'c12-p3-ex2',
            difficulty: 'Easy',
            question: 'A storage battery of emf 12 V and internal resistance 0.4 Ω supplies current to a 5.6 Ω resistor. Find current and terminal potential difference.',
            steps: [
              'Current I = ε / (R + r) = 12 / (5.6 + 0.4) = 12 / 6 = 2.0 A.',
              'Terminal voltage V = ε − I r = 12 − (2.0 × 0.4) = 11.2 V (or I R = 2 × 5.6 = 11.2 V).',
            ],
            finalAnswer: 'I = 2.0 A; Terminal voltage V = 11.2 V.',
          },
        ],
      },
      {
        id: 'c12-physics-ch3-t3',
        title: '3.3 Kirchhoff’s Rules & Balanced Wheatstone Bridge',
        explanation: [
          'Kirchhoff’s First Rule (Junction Rule) states that the algebraic sum of currents meeting at any node is zero (ΣI = 0)—a direct expression of Conservation of Charge. Kirchhoff’s Second Rule (Loop Rule) states that the algebraic sum of potential changes around any closed loop is zero (ΣΔV = 0)—expressing Conservation of Energy.',
          'A Wheatstone Bridge arranges four resistors P, Q, R, S in a diamond with a central galvanometer G. At zero galvanometer deflection (I_g = 0, null balance), the bridge satisfies R₁ / R₂ = R₃ / R₄, letting a metre bridge measure unknown resistances cleanly without drawing bridge-arm current error.',
        ],
        keyPoints: [
          'Junction rule ↔ Charge conservation; Loop rule ↔ Energy conservation.',
          'Balanced Wheatstone Bridge (I_g = 0): P / Q = R / S.',
        ],
        examples: [
          {
            id: 'c12-p3-ex3',
            difficulty: 'Medium',
            question: 'In a balanced Wheatstone bridge, arms P = 10 Ω, Q = 20 Ω, and R = 15 Ω. Find unknown resistance S in the fourth arm.',
            steps: [
              'Apply null balance condition P / Q = R / S.',
              '10 / 20 = 15 / S ⇒ S = (15 × 20) / 10 = 30 Ω.',
            ],
            finalAnswer: 'S = 30 Ω.',
          },
        ],
      },
    ],
    definitions: [
      { term: 'Drift Velocity (v_d)', meaning: 'Average uniform speed with which free conduction electrons drift opposite to an applied electric field (v_d = eEτ / m).' },
      { term: 'Electromotive Force (ε)', meaning: 'Maximum potential difference across a cell’s terminals when no current is drawn from it (open circuit).' },
    ],
    formulas: [
      {
        name: 'Current, Cell & Bridge Formulas',
        expression: 'I = n e A v_d  |  V = ε − I r  |  ΣI = 0  |  ΣΔV = 0  |  P/Q = R/S',
        symbols: 'ρ = m/(ne²τ); internal resistance r = R(ε/V − 1)',
      },
    ],
    commonMistakes: [
      'Confusing emf ε with terminal voltage V—whenever current flows out of a battery, V = ε − Ir < ε.',
      'Reversing signs when traversing resistors against assumed current direction in Kirchhoff loop equations.',
    ],
    tables: [
      {
        title: 'Thermal Resistivity Behaviour by Material Class',
        headers: ['Material Class', 'Sign of α', 'Reason for ρ Change with Heating'],
        rows: [
          ['Pure Metals (Cu, Al)', 'Positive (+)', 'Relaxation time τ shrinks due to thermal agitation'],
          ['Alloys (Manganin, Constantan)', 'Near Zero', 'Disorder scattering dominates thermal effects'],
          ['Semiconductors (Si, Ge)', 'Negative (−)', 'Carrier density n rises rapidly, lowering ρ'],
        ],
      },
    ],
    summary:
      'Conduction depends on electron drift velocity and lattice relaxation time. Accounting for cell internal resistance, temperature-driven resistivity shifts, Kirchhoff’s conservation laws, and Wheatstone null balance lets us solve arbitrary DC networks accurately.',
    quickRevision: [
      'Junction Rule = conservation of charge; Loop Rule = conservation of energy.',
      'Balanced Wheatstone bridge: P/Q = R/S gives zero galvanometer current.',
    ],
    practiceQuestions: [
      {
        id: 'c12-p3-pq1',
        question: 'Why are standard resistance coils made from manganin or constantan instead of copper?',
        answer: 'Manganin and constantan have high resistivity and an extremely small temperature coefficient α, so resistance barely drifts as temperature changes.',
        explanation: 'Low α preserves calibration accuracy even under modest heating.',
      },
    ],
  },

  'c12-chemistry-ch1': {
    id: 'c12-chemistry-ch1',
    classNum: 12,
    subjectId: 'chemistry',
    bookTitle: 'Chemistry Part I & II — Class XII (NCERT Rationalised)',
    chapterNumber: 1,
    title: 'Solutions',
    edition: 'NCERT Rationalised Edition',
    sourceUrl: 'https://ncert.nic.in/textbook.php?lech1=0-5',
    verificationDate: '2026-11-21',
    status: 'Fully reviewed',
    overview:
      'Analyses liquid and gas solubility through Henry’s Law and Raoult’s Law, contrasts ideal vs positive/negative-deviating azeotropic mixtures, and derives all four colligative properties plus the van’t Hoff factor (i) for electrolytes.',
    learningObjectives: [
      'Apply Henry’s Law (p = K_H χ) to deep-sea diving ("bends"), altitude sickness, and carbonated drinks.',
      'Distinguish ideal solutions from positive and negative Raoult’s-Law deviations and azeotropes.',
      'Solve molar-mass and electrolyte numericals using ΔT_b = i K_b m, ΔT_f = i K_f m, and Π = i C R T.',
    ],
    topicChecklist: [
      '1.1 Henry’s Law & Raoult’s Law (Ideal vs Non-Ideal Solutions)',
      '1.2 Colligative Properties (RLVP, ΔT_b, ΔT_f, Osmotic Pressure Π)',
      '1.3 Abnormal Molar Mass & van’t Hoff Factor (i)',
    ],
    topics: [
      {
        id: 'c12-chemistry-ch1-t1',
        title: '1.1 Henry’s Law & Raoult’s Law (Ideal vs Non-Ideal Solutions)',
        explanation: [
          'Henry’s Law states that partial pressure p of a gas over a liquid is proportional to its dissolved mole fraction χ: p = K_H × χ. Higher K_H means LOWER gas solubility—and K_H rises with temperature, explaining why aquatic species prefer colder water and why carbonated bottles fizz on opening.',
          'Raoult’s Law for volatile liquid mixtures gives partial vapour pressure pᵢ = pᵢ° χᵢ and P_total = p₁° + (p₂° − p₁°)χ₂. Ideal solutions (n-hexane + n-heptane; bromoethane + chloroethane) satisfy ΔH_mix = 0 and ΔV_mix = 0. Non-ideal mixtures with weaker A–B bonds show Positive Deviation (minimum-boiling azeotropes, e.g., ethanol + water); stronger A–B hydrogen bonds yield Negative Deviation (maximum-boiling azeotropes, e.g., chloroform + acetone).',
        ],
        keyPoints: [
          'Higher Henry constant K_H ⇒ lower gas solubility at a given pressure.',
          'Azeotropes boil at constant composition and cannot be separated completely by fractional distillation.',
        ],
        examples: [
          {
            id: 'c12-c1-ex1',
            difficulty: 'Easy',
            question: 'Why do scuba divers’ air tanks contain helium mixed with nitrogen and oxygen?',
            steps: [
              'Under high underwater pressure, Henry’s Law forces excess N₂ to dissolve into blood.',
              'Surfacing rapidly lets dissolved N₂ bubble out, causing painful "bends". Diluting air with low-solubility helium (11.7% He) prevents N₂ bubble toxicity.',
            ],
            finalAnswer: 'Diluting with helium lowers dissolved blood nitrogen and prevents painful "bends" upon ascent.',
          },
        ],
      },
      {
        id: 'c12-chemistry-ch1-t2',
        title: '1.2 Colligative Properties (RLVP, ΔT_b, ΔT_f, Osmotic Pressure Π)',
        explanation: [
          'Properties depending purely on solute particle count (not chemical identity) are colligative properties:',
          '(1) Relative Lowering of Vapour Pressure: (p₁° − p₁) / p₁° = χ₂;  (2) Elevation of Boiling Point: ΔT_b = K_b m;  (3) Depression of Freezing Point: ΔT_f = K_f m (used in car antifreeze and clearing snowy roads with salt);  (4) Osmotic Pressure: Π = C R T = (n₂ / V) R T. Osmotic pressure is uniquely preferred for measuring giant protein/polymer molar masses because it is easily measurable at room temperature even for tiny concentrations.',
        ],
        keyPoints: [
          'Osmotic pressure Π = CRT is ideal for biomolecules that denature on boiling.',
          'Reverse osmosis (RO) applies P > Π on seawater to push pure water backward across a semipermeable membrane.',
        ],
        examples: [
          {
            id: 'c12-c1-ex2',
            difficulty: 'Medium',
            question: 'Calculate the osmotic pressure at 300 K of an aqueous solution containing 1.8 g of glucose (M = 180 g/mol) in 1.0 L (R = 0.0821 L·atm/K·mol).',
            steps: [
              'Moles of glucose n = 1.8 / 180 = 0.01 mol in V = 1.0 L ⇒ C = 0.01 mol/L.',
              'Π = C R T = 0.01 × 0.0821 × 300 = 0.2463 atm.',
            ],
            finalAnswer: '0.246 atm.',
          },
        ],
      },
      {
        id: 'c12-chemistry-ch1-t3',
        title: '1.3 Abnormal Molar Mass & van’t Hoff Factor (i)',
        explanation: [
          'Electrolytes dissociate into extra ions in water (e.g., NaCl → Na⁺ + Cl⁻ gives i ≈ 2; CaCl₂ gives i ≈ 3), doubling or tripling colligative effects and giving smaller apparent molar masses. Conversely, associating solutes like acetic acid in benzene dimerise (2CH₃COOH ⇌ dimer), giving i ≈ 0.5.',
          'Define van’t Hoff factor i = (Normal molar mass) / (Abnormal molar mass) = 1 + (n − 1)α for dissociation into n ions with degree α, or 1 + (1/n − 1)α for association. Multiply every colligative formula by i: ΔT_b = i K_b m, ΔT_f = i K_f m, Π = i C R T.',
        ],
        keyPoints: [
          'Dissociation ⇒ i > 1; Association (e.g., acetic acid in benzene) ⇒ i < 1; Non-electrolytes (urea, glucose) ⇒ i = 1.',
          'Multiply every colligative formula by i before ranking boiling or freezing points across solutions!',
        ],
        examples: [
          {
            id: 'c12-c1-ex3',
            difficulty: 'Medium',
            question: 'Among 0.1 M aqueous solutions of glucose, NaCl, and K₂SO₄, which has the highest boiling point and lowest freezing point?',
            steps: [
              'Effective solute particle concentration is i × C: glucose (i = 1) → 0.1 M; NaCl (i = 2) → 0.2 M; K₂SO₄ (i = 3) → 0.3 M.',
              'Highest i × C causes largest ΔT_b and largest ΔT_f depression.',
            ],
            finalAnswer: '0.1 M K₂SO₄ has both the highest boiling point and the lowest freezing point.',
          },
        ],
      },
    ],
    definitions: [
      { term: 'Azeotrope', meaning: 'Constant-boiling liquid mixture having identical composition in liquid and vapour phases, inseparable by simple distillation.' },
      { term: 'Colligative Property', meaning: 'Solution property depending strictly on total number of dissolved solute particles relative to solvent molecules.' },
      { term: 'van’t Hoff Factor (i)', meaning: 'Ratio of actual solute particles after dissociation/association to the number initially dissolved.' },
    ],
    formulas: [
      {
        name: 'Henry, Raoult & Colligative Equations',
        expression: 'p = K_H χ  |  ΔT_b = i K_b m  |  ΔT_f = i K_f m  |  Π = i C R T',
        symbols: 'i = 1 + (n − 1)α for dissociation; R = 0.0821 L·atm/K·mol',
      },
    ],
    commonMistakes: [
      'Forgetting the van’t Hoff factor i when solving electrolyte freezing-point or boiling-point problems.',
      'Confusing K_H directly with solubility—higher K_H actually means LOWER gas solubility.',
    ],
    tables: [
      {
        title: 'Ideal vs Positive vs Negative Raoult Deviations',
        headers: ['Type', 'Intermolecular Interaction', 'ΔH_mix & ΔV_mix', 'Example'],
        rows: [
          ['Ideal Solution', 'A–B ≈ A–A, B–B', 'ΔH = 0, ΔV = 0', 'Benzene + Toluene'],
          ['Positive Deviation', 'A–B weaker than A–A, B–B', 'ΔH > 0, ΔV > 0', 'Ethanol + Water (min-boiling azeotrope)'],
          ['Negative Deviation', 'A–B stronger (H-bonding)', 'ΔH < 0, ΔV < 0', 'Chloroform + Acetone (max-boiling azeotrope)'],
        ],
      },
    ],
    summary:
      'Solution thermodynamics bridges vapour pressure laws with quantitative colligative measurements. Henry’s and Raoult’s laws explain gas solubility and azeotropes, while osmotic pressure and the van’t Hoff factor accurately handle polymers and dissociating salts.',
    quickRevision: [
      'Higher K_H → lower gas solubility.',
      'ΔT_b = i K_b m; ΔT_f = i K_f m; Π = i C R T.',
    ],
    practiceQuestions: [
      {
        id: 'c12-c1-pq1',
        question: 'What happens to a human red blood cell placed inside a 0.9% (w/v) isotonic vs 1.5% (w/v) hypertonic NaCl saline bath?',
        answer: 'It remains unchanged in 0.9% isotonic saline, and shrinks (crenates) in 1.5% hypertonic saline as water flows out by osmosis.',
        explanation: 'Human blood cells are isotonic with 0.9% NaCl intravenous saline.',
      },
    ],
  },

  'c12-biology-ch1': {
    id: 'c12-biology-ch1',
    classNum: 12,
    subjectId: 'biology',
    bookTitle: 'Biology — Textbook for Class XII (NCERT Rationalised)',
    chapterNumber: 1,
    title: 'Sexual Reproduction in Flowering Plants',
    edition: 'NCERT Rationalised Edition',
    sourceUrl: 'https://ncert.nic.in/textbook.php?lebo1=0-13',
    verificationDate: '2026-11-21',
    status: 'Fully reviewed',
    overview:
      'Traces angiosperm sexual reproduction from stamen microsporogenesis (pollen grain) and ovule megasporogenesis (7-celled, 8-nucleate embryo sac) through pollination, outbreeding devices, double fertilisation (syngamy + triple fusion), endosperm/embryo development, and apomixis.',
    learningObjectives: [
      'Describe anther layers (including nourishing tapetum) and the mature 2-celled / 3-celled pollen grain.',
      'Explain monosporic 7-celled, 8-nucleate embryo sac formation and the role of filiform apparatus.',
      'Trace double fertilisation (2n zygote + 3n PEN), endosperm types, apomixis, and polyembryony.',
    ],
    topicChecklist: [
      '1.1 Microsporogenesis & Pollen Grain Structure',
      '1.2 Megasporogenesis (Embryo Sac) & Pollination Mechanisms',
      '1.3 Double Fertilisation, Seed/Fruit Development & Apomixis',
    ],
    topics: [
      {
        id: 'c12-biology-ch1-t1',
        title: '1.1 Microsporogenesis & Pollen Grain Structure',
        explanation: [
          'A bilobed, dithecous anther houses four microsporangia surrounded by four wall layers: epidermis, endothecium, middle layers (protection and dehiscence), and the innermost tapetum—whose dense, often multinucleate cells nourish developing pollen grains.',
          'Each diploid microspore mother cell (PMC, 2n) undergoes meiosis to form a microspore tetrad (n). Mature pollen grains have two walls: an outer hard exine sculpted of ultra-resistant sporopollenin (with germ pores where sporopollenin is absent, allowing fossil preservation!) and a thin inner cellulose-pectin intine. Most angiosperms shed pollen at the 2-celled stage (large vegetative cell + small spindle-shaped generative cell).',
        ],
        keyPoints: [
          'Tapetum nourishes pollen; endothecium aids anther dehiscence.',
          'Sporopollenin in exine is the most resistant organic biological material known (absent only at germ pores).',
        ],
        examples: [
          {
            id: 'c12-b1-ex1',
            difficulty: 'Easy',
            question: 'Why can angiosperm pollen grains survive cleanly as fossils for millions of years?',
            steps: [
              'The outer pollen exine is composed of sporopollenin.',
              'Sporopollenin withstands extreme temperatures, strong acids, alkalis, and no known enzyme can degrade it.',
            ],
            finalAnswer: 'Because the exine is made of chemically inert, decay-resistant sporopollenin.',
          },
        ],
      },
      {
        id: 'c12-biology-ch1-t2',
        title: '1.2 Megasporogenesis (Embryo Sac) & Pollination Mechanisms',
        explanation: [
          'Inside the nucellus of the ovule, one diploid megaspore mother cell (MMC) divides meiotically into four haploid megaspores; three degenerate and only the chalazal megaspore survives (monosporic development). Its haploid nucleus divides mitotically three times without immediate walls to produce 8 nuclei.',
          'Wall formation builds the classic 7-celled, 8-nucleate Polygonum-type embryo sac: at the micropylar end sits the egg apparatus (1 egg cell + 2 synergids carrying finger-like filiform apparatus that guides the pollen tube); at the chalazal end sit 3 antipodals; and in the middle sits 1 large central cell containing 2 polar nuclei.',
          'Pollination spans autogamy (same flower), geitonogamy (genetically identical different flower on same plant), and xenogamy (genetically distinct plant). Outbreeding devices like dichogamy, self-incompatibility, and unisexuality discourage inbreeding depression.',
        ],
        keyPoints: [
          'Mature angiosperm embryo sac = 7 cells, 8 nuclei (1 egg, 2 synergids, 3 antipodals, 1 binucleate central cell).',
          'Geitonogamy is functionally cross-pollination (requires agents) but genetically equivalent to autogamy.',
        ],
        examples: [
          {
            id: 'c12-b1-ex2',
            difficulty: 'Medium',
            question: 'Why does a typical mature embryo sac have 8 nuclei but only 7 cells?',
            steps: [
              'Six nuclei become enclosed separately (3 egg apparatus cells + 3 antipodals = 6 cells).',
              'The remaining two polar nuclei sit together inside the single large central cell, making 7 cells total.',
            ],
            finalAnswer: 'Two polar nuclei share a single large central cell.',
          },
        ],
      },
      {
        id: 'c12-biology-ch1-t3',
        title: '1.3 Double Fertilisation, Seed/Fruit Development & Apomixis',
        explanation: [
          'Compatible pollen germinates on the stigma; the generative cell divides into two haploid male gametes. Entering via the filiform apparatus into a synergid, the pollen tube releases both gametes, causing Double Fertilisation unique to angiosperms:',
          '(1) Syngamy: Male gamete (n) + Egg cell (n) → Zygote (2n → Embryo). (2) Triple Fusion: Second male gamete (n) + Two polar nuclei (n + n) → Primary Endosperm Nucleus (PEN, 3n → Endosperm nourishing the embryo). Note: In albuminous seeds (wheat, maize, castor), endosperm persists; in ex-albuminous seeds (pea, groundnut, beans), cotyledons consume it completely.',
          'Ovules mature into seeds; ovary into fruit; apple/strawberry are false fruits involving the thalamus. Apomixis produces seeds without fertilisation (mimicking sexual reproduction to preserve hybrid vigour without annual seed purchase!), while citrus/mango nucellar cells cause polyembryony (multiple embryos inside one seed).',
        ],
        keyPoints: [
          'Double Fertilisation = Syngamy (2n zygote) + Triple Fusion (3n triploid PEN).',
          'Perisperm is persistent nucellus (e.g., black pepper, beet); Scutellum is the single cotyledon in grass/monocot embryos.',
        ],
        examples: [
          {
            id: 'c12-b1-ex3',
            difficulty: 'Medium',
            question: 'If a diploid flowering plant has 2n = 24 chromosomes, find the ploidy and chromosome count of its endosperm and egg cell.',
            steps: [
              'Egg cell is haploid (n) formed via meiosis ⇒ 24 / 2 = 12 chromosomes.',
              'Endosperm results from triple fusion (3n) ⇒ 3 × 12 = 36 chromosomes.',
            ],
            finalAnswer: 'Egg cell = 12 chromosomes (n); Endosperm = 36 chromosomes (3n).',
          },
        ],
      },
    ],
    definitions: [
      { term: 'Double Fertilisation', meaning: 'Two simultaneous fusion events inside an angiosperm embryo sac: syngamy forming 2n zygote and triple fusion forming 3n PEN.' },
      { term: 'Apomixis', meaning: 'Asexual production of seeds without fertilisation, mimicking sexual reproduction and fixing hybrid traits.' },
      { term: 'Tapetum', meaning: 'Innermost nutritive layer of the anther wall supplying nutrients and sporopollenin precursors to developing pollen.' },
    ],
    formulas: [
      {
        name: 'Angiosperm Ploidy Relations',
        expression: 'Pollen / Egg (n)  |  Zygote / Nucellus / Embryo (2n)  |  Primary Endosperm Nucleus (3n)',
        symbols: 'Mature female gametophyte (embryo sac) = 7 cells and 8 nuclei',
      },
    ],
    commonMistakes: [
      'Calling apple or strawberry true fruits—both develop predominantly from the floral thalamus (false fruits).',
      'Counting central cell polar nuclei as two separate cells instead of one binucleate central cell.',
    ],
    tables: [
      {
        title: 'Post-Fertilisation Floral Fates',
        headers: ['Pre-Fertilisation Structure', 'Post-Fertilisation Product', 'Ploidy'],
        rows: [
          ['Egg Cell + 1st Male Gamete', 'Zygote → Embryo', 'Diploid (2n)'],
          ['2 Polar Nuclei + 2nd Male Gamete', 'PEN → Endosperm', 'Triploid (3n)'],
          ['Ovule & Integuments', 'Seed & Seed Coats (Testa, Tegmen)', '2n'],
          ['Ovary & Ovary Wall', 'Fruit & Pericarp', '2n'],
        ],
      },
    ],
    summary:
      'Flowering plants achieve genetic recombination and embryo nutrition efficiently via sporopollenin-armoured pollen, 7-celled 8-nucleate embryo sacs, selective pollen-pistil recognition, and double fertilisation forming 2n embryos backed by 3n endosperm.',
    quickRevision: [
      'Embryo sac: 7 cells, 8 nuclei; Double fertilisation produces 2n zygote + 3n PEN.',
      'Apomixis fixes costly hybrid seed traits permanently for farmers.',
    ],
    practiceQuestions: [
      {
        id: 'c12-b1-pq1',
        question: 'Why do plant breeders value apomictic hybrid crop varieties?',
        answer: 'Hybrid traits do not segregate in progeny grown from apomictic seeds, so farmers can replant saved seeds every season without buying fresh hybrid seeds.',
        explanation: 'Apomixis bypasses meiotic segregation and fertilisation.',
      },
    ],
  },

  'c12-mathematics-ch1': {
    id: 'c12-mathematics-ch1',
    classNum: 12,
    subjectId: 'mathematics',
    bookTitle: 'Mathematics Part I & II — Class XII (NCERT Rationalised)',
    chapterNumber: 1,
    title: 'Relations and Functions',
    edition: 'NCERT Rationalised Edition',
    sourceUrl: 'https://ncert.nic.in/textbook.php?lemh1=0-6',
    verificationDate: '2026-11-21',
    status: 'Fully reviewed',
    overview:
      'Classifies relations on sets into Reflexive, Symmetric, and Transitive (forming Equivalence Relations and Equivalence Classes), and distinguishes Injective (One-One), Surjective (Onto), and Bijective functions.',
    learningObjectives: [
      'Test any relation formally for Reflexivity, Symmetry, and Transitivity with clean counterexamples or general proofs.',
      'Determine equivalence classes partitioning a set under an equivalence relation.',
      'Prove functions are One-One (Injective), Onto (Surjective), or Bijective across ℕ, ℤ, and ℝ.',
    ],
    topicChecklist: [
      '1.1 Reflexive, Symmetric, Transitive & Equivalence Relations',
      '1.2 Equivalence Classes & Partitions',
      '1.3 Injective (One-One), Surjective (Onto) & Bijective Functions',
    ],
    topics: [
      {
        id: 'c12-mathematics-ch1-t1',
        title: '1.1 Reflexive, Symmetric, Transitive & Equivalence Relations',
        explanation: [
          'A relation R on set A is a subset of A × A. R is: (1) Reflexive if (a, a) ∈ R for EVERY a ∈ A; (2) Symmetric if whenever (a, b) ∈ R, then (b, a) ∈ R; (3) Transitive if whenever (a, b) ∈ R and (b, c) ∈ R, then (a, c) ∈ R.',
          'Any relation satisfying all three—reflexive, symmetric, AND transitive—is an Equivalence Relation (e.g., congruence modulo n, parallel lines, congruent triangles). Notice: a single concrete counterexample suffices to disprove any property, whereas general symbolic arguments are mandatory to prove one!',
        ],
        keyPoints: [
          'Reflexive requires ALL elements (a, a) ∈ R—missing even one violates reflexivity.',
          'Equivalence Relation = Reflexive + Symmetric + Transitive.',
        ],
        examples: [
          {
            id: 'c12-m1-ex1',
            difficulty: 'Medium',
            question: 'Show that R = {(a, b) ∈ ℤ × ℤ : 2 divides (a − b)} is an equivalence relation on the set of integers ℤ.',
            steps: [
              'Reflexive: For every a ∈ ℤ, a − a = 0 is divisible by 2 ⇒ (a, a) ∈ R.',
              'Symmetric: If 2 | (a − b), then a − b = 2k ⇒ b − a = 2(−k), so 2 | (b − a).',
              'Transitive: If 2 | (a − b) and 2 | (b − c), adding gives a − c = 2(k₁ + k₂), so 2 | (a − c).',
            ],
            finalAnswer: 'R is reflexive, symmetric, and transitive — hence an equivalence relation.',
          },
        ],
      },
      {
        id: 'c12-mathematics-ch1-t2',
        title: '1.2 Equivalence Classes & Partitions',
        explanation: [
          'Given an equivalence relation R on set A, the equivalence class of element a, denoted [a], is the subset of all x ∈ A satisfying (x, a) ∈ R. In the modulo-2 integer relation above, [0] = {..., −4, −2, 0, 2, 4, ...} (all even integers) and [1] = {..., −3, −1, 1, 3, ...} (all odd integers).',
          'A fundamental theorem states that distinct equivalence classes are pairwise disjoint and their union equals A—meaning every equivalence relation partitions A cleanly into non-overlapping buckets.',
        ],
        keyPoints: [
          'Any two elements inside the same class represent that exact same class: [2] = [0] mod 2.',
          'Equivalence classes are mutually disjoint and cover the entire set A.',
        ],
        examples: [
          {
            id: 'c12-m1-ex2',
            difficulty: 'Easy',
            question: 'For R = {(a, b) : |a − b| is a multiple of 4} on A = {0, 1, 2, ..., 12}, find the equivalence class [1].',
            steps: [
              'We seek all x ∈ A such that |x − 1| = 0, 4, 8, 12.',
              'Solving for x in 0..12 gives x = 1, 5, 9.',
            ],
            finalAnswer: '[1] = {1, 5, 9}.',
          },
        ],
      },
      {
        id: 'c12-mathematics-ch1-t3',
        title: '1.3 Injective (One-One), Surjective (Onto) & Bijective Functions',
        explanation: [
          'A function f: X → Y is One-One (Injective) if distinct inputs produce distinct outputs: f(x₁) = f(x₂) ⇒ x₁ = x₂. Notice domain matters hugely: f(x) = x² is One-One on ℕ, yet NOT One-One on ℝ because f(−2) = f(2) = 4!',
          'A function f: X → Y is Onto (Surjective) if Range(f) = Codomain(Y), meaning for EVERY y ∈ Y there exists at least one x ∈ X with f(x) = y. A function that is BOTH One-One and Onto is Bijective (invertible). For a finite set A with n elements, a map f: A → A is One-One if and only if it is Onto!',
        ],
        keyPoints: [
          'Injective check: solve f(x₁) = f(x₂) and verify only x₁ = x₂ follows.',
          'Surjective check: express x in terms of y from f(x) = y and confirm x stays inside the given domain.',
          'Number of bijections from an n-element set onto itself = n!.',
        ],
        examples: [
          {
            id: 'c12-m1-ex3',
            difficulty: 'Medium',
            question: 'Test whether f: ℕ → ℕ defined by f(n) = 2n is one-one and onto.',
            steps: [
              'One-one: f(n₁) = f(n₂) ⇒ 2n₁ = 2n₂ ⇒ n₁ = n₂ (hence One-One ✓).',
              'Onto: Take codomain element y = 3 ∈ ℕ. Setting 2n = 3 gives n = 3/2 ∉ ℕ, so 3 has no pre-image (Not Onto ✗).',
            ],
            finalAnswer: 'f is Injective (One-One) but NOT Surjective (Onto).',
          },
        ],
      },
    ],
    definitions: [
      { term: 'Equivalence Relation', meaning: 'A relation on a set that is simultaneously reflexive, symmetric, and transitive.' },
      { term: 'Bijective Function', meaning: 'A mapping f: X → Y that is both One-One (injective) and Onto (surjective).' },
    ],
    formulas: [
      {
        name: 'Function Counts & Tests',
        expression: 'One-One: f(x₁)=f(x₂) ⇒ x₁=x₂  |  Onto: Range(f) = Codomain  |  Bijections on n-set = n!',
        symbols: 'Equivalence relations on n elements partition set into disjoint equivalence classes',
      },
    ],
    commonMistakes: [
      'Ignoring domain/codomain restrictions (e.g., 3/2 exists in ℝ but NOT in ℕ or ℤ!).',
      'Testing transitivity by checking only pairs where (a, b) and (b, c) don’t exist—if no chain exists, transitivity holds vacuously.',
    ],
    tables: [
      {
        title: 'Domain Impact on Function Properties (f(x) = x²)',
        headers: ['Mapping Domain → Codomain', 'One-One?', 'Onto?'],
        rows: [
          ['f: ℕ → ℕ', 'Yes', 'No (2 has no integer √)'],
          ['f: ℤ → ℤ', 'No (f(−1)=f(1))', 'No'],
          ['f: ℝ → ℝ', 'No', 'No (negatives excluded)'],
          ['f: [0, ∞) → [0, ∞)', 'Yes (Bijective)', 'Yes (Bijective)'],
        ],
      },
    ],
    summary:
      'Relations partition sets cleanly through equivalence conditions, while checking injective (one-one) and surjective (onto) criteria always hinges carefully on the stated domain and codomain sets.',
    quickRevision: [
      'Equivalence = Reflexive + Symmetric + Transitive.',
      'To disprove a property, one numerical counterexample suffices; to prove it, use general variables.',
    ],
    practiceQuestions: [
      {
        id: 'c12-m1-pq1',
        question: 'If set A has 4 elements, how many bijective (one-one and onto) functions exist from A onto A?',
        answer: '24 bijections',
        explanation: 'The number of bijections from an n-element finite set onto itself equals n! = 4! = 24.',
      },
    ],
  },
  'c9-mathematics-ch8': {
    id: 'c9-mathematics-ch8',
    classNum: 9,
    subjectId: 'mathematics',
    bookTitle: 'Mathematics — Textbook for Class IX (NCERT Rationalised)',
    chapterNumber: 8,
    title: 'Quadrilaterals & The Mid-Point Theorem',
    edition: 'NCERT Class 9 Rationalised',
    sourceUrl: 'https://ncert.nic.in/textbook.php',
    verificationDate: '2026-11-21',
    status: 'Fully reviewed',
    overview:
      'Establishes the deductive theorems governing parallelograms, rectangles, rhombi, and squares using triangle congruence, and proves the Mid-Point Theorem and its converse for triangles.',
    learningObjectives: [
      'Prove and apply the defining angle, side, and diagonal properties of a parallelogram.',
      'Establish sufficient conditions for a quadrilateral to become a parallelogram, rectangle, rhombus, or square.',
      'Prove and solve riders using the Mid-Point Theorem and the Converse of the Mid-Point Theorem.',
    ],
    topicChecklist: [
      '8.1 Properties of Parallelograms & Special Quadrilaterals',
      '8.2 The Mid-Point Theorem',
      '8.3 Converse of the Mid-Point Theorem & Geometric Riders',
    ],
    topics: [
      {
        id: 'c9-mathematics-ch8-t1',
        title: '8.1 Properties of Parallelograms & Special Quadrilaterals',
        explanation: [
          'A quadrilateral with both pairs of opposite sides parallel is a parallelogram. Drawing diagonal AC creates two triangles ΔABC and ΔCDA that are congruent by ASA (alternate interior angles with common side AC). This single congruence yields three core theorems: opposite sides of a parallelogram are equal, opposite angles are equal, and adjacent interior angles are supplementary (sum to 180°).',
          'Because opposite triangles formed by intersecting diagonals AC and BD at O are congruent by ASA, the diagonals of every parallelogram bisect each other (OA = OC and OB = OD). Conversely, if both pairs of opposite sides are equal, both pairs of opposite angles are equal, diagonals bisect each other, OR even one pair of opposite sides is BOTH equal and parallel, the quadrilateral must be a parallelogram.',
          'Special parallelograms add specific metric constraints: a rectangle is a parallelogram with one right angle (and equal diagonals); a rhombus has all four sides equal (with diagonals bisecting each other at 90°); a square combines both rectangle and rhombus (equal sides, 90° angles, equal perpendicular diagonals).',
        ],
        keyPoints: [
          'Diagonal of a parallelogram splits it into two congruent triangles.',
          'Opposite sides equal, opposite angles equal, consecutive angles add to 180°, diagonals bisect each other.',
          'One pair of opposite sides equal AND parallel suffices to prove a quadrilateral is a parallelogram.',
          'Diagonals of a rhombus are perpendicular bisectors; diagonals of a rectangle are equal.',
        ],
        examples: [
          {
            id: 'c9-m8-ex1',
            difficulty: 'Easy',
            question: 'Two consecutive angles of a parallelogram are in the ratio 4 : 5. Find all four angles.',
            steps: [
              'Let adjacent angles be 4x and 5x.',
              'Consecutive interior angles between parallel sides sum to 180° ⇒ 4x + 5x = 180° ⇒ 9x = 180° ⇒ x = 20°.',
              'Angles are 4(20°) = 80° and 5(20°) = 100°; opposite angles match.',
            ],
            finalAnswer: '80°, 100°, 80°, and 100°.',
          },
          {
            id: 'c9-m8-ex2',
            difficulty: 'Medium',
            question: 'Prove that if the diagonals of a parallelogram are equal, then it is a rectangle.',
            steps: [
              'In parallelogram ABCD, let AC = BD. Compare ΔABC and ΔBAD: AB = BA (common), BC = AD (opposite sides of parallelogram), and AC = BD (given).',
              'By SSS congruence, ΔABC ≅ ΔBAD, so ∠ABC = ∠BAD.',
              'Since AD ∥ BC, co-interior angles ∠ABC + ∠BAD = 180°, hence each equals 90°. A parallelogram with a 90° angle is a rectangle.',
            ],
            finalAnswer: 'Hence proved: every parallelogram with equal diagonals is a rectangle.',
          },
        ],
      },
      {
        id: 'c9-mathematics-ch8-t2',
        title: '8.2 The Mid-Point Theorem',
        explanation: [
          'The Mid-Point Theorem (NCERT Theorem 8.8) states that the line segment joining the midpoints of any two sides of a triangle is parallel to the third side and equal to half of its length. In ΔABC, if D and E are the midpoints of AB and AC respectively, then DE ∥ BC and DE = ½ BC.',
          'Proof outline: Extend DE to point F such that EF = DE and join CF. In ΔADE and ΔCFE, AE = EC (E is midpoint), ∠AED = ∠CEF (vertically opposite), and DE = EF (construction), so ΔADE ≅ ΔCFE (SAS). Therefore CF = AD = BD and ∠ADE = ∠CFE ⇒ CF ∥ AB ⇒ BCFD is a parallelogram. Thus DF ∥ BC and DF = BC, giving DE = ½ DF = ½ BC.',
        ],
        keyPoints: [
          'In ΔABC with D midpoint of AB and E midpoint of AC: DE ∥ BC and DE = ½ BC.',
          'Joining midpoints of all three sides splits ΔABC into four congruent triangles each similar to ΔABC.',
          'The quadrilateral formed by joining the midpoints of adjacent sides of ANY quadrilateral is always a parallelogram.',
        ],
        examples: [
          {
            id: 'c9-m8-ex3',
            difficulty: 'Medium',
            question: 'In ΔPQR, M and N are midpoints of sides PQ and PR. If QR = 18 cm and ∠PQR = 58°, find MN and ∠PMN.',
            steps: [
              'By the Mid-Point Theorem, MN ∥ QR and MN = ½ QR = ½(18) = 9 cm.',
              'Since MN ∥ QR and PQ is a transversal, corresponding angles ∠PMN = ∠PQR = 58°.',
            ],
            finalAnswer: 'MN = 9 cm and ∠PMN = 58°.',
          },
        ],
      },
      {
        id: 'c9-mathematics-ch8-t3',
        title: '8.3 Converse of the Mid-Point Theorem & Geometric Riders',
        explanation: [
          'The Converse of the Mid-Point Theorem (NCERT Theorem 8.9) states that the line drawn through the midpoint of one side of a triangle, parallel to another side, bisects the third side. If D is the midpoint of AB in ΔABC and line l through D is parallel to BC meeting AC at E, then AE = EC.',
          'Combining both theorems solves classical NCERT riders cleanly: joining midpoints of consecutive sides of a rectangle yields a rhombus (because diagonals of a rectangle are equal), joining midpoints of a rhombus yields a rectangle (because diagonals bisect at 90°), and in a trapezium ABCD with AB ∥ DC, a line through midpoint E of AD parallel to AB always bisects BC.',
        ],
        keyPoints: [
          'Converse: Midpoint on 1st side + line parallel to 2nd side ⇒ line bisects 3rd side.',
          'Midpoints of a general quadrilateral → Parallelogram; Rectangle → Rhombus; Rhombus → Rectangle.',
        ],
        examples: [
          {
            id: 'c9-m8-ex4',
            difficulty: 'Hard',
            question: 'Prove that the figure formed by joining midpoints of consecutive sides of a rectangle ABCD is a rhombus.',
            steps: [
              'Let P, Q, R, S be midpoints of AB, BC, CD, DA. By Mid-Point Theorem in ΔABC and ΔADC, PQ ∥ AC, PQ = ½ AC and SR ∥ AC, SR = ½ AC ⇒ PQRS is a parallelogram.',
              'Similarly QR = ½ BD. Since ABCD is a rectangle, diagonals AC = BD ⇒ PQ = QR.',
              'A parallelogram with equal adjacent sides is a rhombus.',
            ],
            finalAnswer: 'Hence proved: PQRS is a rhombus.',
          },
        ],
      },
    ],
    definitions: [
      {
        term: 'Parallelogram',
        meaning: 'A quadrilateral in which both pairs of opposite sides are parallel and equal in length.',
      },
      {
        term: 'The Mid-Point Theorem',
        meaning: 'The line segment joining the midpoints of any two sides of a triangle is parallel to the third side and equal to half of its length (DE ∥ BC and DE = ½ BC).',
      },
      {
        term: 'Converse of the Mid-Point Theorem',
        meaning: 'A line drawn through the midpoint of one side of a triangle parallel to another side bisects the third side.',
      },
    ],
    formulas: [
      {
        name: 'Mid-Point Theorem',
        expression: 'In ΔABC, if D and E are midpoints of AB and AC: DE ∥ BC and DE = ½ BC',
        symbols: 'Sum of interior angles of any quadrilateral = 360°',
      },
    ],
    commonMistakes: [
      'Assuming a trapezium’s non-parallel sides’ midpoint line equals the base rather than ½(sum of parallel bases).',
      'Confusing rhombus diagonal properties (perpendicular, not necessarily equal) with rectangle diagonals (equal, not necessarily perpendicular).',
    ],
    tables: [
      {
        title: 'Comparison of Parallelogram Family Properties',
        headers: ['Quadrilateral', 'Sides', 'Angles', 'Diagonals'],
        rows: [
          ['Parallelogram', 'Opposite sides equal & parallel', 'Opposite angles equal', 'Bisect each other'],
          ['Rectangle', 'Opposite sides equal & parallel', 'All angles 90°', 'Equal & bisect each other'],
          ['Rhombus', 'All 4 sides equal', 'Opposite angles equal', 'Bisect each other at 90°'],
          ['Square', 'All 4 sides equal', 'All angles 90°', 'Equal & bisect each other at 90°'],
        ],
      },
    ],
    summary:
      'Triangle congruence proves all parallelogram properties cleanly, while the Mid-Point Theorem and its converse link midpoints directly to parallel segments equal to half the opposite side or diagonal.',
    quickRevision: [
      'Opposite sides equal & parallel; diagonals bisect each other in every parallelogram.',
      'Mid-Point Theorem: DE ∥ BC and DE = ½ BC.',
    ],
    practiceQuestions: [
      {
        id: 'c9-m8-pq1',
        question: 'Prove that the diagonals of a rhombus are perpendicular bisectors of each other.',
        answer: 'AO = CO, BO = DO, and ∠AOB = 90°',
        explanation: 'Every rhombus is a parallelogram so diagonals bisect each other at O. Comparing ΔAOB and ΔCOB gives AB = CB, BO = BO, AO = CO (SSS) ⇒ ∠AOB = ∠COB = 90° (linear pair).',
      },
      {
        id: 'c9-m8-pq2',
        question: 'Prove that the line segment joining the midpoints of two sides of a triangle is parallel to the third side and half its length.',
        answer: 'DE ∥ BC and DE = ½ BC',
        explanation: 'Extend DE to F with EF = DE, prove ΔADE ≅ ΔCFE (SAS) so BCFD forms a parallelogram with DF ∥ BC and DF = BC.',
      },
    ],
  },
};

