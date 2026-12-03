import { ChapterData, ClassNumber, SubjectInfo } from '../types/study';

export const CLASS_LIST: ClassNumber[] = [6, 7, 8, 9, 10, 11, 12];

export const SUBJECTS: SubjectInfo[] = [
  {
    id: 'mathematics',
    name: 'Mathematics',
    classes: [6, 7, 8, 9, 10, 11, 12],
    bookTitles: {
      6: 'Ganita Prakash (NCERT 2024–25 Edition)',
      7: 'Mathematics — Textbook for Class VII (NCERT Rationalised)',
      8: 'Mathematics — Textbook for Class VIII (NCERT Rationalised)',
      9: 'Ganita Manjari (गणित मंजरी) — Class IX (NCERT 2026–27 Edition)',
      10: 'Mathematics — Textbook for Class X (NCERT Rationalised)',
      11: 'Mathematics — Class XI (NCERT Rationalised)',
      12: 'Mathematics Part I & II — Class XII (NCERT Rationalised)',
    },
    category: 'Core',
    description: 'Number theory, algebra, geometry, mensuration, data handling, calculus, and mathematical reasoning.',
  },
  {
    id: 'science',
    name: 'Science',
    classes: [6, 7, 8, 9, 10],
    bookTitles: {
      6: 'Curiosity — Textbook of Science for Grade 6 (NCERT 2024–25)',
      7: 'Science — Textbook for Class VII (NCERT Rationalised)',
      8: 'Science — Textbook for Class VIII (NCERT Rationalised)',
      9: 'Exploration (जिज्ञासा) — Class IX (NCERT 2026–27 Edition)',
      10: 'Science — Textbook for Class X (NCERT Rationalised)',
    },
    category: 'Science',
    description: 'Integrated physical, chemical, biological, and environmental sciences for Classes 6–10.',
  },
  {
    id: 'social-science',
    name: 'Social Science',
    classes: [6, 7, 8, 9, 10],
    bookTitles: {
      6: 'Exploring Society: India and Beyond (NCERT 2024–25)',
      7: 'Our Pasts II / Our Environment / Social and Political Life II',
      8: 'Our Pasts III / Resources and Development / Social and Political Life III',
      9: 'Understanding Society: India and Beyond — Class IX (NCERT 2026–27 Edition)',
      10: 'India and the Contemporary World II / Contemporary India II / Democratic Politics II / Understanding Economic Development',
    },
    category: 'Humanities',
    description: 'History, Geography, Civics / Political Science, and Economics integrated for middle and secondary classes.',
  },
  {
    id: 'english',
    name: 'English',
    classes: [6, 7, 8, 9, 10, 11, 12],
    bookTitles: {
      6: 'Poorvi — English Textbook for Grade 6 (NCERT 2024–25)',
      7: 'Honeycomb & An Alien Hand (NCERT)',
      8: 'Honeydew & It So Happened (NCERT)',
      9: 'Kaveri — English Textbook for Grade 9 (NCERT 2026–27 Edition)',
      10: 'First Flight & Footprints Without Feet (NCERT)',
      11: 'Hornbill & Snapshots (NCERT)',
      12: 'Flamingo & Vistas (NCERT)',
    },
    category: 'Language',
    description: 'Prose, poetry, supplementary reading, grammar, comprehension, and formal writing formats.',
  },
  {
    id: 'hindi',
    name: 'Hindi',
    classes: [6, 7, 8, 9, 10],
    bookTitles: {
      6: 'Malhar (मल्हार) — NCERT 2024–25',
      7: 'Vasant Bhag 2 (वसंत भाग 2)',
      8: 'Vasant Bhag 3 (वसंत भाग 3)',
      9: 'Ganga (गंगा) — कक्षा 9 हिंदी पाठ्यपुस्तक (NCERT 2026–27 Edition)',
      10: 'Kshitij Bhag 2 & Kritika Bhag 2',
    },
    category: 'Language',
    description: 'Hindi literature (Gadya & Kavya), Vyakaran (grammar), and Rachnatmak Lekhan.',
  },
  {
    id: 'physics',
    name: 'Physics',
    classes: [11, 12],
    bookTitles: {
      11: 'Physics Part I & II — Class XI (NCERT Rationalised)',
      12: 'Physics Part I & II — Class XII (NCERT Rationalised)',
    },
    category: 'Science',
    description: 'Mechanics, thermodynamics, electromagnetism, optics, waves, and modern physics.',
  },
  {
    id: 'chemistry',
    name: 'Chemistry',
    classes: [11, 12],
    bookTitles: {
      11: 'Chemistry Part I & II — Class XI (NCERT Rationalised)',
      12: 'Chemistry Part I & II — Class XII (NCERT Rationalised)',
    },
    category: 'Science',
    description: 'Physical, inorganic, and organic chemistry principles, atomic structure, and chemical kinetics.',
  },
  {
    id: 'biology',
    name: 'Biology',
    classes: [11, 12],
    bookTitles: {
      11: 'Biology — Textbook for Class XI (NCERT Rationalised)',
      12: 'Biology — Textbook for Class XII (NCERT Rationalised)',
    },
    category: 'Science',
    description: 'Diversity of living organisms, cell biology, plant & human physiology, genetics, and ecology.',
  },
  {
    id: 'accountancy',
    name: 'Accountancy',
    classes: [11, 12],
    bookTitles: {
      11: 'Financial Accounting Part I & II — Class XI (NCERT)',
      12: 'Accountancy: Partnership & Company Accounts — Class XII (NCERT)',
    },
    category: 'Commerce',
    description: 'Double-entry bookkeeping, trial balance, financial statements, partnership, and corporate accounting.',
  },
  {
    id: 'business-studies',
    name: 'Business Studies',
    classes: [11, 12],
    bookTitles: {
      11: 'Business Studies — Foundations of Business (Class XI NCERT)',
      12: 'Business Studies — Principles & Functions of Management (Class XII NCERT)',
    },
    category: 'Commerce',
    description: 'Business organization, management principles, business finance, and marketing.',
  },
  {
    id: 'economics',
    name: 'Economics',
    classes: [11, 12],
    bookTitles: {
      11: 'Statistics for Economics & Indian Economic Development (Class XI NCERT)',
      12: 'Introductory Macroeconomics & Indian Economic Development (Class XII NCERT)',
    },
    category: 'Commerce',
    description: 'Microeconomics, macroeconomics, national income, money and banking, and Indian economic development.',
  },
  {
    id: 'history',
    name: 'History',
    classes: [11, 12],
    bookTitles: {
      11: 'Themes in World History — Class XI (NCERT)',
      12: 'Themes in Indian History Part I, II & III — Class XII (NCERT)',
    },
    category: 'Humanities',
    description: 'Ancient, medieval, and modern Indian history alongside pivotal themes in world history.',
  },
  {
    id: 'geography',
    name: 'Geography',
    classes: [11, 12],
    bookTitles: {
      11: 'Fundamentals of Physical Geography & India: Physical Environment (Class XI)',
      12: 'Fundamentals of Human Geography & India: People and Economy (Class XII)',
    },
    category: 'Humanities',
    description: 'Geomorphology, climatology, human geography, resources, and spatial analysis.',
  },
  {
    id: 'political-science',
    name: 'Political Science',
    classes: [11, 12],
    bookTitles: {
      11: 'Indian Constitution at Work & Political Theory (Class XI NCERT)',
      12: 'Contemporary World Politics & Politics in India Since Independence (Class XII)',
    },
    category: 'Humanities',
    description: 'Constitutional framework, political philosophy, governance, and international relations.',
  },
  {
    id: 'sociology',
    name: 'Sociology',
    classes: [11, 12],
    bookTitles: {
      11: 'Introducing Sociology & Understanding Society (Class XI NCERT)',
      12: 'Indian Society & Social Change and Development in India (Class XII NCERT)',
    },
    category: 'Humanities',
    description: 'Social institutions, stratification, cultural diversity, and social transformation.',
  },
  {
    id: 'computer-science',
    name: 'Computer Science',
    classes: [9, 10, 11, 12],
    bookTitles: {
      9: 'Computer Applications & AI Foundations — Class IX (2026–27)',
      10: 'Computer Applications (CBSE Code 165)',
      11: 'Computer Science with Python — Class XI (NCERT)',
      12: 'Computer Science with Python & SQL — Class XII (NCERT)',
    },
    category: 'Elective',
    description: 'Computational thinking, Python programming, data structures, computer networks, and relational SQL.',
  },
];

export const INITIAL_CHAPTERS: ChapterData[] = [
  // =========================================================================
  // CLASS 6 MATHEMATICS — GANITA PRAKASH (ALL 10 CHAPTERS VERIFIED)
  // Official Reference: https://ncert.nic.in/textbook.php?fegp1=5-10
  // =========================================================================
  {
    id: 'c6-math-ch1',
    classNum: 6,
    subjectId: 'mathematics',
    bookTitle: 'Ganita Prakash (NCERT 2024–25 Edition)',
    chapterNumber: 1,
    title: 'Patterns in Mathematics',
    edition: 'NCERT 2024–25 (Ganita Prakash)',
    sourceUrl: 'https://ncert.nic.in/textbook.php?fegp1=1-10',
    verificationDate: '2025-04-01',
    status: 'Verified',
    overview:
      'Mathematics is the study of patterns in numbers, shapes, and nature. This chapter explores how number sequences (such as odd numbers, even numbers, triangular numbers, square numbers, cube numbers, and Virahanka numbers) connect visually to geometric arrangements.',
    learningObjectives: [
      'Identify and extend fundamental number sequences (counting, odd, even, triangular, square, cube, and powers of 2).',
      'Visualize number patterns using dot grids and geometric figures.',
      'Understand why adding consecutive odd numbers starting from 1 always yields a square number.',
      'Explore shape sequences including regular polygons, stacked triangles, and Koch snowflake iterations.',
    ],
    topics: [
      {
        id: 'c6-m1-t1',
        title: '1.1 What is Mathematics & Number Sequences',
        explanation: [
          'Mathematics discovers hidden patterns and explains why they occur. A number sequence is an ordered list of numbers following a definite rule.',
          'Common fundamental sequences in Ganita Prakash include: All 1s (1, 1, 1, ...), Counting numbers (1, 2, 3, 4, ...), Odd numbers (1, 3, 5, 7, 9, ...), Even numbers (2, 4, 6, 8, 10, ...), and Powers of 2 (1, 2, 4, 8, 16, 32, ...).',
          'Virahanka Numbers (1, 2, 3, 5, 8, 13, 21, 34, ...) were studied by ancient Indian prosodists to count rhythmic poetic meters of short and long syllables; each term is the sum of the two preceding terms.',
        ],
        keyPoints: [
          'Triangular numbers (1, 3, 6, 10, 15, 21, ...) are formed by summing consecutive counting numbers starting from 1.',
          'Square numbers (1, 4, 9, 16, 25, 36, ...) represent dots arranged in a square grid of n × n.',
          'Cube numbers (1, 8, 27, 64, 125, ...) represent 3D cubes of side length n.',
        ],
        examples: [
          {
            id: 'c6-m1-ex1',
            difficulty: 'Easy',
            question: 'Find the 6th and 7th triangular numbers.',
            steps: [
              'The nth triangular number is the sum of the first n counting numbers: 1 + 2 + 3 + ... + n.',
              '6th triangular number = 1 + 2 + 3 + 4 + 5 + 6 = 21.',
              '7th triangular number = 21 + 7 = 28.',
            ],
            finalAnswer: '21 and 28',
          },
          {
            id: 'c6-m1-ex2',
            difficulty: 'Medium',
            question: 'Evaluate 1 + 3 + 5 + 7 + 9 + 11 + 13 + 15 without adding one by one.',
            steps: [
              'Count how many consecutive odd numbers starting from 1 are being added: there are 8 odd numbers.',
              'Recall the L-shaped grid property: the sum of the first n odd numbers equals n².',
              'Calculate 8² = 8 × 8 = 64.',
            ],
            finalAnswer: '64',
          },
        ],
      },
      {
        id: 'c6-m1-t2',
        title: '1.2 Visualising Number Sequences & Relations Between Them',
        explanation: [
          'Visualizing numbers with dots reveals surprising truths. When we partition an n × n square grid into nested L-shaped layers from the corner, the layers contain 1, 3, 5, 7, ..., (2n - 1) dots.',
          'Counting dots up and down: 1 + 2 + 3 + ... + n + ... + 3 + 2 + 1 = n². For example, 1 + 2 + 3 + 4 + 3 + 2 + 1 = 4² = 16.',
          'Adding two consecutive triangular numbers forms a square number: T₁ + T₂ = 1 + 3 = 4 = 2²; T₂ + T₃ = 3 + 6 = 9 = 3²; T₃ + T₄ = 6 + 10 = 16 = 4².',
        ],
        keyPoints: [
          'Adding consecutive odd numbers starting from 1 gives square numbers.',
          'Multiplying every triangular number by 6 and adding 1 yields centered hexagonal numbers (1, 7, 19, 37, ...).',
        ],
        examples: [
          {
            id: 'c6-m1-ex3',
            difficulty: 'Challenging',
            question: 'What is the value of 1 + 2 + 3 + ... + 49 + 50 + 49 + ... + 3 + 2 + 1?',
            steps: [
              'Observe the symmetric up-and-down pattern of counting numbers reaching a peak of n = 50.',
              'By the diagonal square grid visual proof, 1 + 2 + ... + n + ... + 2 + 1 = n².',
              'Here n = 50, so the sum is 50² = 50 × 50 = 2500.',
            ],
            finalAnswer: '2500',
          },
        ],
      },
      {
        id: 'c6-m1-t3',
        title: '1.3 Patterns in Shapes',
        explanation: [
          'Regular Polygons form a sequence of shapes with equal sides and equal angles: Equilateral Triangle (3 sides), Square (4 sides), Regular Pentagon (5 sides), Regular Hexagon (6 sides), Heptagon (7), Octagon (8), Nonagon (9), Decagon (10).',
          'In Complete Graphs (K₂, K₃, K₄, K₅, ...), the number of line segments connecting all pairs of vertices follows the triangular number sequence (1, 3, 6, 10, ...).',
          'In the Koch Snowflake, each straight segment is replaced by 4 smaller segments (a bump), so the total number of sides multiplies by 4 at each step: 3, 12, 48, 192, ...',
        ],
        keyPoints: [
          'A regular polygon with n sides has n corners (vertices).',
          'Shape patterns often generate familiar number sequences when we count their sides, vertices, or regions.',
        ],
      },
    ],
    definitions: [
      { term: 'Number Sequence', meaning: 'An ordered list of numbers arranged according to a mathematical rule.' },
      { term: 'Triangular Numbers', meaning: 'Numbers that can be arranged as equilateral triangular dot grids: 1, 3, 6, 10, 15, 21, ...' },
      { term: 'Square Numbers', meaning: 'Products of a whole number with itself (n × n): 1, 4, 9, 16, 25, 36, ...' },
      { term: 'Virahanka Numbers', meaning: 'The sequence 1, 2, 3, 5, 8, 13, 21, ... where each number is the sum of the previous two.' },
      { term: 'Regular Polygon', meaning: 'A closed 2D shape made of line segments where all sides have equal length and all interior angles are equal.' },
    ],
    formulas: [
      { name: 'nth Triangular Number (Tₙ)', expression: 'Tₙ = 1 + 2 + 3 + ... + n = n(n + 1) / 2', symbols: 'n = position in the sequence (1, 2, 3, ...)' },
      { name: 'Sum of First n Odd Numbers', expression: '1 + 3 + 5 + ... + (2n - 1) = n²', symbols: 'n = count of consecutive odd numbers starting from 1' },
      { name: 'Symmetric Up-and-Down Sum', expression: '1 + 2 + ... + n + ... + 2 + 1 = n²', symbols: 'n = peak number in the middle of the sum' },
      { name: 'Consecutive Triangular Sum', expression: 'Tₙ₋₁ + Tₙ = n²', symbols: 'Tₙ₋₁, Tₙ = consecutive triangular numbers' },
    ],
    commonMistakes: [
      'Using n² for a sum of odd numbers that does NOT start from 1 (e.g., 5 + 7 + 9 is 21, not 3² = 9, because 1 and 3 are missing).',
      'Confusing the nth odd number (2n - 1) with the sum of the first n odd numbers (n²).',
      'Calling a rectangle with unequal adjacent sides a regular polygon (a rectangle is only regular when all 4 sides are equal, i.e., a square).',
    ],
    tables: [
      {
        title: 'Key Number Sequences in Ganita Prakash Chapter 1',
        headers: ['Sequence Name', 'First 7 Terms', 'Pattern / Rule'],
        rows: [
          ['Counting Numbers', '1, 2, 3, 4, 5, 6, 7', 'Add 1 each step'],
          ['Odd Numbers', '1, 3, 5, 7, 9, 11, 13', 'Add 2 each step starting from 1 (2n - 1)'],
          ['Even Numbers', '2, 4, 6, 8, 10, 12, 14', 'Multiples of 2 (2n)'],
          ['Triangular Numbers', '1, 3, 6, 10, 15, 21, 28', 'Add 2, then 3, then 4, then 5...'],
          ['Square Numbers', '1, 4, 9, 16, 25, 36, 49', 'n × n (or sum of first n odd numbers)'],
          ['Cube Numbers', '1, 8, 27, 64, 125, 216, 343', 'n × n × n'],
          ['Virahanka Numbers', '1, 2, 3, 5, 8, 13, 21', 'Next term = sum of previous two terms'],
          ['Powers of 2', '1, 2, 4, 8, 16, 32, 64', 'Multiply by 2 each step'],
        ],
      },
    ],
    summary:
      'Chapter 1 introduces mathematics as a creative search for patterns and explanations. By representing number sequences pictorially, we see deep connections between odd numbers, triangular numbers, square numbers, and geometric shapes.',
    quickRevision: [
      'Sum of first n odd numbers = n².',
      'Sum of two consecutive triangular numbers = a square number.',
      'Virahanka sequence: 1, 2, 3, 5, 8, 13, 21, 34, 55...',
      'Regular polygons have all sides equal AND all angles equal.',
    ],
    practiceQuestions: [
      {
        id: 'c6-m1-pq1',
        question: 'What is the 10th triangular number?',
        answer: '55',
        explanation: 'T₁₀ = 1 + 2 + 3 + 4 + 5 + 6 + 7 + 8 + 9 + 10 = (10 × 11) / 2 = 55.',
      },
      {
        id: 'c6-m1-pq2',
        question: 'Which number is both a square number and a triangular number among 1, 9, 16, 36?',
        answer: '1 and 36',
        explanation: '1 = 1² = T₁, and 36 = 6² = 1 + 2 + 3 + 4 + 5 + 6 + 7 + 8 = T₈.',
      },
    ],
  },
  {
    id: 'c6-math-ch2',
    classNum: 6,
    subjectId: 'mathematics',
    bookTitle: 'Ganita Prakash (NCERT 2024–25 Edition)',
    chapterNumber: 2,
    title: 'Lines and Angles',
    edition: 'NCERT 2024–25 (Ganita Prakash)',
    sourceUrl: 'https://ncert.nic.in/textbook.php?fegp1=2-10',
    verificationDate: '2025-04-01',
    status: 'Verified',
    overview:
      'This chapter builds foundational geometry skills: points, line segments, lines, rays, angles as a measure of rotation/turn, comparing angles, classifying acute/right/obtuse/straight/reflex angles, and measuring or drawing angles accurately using a protractor.',
    learningObjectives: [
      'Distinguish clearly between a point, a line segment, a ray, and a line.',
      'Understand an angle as formed by two rays sharing a common vertex and as a measure of turn.',
      'Classify angles into acute, right, obtuse, straight, and reflex angles based on degree measure.',
      'Measure and construct angles accurately in degrees using a 180° protractor.',
    ],
    topics: [
      {
        id: 'c6-m2-t1',
        title: '2.1 Point, Line Segment, Line, and Ray',
        explanation: [
          'A Point determines an exact location in space; it has no length, breadth, or thickness and is denoted by a capital letter like P or A.',
          'A Line Segment connects two points A and B along the shortest path. It has two fixed endpoints and a definite length, written as AB.',
          'A Line is obtained when a line segment is extended endlessly in both directions. A Ray starts at one fixed endpoint (initial point) and extends endlessly in one direction.',
        ],
        keyPoints: [
          'Shortest distance between two points A and B is the line segment AB.',
          'Exactly one straight line passes through any two distinct given points.',
          'A ray OA has starting point O and passes through point A endlessly.',
        ],
        examples: [
          {
            id: 'c6-m2-ex1',
            difficulty: 'Easy',
            question: 'Can Ray OA and Ray AO be considered the same ray?',
            steps: [
              'Identify the starting point of Ray OA: it starts at O and extends endlessly through A.',
              'Identify the starting point of Ray AO: it starts at A and extends endlessly through O.',
              'Since their starting points and directions of extension are opposite, they are distinct rays.',
            ],
            finalAnswer: 'No, Ray OA starts at O whereas Ray AO starts at A.',
          },
        ],
      },
      {
        id: 'c6-m2-t2',
        title: '2.2 Angles, Turns, and Degree Measure',
        explanation: [
          'An angle is formed by two rays (called arms of the angle) starting from a common initial point (called the vertex). In naming ∠APC, the vertex P is always written in the middle.',
          'The size of an angle depends ONLY on the amount of rotation (opening) between its arms, NOT on the drawn length of the arms.',
          'A full circle of turn is divided into 360 equal parts called degrees (360°). Half a full turn is a straight angle (180°), and a quarter turn is a right angle (90°).',
        ],
        keyPoints: [
          'Full turn = 360°, Straight angle = 180°, Right angle = 90°.',
          'Acute angle: greater than 0° and less than 90°.',
          'Obtuse angle: greater than 90° and less than 180°.',
          'Reflex angle: greater than 180° and less than 360°.',
        ],
        examples: [
          {
            id: 'c6-m2-ex2',
            difficulty: 'Medium',
            question: 'What is the angle between the hour hand and minute hand of a clock at 3 o’clock and at 5 o’clock?',
            steps: [
              'A full clock face has 12 equal hour divisions covering 360°.',
              'Angle for 1 hour division = 360° ÷ 12 = 30°.',
              'At 3 o’clock, there are 3 divisions: 3 × 30° = 90° (Right angle).',
              'At 5 o’clock, there are 5 divisions: 5 × 30° = 150° (Obtuse angle).',
            ],
            finalAnswer: '90° at 3 o’clock and 150° at 5 o’clock.',
          },
          {
            id: 'c6-m2-ex3',
            difficulty: 'Challenging',
            question: 'How do you measure a reflex angle of 240° using a standard 180° semicircular protractor?',
            steps: [
              'Recall that a full turn around a vertex is 360°.',
              'Measure the smaller (interior obtuse) angle first: 360° - 240° = 120°.',
              'In general, Reflex ∠AOB = 360° - (measure of smaller ∠AOB).',
            ],
            finalAnswer: 'Measure the smaller angle θ with the protractor and subtract it from 360° (Reflex angle = 360° - θ).',
          },
        ],
      },
    ],
    definitions: [
      { term: 'Vertex of an Angle', meaning: 'The common starting point shared by the two rays forming an angle.' },
      { term: 'Right Angle', meaning: 'An angle measuring exactly 90° (one-quarter of a full rotation).' },
      { term: 'Acute Angle', meaning: 'An angle measuring strictly between 0° and 90°.' },
      { term: 'Obtuse Angle', meaning: 'An angle measuring strictly between 90° and 180°.' },
      { term: 'Reflex Angle', meaning: 'An angle measuring strictly between 180° and 360°.' },
    ],
    formulas: [
      { name: 'Clock Hour Division Angle', expression: 'Angle per hour mark = 360° ÷ 12 = 30°', symbols: '12 hours around a 360° dial' },
      { name: 'Reflex Angle Formula', expression: 'Reflex ∠AOB = 360° - ∠AOB (interior)', symbols: '∠AOB < 180°' },
    ],
    commonMistakes: [
      'Reading the wrong scale (inner vs outer) on a protractor—always start from the 0° mark that lies on the base arm of the angle.',
      'Thinking an angle with longer drawn rays has a larger degree measure.',
      'Writing the vertex letter first instead of in the middle when naming an angle with three letters (e.g., writing ∠BAC when B is the vertex).',
    ],
    tables: [
      {
        title: 'Classification of Angles by Degree Measure',
        headers: ['Angle Type', 'Degree Range', 'Real-Life Example'],
        rows: [
          ['Acute Angle', '0° < θ < 90°', 'Partially opened pair of scissors'],
          ['Right Angle', 'θ = 90°', 'Corner of a textbook or room wall'],
          ['Obtuse Angle', '90° < θ < 180°', 'Open laptop screen tilted back'],
          ['Straight Angle', 'θ = 180°', 'A flat ruler or straight road'],
          ['Reflex Angle', '180° < θ < 360°', 'Outside angle of a slice of pizza cut from a pie'],
        ],
      },
    ],
    summary:
      'Chapter 2 establishes geometric building blocks—points, line segments, rays, and lines—and defines angles as measures of turn in degrees (out of 360°), enabling precise classification and protractor measurement.',
    quickRevision: [
      'Line segment: 2 endpoints; Ray: 1 endpoint; Line: 0 endpoints.',
      '1 Right Angle = 90°; 1 Straight Angle = 180°; Full turn = 360°.',
      'On a protractor, always align the center point with the vertex and check which 0° scale aligns with the base ray.',
    ],
    practiceQuestions: [
      {
        id: 'c6-m2-pq1',
        question: 'An angle is 35° more than a right angle. What is its measure and classification?',
        answer: '125°, Obtuse angle',
        explanation: '90° + 35° = 125°. Since 125° is between 90° and 180°, it is an obtuse angle.',
      },
    ],
  },
  {
    id: 'c6-math-ch3',
    classNum: 6,
    subjectId: 'mathematics',
    bookTitle: 'Ganita Prakash (NCERT 2024–25 Edition)',
    chapterNumber: 3,
    title: 'Number Play',
    edition: 'NCERT 2024–25 (Ganita Prakash)',
    sourceUrl: 'https://ncert.nic.in/textbook.php?fegp1=3-10',
    verificationDate: '2025-04-01',
    status: 'Verified',
    overview:
      'Number Play explores intriguing properties of numbers: supercells in tables, number line patterns, digit counting, palindromic numbers, Kaprekar’s constant (6174), clock and calendar patterns, mental math, and the Collatz conjecture.',
    learningObjectives: [
      'Identify supercells (cells strictly greater than all adjacent neighbours) in 1D arrays and 2D grids.',
      'Construct palindromic numbers and perform Kaprekar’s routine on 4-digit numbers to reach 6174.',
      'Determine smallest and largest k-digit numbers under digit-sum or digit-repetition constraints.',
      'Apply smart estimation and mental strategies for addition and subtraction.',
    ],
    topics: [
      {
        id: 'c6-m3-t1',
        title: '3.1 Numbers Can Tell Us Things & Supercells',
        explanation: [
          'In a row or grid of numbers, a cell is called a Supercell if the number inside it is larger than every number in its immediately adjacent cells (left, right, top, bottom).',
          'Two adjacent cells cannot both be supercells if all numbers are distinct, because one must be larger than the other.',
          'For a row of n distinct numbers, the maximum number of supercells is ⌈n / 2⌉ (for example, 3 supercells in a row of 5 or 6 cells by alternating high and low numbers).',
        ],
        keyPoints: [
          'Corner or edge cells have fewer neighbours to compare against than interior cells.',
          'The largest number in the entire table is ALWAYS a supercell.',
        ],
        examples: [
          {
            id: 'c6-m3-ex1',
            difficulty: 'Easy',
            question: 'In the row [45, 78, 62, 91, 95], which numbers are supercells?',
            steps: [
              'Check 45: neighbour is 78 (45 < 78) -> Not a supercell.',
              'Check 78: neighbours are 45 and 62 (78 > 45 and 78 > 62) -> Supercell!',
              'Check 62: neighbours are 78 and 91 -> Not a supercell.',
              'Check 91: neighbours are 62 and 95 (91 < 95) -> Not a supercell.',
              'Check 95: only neighbour is 91 (95 > 91) -> Supercell!',
            ],
            finalAnswer: '78 and 95',
          },
        ],
      },
      {
        id: 'c6-m3-t2',
        title: '3.2 Palindromes & The Magic Number of Kaprekar (6174)',
        explanation: [
          'A Palindrome is a number or word that reads the same forwards and backwards, such as 343, 1221, or 45954. Reversing a number and adding it to itself repeatedly usually produces a palindrome.',
          'Indian mathematician D. R. Kaprekar discovered a remarkable property for any 4-digit number with at least two distinct digits:',
          'Step 1: Arrange the 4 digits in descending order to get the largest number (A), and in ascending order to get the smallest number (B). Step 2: Subtract B from A (C = A - B). Repeat with the digits of C. Within at most 7 steps, you ALWAYS reach 6174!',
        ],
        keyPoints: [
          '6174 is known as Kaprekar’s Constant because 7641 - 1467 = 6174.',
          'For 3-digit numbers (not all digits equal), the same routine leads to the constant 495.',
        ],
        examples: [
          {
            id: 'c6-m3-ex2',
            difficulty: 'Medium',
            question: 'Perform two steps of Kaprekar’s process starting with the 4-digit number 3524.',
            steps: [
              'Step 1: Largest arrangement A₁ = 5432; Smallest arrangement B₁ = 2345.',
              'Subtract: 5432 - 2345 = 3087.',
              'Step 2 (using digits of 3087): Largest A₂ = 8730; Smallest B₂ = 0378.',
              'Subtract: 8730 - 378 = 8352. (Note: one more step 8532 - 2358 = 6174 reaches Kaprekar’s constant!)',
            ],
            finalAnswer: 'Step 1 gives 3087; Step 2 gives 8352 (Step 3 reaches 6174).',
          },
        ],
      },
      {
        id: 'c6-m3-t3',
        title: '3.3 DigitSums, Collatz Conjecture & Estimation',
        explanation: [
          'The Collatz Conjecture rule starts with any positive whole number n: if n is even, divide it by 2; if n is odd, multiply by 3 and add 1 (3n + 1). Repeat the rule—every tested starting number eventually reaches 1!',
          'When constructing the smallest k-digit number with a given digit sum, put the smallest possible non-zero digit (1) at the leftmost place and pack as many 9s as needed at the rightmost places.',
        ],
        keyPoints: [
          'Smallest 5-digit number is 10,000; largest 5-digit number is 99,999.',
          'Total count of k-digit numbers is 9 × 10^(k-1) (e.g., nine hundred 3-digit numbers from 100 to 999).',
        ],
      },
    ],
    definitions: [
      { term: 'Supercell', meaning: 'A cell in a number grid whose value is strictly greater than all of its adjacent horizontal and vertical neighbours.' },
      { term: 'Palindrome Number', meaning: 'A number that remains unchanged when its digits are reversed (e.g., 757, 8448).' },
      { term: 'Kaprekar’s Constant (6174)', meaning: 'The fixed 4-digit number reached by repeatedly subtracting the smallest digit arrangement from the largest digit arrangement.' },
      { term: 'Collatz Sequence', meaning: 'A sequence where even numbers are halved (n/2) and odd numbers become 3n + 1 until reaching 1.' },
    ],
    formulas: [
      { name: 'Kaprekar Fixed Point Identity', expression: '7641 - 1467 = 6174', symbols: 'Digits {1, 4, 6, 7}' },
      { name: 'Count of Numbers from A to B (inclusive)', expression: 'Count = B - A + 1', symbols: 'A = starting integer, B = ending integer' },
    ],
    commonMistakes: [
      'Forgetting to add 1 when counting numbers inclusively (e.g., from 100 to 999 there are 999 - 100 + 1 = 900 numbers, not 899).',
      'Comparing diagonal neighbours for supercells when only top, bottom, left, and right share an edge.',
    ],
    summary:
      'Chapter 3 develops number sense and mathematical curiosity through supercell puzzles, palindromes, D.R. Kaprekar’s magic constant 6174, digit-sum constraints, and the Collatz sequence.',
    quickRevision: [
      'Kaprekar’s constant for 4-digit numbers = 6174 (7641 - 1467 = 6174).',
      'Smallest 4-digit palindrome = 1001; largest 3-digit palindrome = 999.',
      'Collatz rule: Even -> n ÷ 2; Odd -> 3n + 1.',
    ],
    practiceQuestions: [
      {
        id: 'c6-m3-pq1',
        question: 'What is the smallest 3-digit number whose digits add up to 14?',
        answer: '149',
        explanation: 'Put 1 in the hundreds place so the number is as small as possible. Remaining sum = 13. Put the largest digit 9 in the units place, leaving 4 for the tens place: 149.',
      },
    ],
  },
  {
    id: 'c6-math-ch4',
    classNum: 6,
    subjectId: 'mathematics',
    bookTitle: 'Ganita Prakash (NCERT 2024–25 Edition)',
    chapterNumber: 4,
    title: 'Data Handling and Presentation',
    edition: 'NCERT 2024–25 (Ganita Prakash)',
    sourceUrl: 'https://ncert.nic.in/textbook.php?fegp1=4-10',
    verificationDate: '2025-04-01',
    status: 'Verified',
    overview:
      'Data is a collection of facts and numbers gathered to answer questions. This chapter covers organizing raw data using tally marks and frequency tables, interpreting and drawing pictographs with scales, and constructing vertical and horizontal bar graphs.',
    learningObjectives: [
      'Organize raw observations into a frequency distribution table using tally marks in bundles of 5.',
      'Read and construct pictographs by choosing an appropriate symbol scale.',
      'Interpret and draw bar graphs with uniform bar widths, equal spacing, and well-chosen axis scales.',
      'Identify artistic infographics vs accurate statistical graphs and avoid misleading visual scales.',
    ],
    topics: [
      {
        id: 'c6-m4-t1',
        title: '4.1 Collecting & Organising Data (Tally Marks & Frequency)',
        explanation: [
          'Raw data is an unorganized list of observations (like shoe sizes of 30 students). To make sense of it, we count how many times each value occurs.',
          'The number of times a particular observation occurs is called its Frequency.',
          'Tally Marks group counts in bundles of 5: four vertical strokes (||||) crossed diagonally by a fifth stroke. This makes counting large frequencies quick and error-free.',
        ],
        keyPoints: [
          'Sum of all frequencies in a table must equal the total number of observations.',
          'Arranging numerical data in ascending or descending order immediately reveals the minimum and maximum values.',
        ],
        examples: [
          {
            id: 'c6-m4-ex1',
            difficulty: 'Easy',
            question: 'If a category has 3 complete tally bundles of five and 4 single vertical strokes, what is its frequency?',
            steps: [
              'Each complete tally bundle represents 5 observations: 3 × 5 = 15.',
              'Add the 4 remaining single strokes: 15 + 4 = 19.',
            ],
            finalAnswer: '19',
          },
        ],
      },
      {
        id: 'c6-m4-t2',
        title: '4.2 Pictographs and Bar Graphs',
        explanation: [
          'A Pictograph represents data through pictures of objects. Choosing a Scale (e.g., 1 symbol = 10 students) allows large numbers to be shown compactly. Half a symbol represents half the scale value (e.g., 5 students).',
          'A Bar Graph uses bars of uniform width drawn horizontally or vertically with equal spacing between them. The length or height of each bar represents the frequency according to a chosen unit scale (e.g., 1 unit length = 50 books).',
        ],
        keyPoints: [
          'The numeric scale on a bar graph MUST start at 0 and increase in equal intervals (e.g., 0, 10, 20, 30...).',
          'Width of every bar and gap between consecutive bars must be uniform.',
        ],
        examples: [
          {
            id: 'c6-m4-ex2',
            difficulty: 'Medium',
            question: 'In a bar graph, 1 unit length represents 25 trees. How many units tall should the bar for 375 trees be?',
            steps: [
              'Divide the total frequency by the scale value per unit length.',
              'Height of bar = 375 ÷ 25 = 15 units.',
            ],
            finalAnswer: '15 units',
          },
        ],
      },
    ],
    definitions: [
      { term: 'Data', meaning: 'Facts, numbers, measurements, or observations collected for reference or analysis.' },
      { term: 'Frequency', meaning: 'The number of times a particular value or category appears in the dataset.' },
      { term: 'Pictograph', meaning: 'A visual representation of data using symbols or icons where each symbol stands for a fixed quantity.' },
      { term: 'Bar Graph', meaning: 'A chart using rectangular bars of uniform width whose lengths are proportional to the values they represent.' },
    ],
    formulas: [
      { name: 'Bar Length / Height Formula', expression: 'Bar Height (in units) = Data Value ÷ Scale per 1 Unit', symbols: 'Scale = quantity represented by 1 unit division on the axis' },
    ],
    commonMistakes: [
      'Drawing five vertical lines (|||||) instead of four vertical lines and one diagonal slash for a tally bundle of 5.',
      'Starting the bar graph numeric axis at a non-zero number or using unequal jumps (like 0, 5, 10, 25, 50) which distorts bar heights.',
    ],
    summary:
      'Chapter 4 equips students to collect, organize, present, and interpret data accurately using frequency tables, scaled pictographs, and uniform bar graphs.',
    quickRevision: [
      'Tally bundle = 4 vertical strokes + 1 diagonal stroke = 5.',
      'Pictograph always needs a Key/Scale (e.g., 1 star = 10 items).',
      'Bar graph axes must start at 0 with equal spacing and uniform bar widths.',
    ],
    practiceQuestions: [
      {
        id: 'c6-m4-pq1',
        question: 'In a pictograph where 1 full icon = 20 bicycles, how many bicycles do 4 full icons and 1 half icon represent?',
        answer: '90 bicycles',
        explanation: '(4 × 20) + (0.5 × 20) = 80 + 10 = 90 bicycles.',
      },
    ],
  },
  {
    id: 'c6-math-ch5',
    classNum: 6,
    subjectId: 'mathematics',
    bookTitle: 'Ganita Prakash (NCERT 2024–25 Edition)',
    chapterNumber: 5,
    title: 'Prime Time',
    edition: 'NCERT 2024–25 (Ganita Prakash)',
    sourceUrl: 'https://ncert.nic.in/textbook.php?fegp1=5-10',
    verificationDate: '2025-04-01',
    status: 'Verified',
    overview:
      'Prime Time explores factors, multiples, prime and composite numbers, the Sieve of Eratosthenes, twin primes, co-prime numbers, prime factorisation (fundamental building blocks of numbers), and divisibility tests for 2, 3, 4, 5, 6, 8, 9, 10, and 11.',
    learningObjectives: [
      'Find all factors and common multiples of given whole numbers.',
      'Distinguish prime numbers, composite numbers, twin primes, and co-prime pairs.',
      'Construct prime factorisation trees and use prime factors to check divisibility and co-primality.',
      'Apply quick divisibility tests for 2, 4, 5, 8, 10 (and 3, 9) without performing long division.',
    ],
    topics: [
      {
        id: 'c6-m5-t1',
        title: '5.1 Common Multiples, Common Factors & Prime Numbers',
        explanation: [
          'A Factor of a number divides it exactly with zero remainder. Every number has 1 and itself as factors. A Multiple of a number is obtained by multiplying it by 1, 2, 3, ...',
          'A Prime Number is a whole number greater than 1 that has EXACTLY two factors: 1 and the number itself (e.g., 2, 3, 5, 7, 11, 13, 17, 19, 23, 29, ...).',
          'A Composite Number is a whole number greater than 1 that has more than two factors (e.g., 4, 6, 8, 9, 10, 12, ...). The number 1 is neither prime nor composite!',
        ],
        keyPoints: [
          '2 is the smallest prime number and the ONLY even prime number.',
          'There are exactly 25 prime numbers between 1 and 100.',
          'Twin Primes are pairs of primes that differ by 2 (e.g., (3, 5), (5, 7), (11, 13), (17, 19), (29, 31)).',
          'Two numbers are Co-prime if they have no common factor other than 1 (e.g., 8 and 15 are co-prime even though neither is prime).',
        ],
        examples: [
          {
            id: 'c6-m5-ex1',
            difficulty: 'Easy',
            question: 'Are 14 and 25 co-prime numbers?',
            steps: [
              'List factors of 14: 1, 2, 7, 14.',
              'List factors of 25: 1, 5, 25.',
              'Common factors of 14 and 25: only 1.',
              'Since their only common factor is 1, they are co-prime.',
            ],
            finalAnswer: 'Yes, 14 and 25 are co-prime.',
          },
        ],
      },
      {
        id: 'c6-m5-t2',
        title: '5.2 Prime Factorisation & Divisibility Tests',
        explanation: [
          'Every composite number can be written uniquely as a product of prime numbers (ignoring the order in which the primes are multiplied). This is called its Prime Factorisation.',
          'If a number is divisible by two co-prime numbers a and b, then it is also divisible by their product a × b.',
          'Divisibility shortcuts: Divisible by 2 if last digit is 0, 2, 4, 6, 8; by 5 if last digit is 0 or 5; by 10 if last digit is 0; by 4 if the number formed by its last two digits is divisible by 4; by 8 if the number formed by its last three digits is divisible by 8.',
        ],
        keyPoints: [
          'Prime factorisation of 72 = 2 × 2 × 2 × 3 × 3.',
          'To check if A divides B using prime factorisation: every prime factor of A must appear in B at least as many times as it appears in A.',
        ],
        examples: [
          {
            id: 'c6-m5-ex2',
            difficulty: 'Medium',
            question: 'Find the prime factorisation of 180 and determine how many zeros are at the end of 2 × 2 × 3 × 5 × 5.',
            steps: [
              'For 180: 180 = 18 × 10 = (2 × 3 × 3) × (2 × 5) = 2 × 2 × 3 × 3 × 5.',
              'For 2 × 2 × 3 × 5 × 5: Each pair of (2 × 5) makes 10.',
              'We have two 2s and two 5s, so (2 × 5) × (2 × 5) × 3 = 10 × 10 × 3 = 300, which ends in 2 zeros.',
            ],
            finalAnswer: 'Prime factorisation of 180 = 2 × 2 × 3 × 3 × 5; 300 ends with 2 zeros.',
          },
        ],
      },
    ],
    definitions: [
      { term: 'Prime Number', meaning: 'A number greater than 1 having exactly two factors: 1 and itself.' },
      { term: 'Composite Number', meaning: 'A number greater than 1 having three or more distinct factors.' },
      { term: 'Co-prime Numbers', meaning: 'A pair of numbers whose only common factor is 1.' },
      { term: 'Twin Primes', meaning: 'A pair of prime numbers that have a difference of 2 (such as 11 and 13).' },
      { term: 'Prime Factorisation', meaning: 'Expressing a number completely as a product of prime numbers.' },
    ],
    formulas: [
      { name: 'Divisibility by 4 Rule', expression: 'Last 2 digits divisible by 4 (since 100 = 4 × 25)', symbols: 'Applies to any integer with ≥ 2 digits' },
      { name: 'Divisibility by 8 Rule', expression: 'Last 3 digits divisible by 8 (since 1000 = 8 × 125)', symbols: 'Applies to any integer with ≥ 3 digits' },
    ],
    commonMistakes: [
      'Treating 1 as a prime number (1 has only ONE factor, so it is neither prime nor composite).',
      'Assuming all odd numbers are prime (e.g., 9, 15, 21, 25, 27, 91 = 7 × 13 are odd composite numbers).',
      'Saying a number divisible by 4 and 6 must be divisible by 24 (False! 12 is divisible by 4 and 6, not 24, because 4 and 6 are NOT co-prime).',
    ],
    tables: [
      {
        title: 'Summary of Divisibility Rules',
        headers: ['Divisor', 'Test Condition', 'Example'],
        rows: [
          ['2', 'Units digit is 0, 2, 4, 6, or 8', '458 is divisible by 2'],
          ['3', 'Sum of all digits is a multiple of 3', '543 -> 5+4+3 = 12 (divisible by 3)'],
          ['4', 'Number formed by last 2 digits is divisible by 4', '7,324 -> 24 ÷ 4 = 6 (Yes)'],
          ['5', 'Units digit is 0 or 5', '895 and 120 (Yes)'],
          ['8', 'Number formed by last 3 digits is divisible by 8', '9,104 -> 104 ÷ 8 = 13 (Yes)'],
          ['9', 'Sum of all digits is a multiple of 9', '4,725 -> 4+7+2+5 = 18 (Yes)'],
          ['10', 'Units digit is 0', '3,490 (Yes)'],
        ],
      },
    ],
    summary:
      'Chapter 5 reveals prime numbers as the fundamental multiplicative building blocks of all whole numbers, introducing the Sieve of Eratosthenes, co-primes, prime factorisation, and rapid divisibility tests.',
    quickRevision: [
      '1 is neither prime nor composite; 2 is the only even prime.',
      '91 is composite because 91 = 7 × 13.',
      'There are 25 primes between 1 and 100.',
      'Each (2 × 5) pair in a prime factorisation creates one trailing zero.',
    ],
    practiceQuestions: [
      {
        id: 'c6-m5-pq1',
        question: 'Find the smallest number that is divisible by 3, 4, and 5.',
        answer: '60',
        explanation: 'Since 3, 4, and 5 are pairwise co-prime, their least common multiple is 3 × 4 × 5 = 60.',
      },
    ],
  },
  {
    id: 'c6-math-ch6',
    classNum: 6,
    subjectId: 'mathematics',
    bookTitle: 'Ganita Prakash (NCERT 2024–25 Edition)',
    chapterNumber: 6,
    title: 'Perimeter and Area',
    edition: 'NCERT 2024–25 (Ganita Prakash)',
    sourceUrl: 'https://ncert.nic.in/textbook.php?fegp1=6-10',
    verificationDate: '2025-04-01',
    status: 'Verified',
    overview:
      'This chapter develops mensuration concepts for 2D plane figures: calculating the perimeter of rectangles, squares, regular polygons, and composite rectilinear shapes, and finding the area of rectangles, squares, and triangles using grid squares and formulas.',
    learningObjectives: [
      'Compute the perimeter of any closed plane figure as the total length of its outer boundary.',
      'Derive and apply formulas for the area of rectangles, squares, and triangles.',
      'Understand that shapes with the same area can have different perimeters, and shapes with the same perimeter can have different areas.',
      'Split composite L-shaped or T-shaped figures into non-overlapping rectangles to find total area.',
    ],
    topics: [
      {
        id: 'c6-m6-t1',
        title: '6.1 Perimeter of Rectangles, Squares & Regular Polygons',
        explanation: [
          'The Perimeter of any closed plane figure is the total distance around its outer boundary. Its unit is a unit of length (cm, m, km).',
          'For a rectangle with length l and breadth b, opposite sides are equal, so Perimeter = l + b + l + b = 2 × (l + b).',
          'For a regular polygon with n equal sides of length s: Perimeter = n × s (Square = 4s, Equilateral triangle = 3s, Regular hexagon = 6s).',
        ],
        keyPoints: [
          'Always convert length and breadth to the SAME unit before calculating perimeter or area.',
          'Length of one side of a square = Perimeter ÷ 4.',
        ],
        examples: [
          {
            id: 'c6-m6-ex1',
            difficulty: 'Easy',
            question: 'A rectangular park is 45 m long and 30 m wide. How much wire is needed to fence it with 3 rounds?',
            steps: [
              'Perimeter of 1 round = 2 × (length + breadth) = 2 × (45 + 30) = 2 × 75 = 150 m.',
              'Total wire for 3 rounds = 3 × 150 m = 450 m.',
            ],
            finalAnswer: '450 m',
          },
        ],
      },
      {
        id: 'c6-m6-t2',
        title: '6.2 Area of Rectangles, Squares, and Triangles',
        explanation: [
          'The Area of a closed figure is the amount of surface (region) enclosed within its boundary, measured in square units (sq cm or cm², sq m or m²).',
          'Area of a Rectangle = length × breadth (l × b). Area of a Square = side × side (s²).',
          'A diagonal divides a rectangle into two congruent right-angled triangles, so the Area of a Right Triangle is half the area of its enclosing rectangle: Area = ½ × base × height.',
        ],
        keyPoints: [
          'Cutting a corner out of a rectangle decreases its area, but often keeps its perimeter unchanged or even increases it!',
          'Among all rectangles with the same perimeter, a square encloses the largest area.',
        ],
        examples: [
          {
            id: 'c6-m6-ex2',
            difficulty: 'Medium',
            question: 'A rectangular floor of length 5 m and breadth 4 m is to be tiled with square tiles of side 50 cm. How many tiles are required?',
            steps: [
              'Convert floor dimensions to centimetres: Length = 500 cm, Breadth = 400 cm.',
              'Area of floor = 500 cm × 400 cm = 2,00,000 sq cm.',
              'Area of 1 square tile = 50 cm × 50 cm = 2,500 sq cm.',
              'Number of tiles = 2,00,000 ÷ 2,500 = 80 tiles.',
            ],
            finalAnswer: '80 tiles',
          },
        ],
      },
    ],
    definitions: [
      { term: 'Perimeter', meaning: 'The total distance along the outer boundary of a closed 2D figure.' },
      { term: 'Area', meaning: 'The measure of the two-dimensional surface region enclosed by a closed figure, expressed in square units.' },
    ],
    formulas: [
      { name: 'Perimeter of a Rectangle', expression: 'P = 2 × (l + b)', symbols: 'l = length, b = breadth' },
      { name: 'Perimeter of a Square', expression: 'P = 4 × s', symbols: 's = side length' },
      { name: 'Area of a Rectangle', expression: 'A = l × b', symbols: 'l = length, b = breadth' },
      { name: 'Area of a Square', expression: 'A = s × s = s²', symbols: 's = side length' },
      { name: 'Area of a Triangle', expression: 'A = ½ × base × height', symbols: 'Half the area of the bounding rectangle' },
    ],
    commonMistakes: [
      'Multiplying metres directly by centimetres without converting to a common unit.',
      'Adding all inner split lines when finding the perimeter of a composite L-shaped figure (perimeter includes ONLY the outer boundary!).',
      'Forgetting that 1 m² = 100 cm × 100 cm = 10,000 cm² (not 100 cm²).',
    ],
    summary:
      'Chapter 6 clarifies the distinction between boundary length (perimeter) and enclosed region (area), providing formulas and decomposition techniques for rectangles, squares, triangles, and rectilinear shapes.',
    quickRevision: [
      'Perimeter of rectangle = 2(l + b); Area = l × b.',
      'Breadth of rectangle = (Perimeter ÷ 2) - Length, or Area ÷ Length.',
      '1 m² = 10,000 cm².',
    ],
    practiceQuestions: [
      {
        id: 'c6-m6-pq1',
        question: 'Two rectangles both have an area of 24 cm². One is 6 cm × 4 cm and the other is 12 cm × 2 cm. Which one has a larger perimeter?',
        answer: 'The 12 cm × 2 cm rectangle (Perimeter = 28 cm vs 20 cm)',
        explanation: 'For 6 × 4: P = 2(6+4) = 20 cm. For 12 × 2: P = 2(12+2) = 28 cm.',
      },
    ],
  },
  {
    id: 'c6-math-ch7',
    classNum: 6,
    subjectId: 'mathematics',
    bookTitle: 'Ganita Prakash (NCERT 2024–25 Edition)',
    chapterNumber: 7,
    title: 'Fractions',
    edition: 'NCERT 2024–25 (Ganita Prakash)',
    sourceUrl: 'https://ncert.nic.in/textbook.php?fegp1=7-10',
    verificationDate: '2025-04-01',
    status: 'Verified',
    overview:
      'Fractions represent equal shares of a whole unit. This chapter covers fractional units (1/n), marking fractions on the number line, mixed numbers, equivalent fractions, simplest form, comparing fractions, and adding and subtracting fractions (including Brahmagupta’s historical method).',
    learningObjectives: [
      'Interpret a fraction a/b as a times the fractional unit 1/b and locate it on a number line.',
      'Convert between improper fractions (greater than 1) and mixed fractions.',
      'Find equivalent fractions and reduce any fraction to its lowest (simplest) form.',
      'Compare, add, and subtract unlike fractions by converting them to a common denominator.',
    ],
    topics: [
      {
        id: 'c6-m7-t1',
        title: '7.1 Fractional Units, Number Line & Mixed Fractions',
        explanation: [
          'When one whole unit is divided into n equal parts, each part is a Fractional Unit written as 1/n (read as "one-nth"). Collecting a such parts gives the fraction a/n, where a is the Numerator and n is the Denominator.',
          'On a number line, to mark 3/5, divide the unit segment between 0 and 1 into 5 equal parts; the 3rd mark from 0 is 3/5.',
          'When the numerator is larger than the denominator (e.g., 9/4), the fraction is greater than 1 and can be written as a Mixed Number consisting of a whole number part and a proper fractional part: 9/4 = 2 ¼.',
        ],
        keyPoints: [
          'Allparts must be of EQUAL size for a valid fractional representation.',
          'Mixed number a (b/c) = ((a × c) + b) / c.',
        ],
        examples: [
          {
            id: 'c6-m7-ex1',
            difficulty: 'Easy',
            question: 'Convert 19/5 into a mixed fraction, and convert 3 (4/7) into an improper fraction.',
            steps: [
              'Divide 19 by 5: Quotient = 3, Remainder = 4. So 19/5 = 3 (4/5).',
              'For 3 (4/7): Numerator = (3 × 7) + 4 = 21 + 4 = 25. So 3 (4/7) = 25/7.',
            ],
            finalAnswer: '19/5 = 3 (4/5) and 3 (4/7) = 25/7',
          },
        ],
      },
      {
        id: 'c6-m7-t2',
        title: '7.2 Equivalent Fractions, Comparison & Brahmagupta’s Addition/Subtraction',
        explanation: [
          'Equivalent Fractions represent the same length or share (e.g., 1/2 = 2/4 = 3/6 = 4/8). Multiplying or dividing BOTH numerator and denominator by the same non-zero number produces an equivalent fraction.',
          'A fraction is in Simplest Form (lowest terms) when its numerator and denominator have no common factor other than 1 (they are co-prime).',
          'In 628 CE, the Indian mathematician Brahmagupta stated the general rule for adding and subtracting fractions in his Brahmasphutasiddhanta: convert the fractions so they share the same denominator (equal fractional units), then add or subtract their numerators!',
        ],
        keyPoints: [
          'Same numerator: the fraction with the SMALLER denominator is GREATER (e.g., 1/3 > 1/5).',
          'Same denominator: the fraction with the LARGER numerator is GREATER (e.g., 4/7 > 2/7).',
        ],
        examples: [
          {
            id: 'c6-m7-ex2',
            difficulty: 'Medium',
            question: 'Add 2/3 + 3/4 and express the result as a mixed fraction.',
            steps: [
              'Find the least common multiple of denominators 3 and 4: LCM(3, 4) = 12.',
              'Convert to equivalent fractions with denominator 12: 2/3 = 8/12 and 3/4 = 9/12.',
              'Add numerators: 8/12 + 9/12 = (8 + 9)/12 = 17/12 = 1 (5/12).',
            ],
            finalAnswer: '17/12 or 1 (5/12)',
          },
        ],
      },
    ],
    definitions: [
      { term: 'Fractional Unit (Unit Fraction)', meaning: 'A fraction with numerator 1 (such as 1/2, 1/3, 1/4) representing one equal part of a whole.' },
      { term: 'Equivalent Fractions', meaning: 'Different fractions that represent the exact same value or point on the number line.' },
      { term: 'Simplest Form', meaning: 'A fraction whose numerator and denominator are co-prime (share no common factor other than 1).' },
      { term: 'Mixed Number', meaning: 'A combination of a whole number and a proper fraction (e.g., 2 ¾).' },
    ],
    formulas: [
      { name: 'Equivalent Fraction Property', expression: 'a / b = (a × k) / (b × k)', symbols: 'k ≠ 0' },
      { name: 'Brahmagupta’s Rule for Unlike Fractions', expression: 'a/b ± c/d = (ad ± bc) / bd', symbols: 'Convert to common denominator first' },
    ],
    commonMistakes: [
      'Adding numerators and denominators directly: writing 1/2 + 1/3 = 2/5 (WRONG! Always find a common denominator: 3/6 + 2/6 = 5/6).',
      'Thinking 1/8 is greater than 1/4 because 8 > 4 (dividing a roti into 8 pieces makes each piece SMALLER than dividing it into 4 pieces).',
    ],
    summary:
      'Chapter 7 grounds fractions as multiples of unit fractions 1/n on the number line and systematically builds equivalence, simplification, comparison, and Brahmagupta’s method for addition and subtraction.',
    quickRevision: [
      '1/2 > 1/3 > 1/4 > 1/5 (smaller denominator = larger unit piece).',
      'Reduce to lowest form by dividing numerator and denominator by their HCF.',
      'Always convert unlike fractions to like fractions (common denominator) before adding or subtracting.',
    ],
    practiceQuestions: [
      {
        id: 'c6-m7-pq1',
        question: 'Which is greater: 5/6 or 7/9? By how much?',
        answer: '5/6 is greater by 1/18',
        explanation: 'Common denominator of 6 and 9 is 18. 5/6 = 15/18 and 7/9 = 14/18. Difference = 15/18 - 14/18 = 1/18.',
      },
    ],
  },
  {
    id: 'c6-math-ch8',
    classNum: 6,
    subjectId: 'mathematics',
    bookTitle: 'Ganita Prakash (NCERT 2024–25 Edition)',
    chapterNumber: 8,
    title: 'Playing with Constructions',
    edition: 'NCERT 2024–25 (Ganita Prakash)',
    sourceUrl: 'https://ncert.nic.in/textbook.php?fegp1=8-10',
    verificationDate: '2025-04-01',
    status: 'Verified',
    overview:
      'Playing with Constructions introduces geometric drawing tools—ruler, compass, and protractor—to construct circles of given radii, wavy curves, squares, rectangles, tilted squares, and equidistant points (such as locating the third vertex of a figure using intersecting arcs).',
    learningObjectives: [
      'Use a pair of compasses smoothly to draw circles, arcs, and transfer lengths without measuring repeatedly.',
      'Understand that every point on a circle is at a fixed distance (radius) from its center.',
      'Construct squares and rectangles accurately given side lengths, or a side and a diagonal.',
      'Locate points at given distances from two endpoints by intersecting compass arcs.',
    ],
    topics: [
      {
        id: 'c6-m8-t1',
        title: '8.1 Circles, Radius, and Compass Arcs',
        explanation: [
          'A Circle is the collection of all points in a plane that are at a fixed distance from a fixed central point. The fixed point is the Centre, and the fixed distance is the Radius (r).',
          'A pair of compasses is not just for drawing full circles—it is the most accurate tool for marking a point at a required distance from a given point.',
          'Wavy designs, arches, and floral patterns are created by combining semicircular or quarter-circular arcs with alternating centers along a line.',
        ],
        keyPoints: [
          'Diameter of a circle = 2 × Radius.',
          'All radii of the same circle have equal length.',
        ],
        examples: [
          {
            id: 'c6-m8-ex1',
            difficulty: 'Easy',
            question: 'If two circles with centres A and B have radii 4 cm and 3 cm and touch each other externally at point P on segment AB, what is the length of AB?',
            steps: [
              'Point P lies on the straight line segment joining centres A and B.',
              'Distance AP = radius of first circle = 4 cm; Distance PB = radius of second circle = 3 cm.',
              'Total distance AB = AP + PB = 4 cm + 3 cm = 7 cm.',
            ],
            finalAnswer: '7 cm',
          },
        ],
      },
      {
        id: 'c6-m8-t2',
        title: '8.2 Constructing Squares, Rectangles & Equidistant Points',
        explanation: [
          'Properties of a Rectangle: opposite sides are equal in length, and all four interior angles are 90°. Also, the two diagonals of a rectangle are always equal in length!',
          'Properties of a Square: all four sides are equal in length, all four angles are 90°, and both diagonals are equal.',
          'To locate a point A that is 5 cm from both B and C (forming an equilateral/isosceles triangle): open the compass to 5 cm, draw an arc centered at B and another arc centered at C. Their intersection point is A!',
        ],
        keyPoints: [
          'Intersecting two arcs from two endpoints uniquely fixes the third vertex of a triangle on a given side of the base.',
          'To construct a rectangle when one side (say 5 cm) and the diagonal (say 7 cm) are given: draw base AB = 5 cm, erect a perpendicular line at B, and cut an arc of radius 7 cm from A to intersect the perpendicular at C.',
        ],
      },
    ],
    definitions: [
      { term: 'Circle', meaning: 'The path of all points in a plane that lie at a constant distance (radius) from a fixed point (centre).' },
      { term: 'Radius', meaning: 'The distance from the centre of a circle to any point on the circle.' },
      { term: 'Diagonal of a Quadrilateral', meaning: 'A line segment joining two opposite (non-adjacent) vertices of a 4-sided polygon.' },
    ],
    formulas: [
      { name: 'Diameter-Radius Relation', expression: 'd = 2r', symbols: 'd = diameter, r = radius' },
    ],
    commonMistakes: [
      'Allowing the compass hinge to slip while transferring a radius between two arcs.',
      'Assuming a 4-sided shape with 4 equal sides is always a square without checking that its corners are 90° (otherwise it is a rhombus).',
    ],
    summary:
      'Chapter 8 blends hands-on geometric art with deductive reasoning, showing how compasses and rulers construct exact circles, rectangles, squares, and equidistant intersections.',
    quickRevision: [
      'Every point on an arc of radius R centered at P is exactly R units away from P.',
      'Diagonals of any rectangle (and square) are equal in length.',
      'Use a protractor or set-square to construct accurate 90° perpendiculars for squares and rectangles.',
    ],
    practiceQuestions: [
      {
        id: 'c6-m8-pq1',
        question: 'In rectangle PQRS, if diagonal PR = 10 cm, what is the length of the other diagonal QS?',
        answer: '10 cm',
        explanation: 'The diagonals of a rectangle are always equal in length, so QS = PR = 10 cm.',
      },
    ],
  },
  {
    id: 'c6-math-ch9',
    classNum: 6,
    subjectId: 'mathematics',
    bookTitle: 'Ganita Prakash (NCERT 2024–25 Edition)',
    chapterNumber: 9,
    title: 'Symmetry',
    edition: 'NCERT 2024–25 (Ganita Prakash)',
    sourceUrl: 'https://ncert.nic.in/textbook.php?fegp1=9-10',
    verificationDate: '2025-04-01',
    status: 'Verified',
    overview:
      'Symmetry brings balance and harmony to nature, architecture, and geometry. This chapter investigates line (reflection) symmetry, paper folding and punching puzzles, completing symmetric figures on grids, and rotational symmetry (angles of symmetry and order of symmetry).',
    learningObjectives: [
      'Identify all lines of symmetry (axes of reflection) in 2D shapes, letters, and patterns.',
      'Complete a figure given half of it across one or two perpendicular lines of symmetry.',
      'Determine whether a figure has rotational symmetry and find its smallest angle of symmetry and order of symmetry.',
      'Discover how every angle of rotational symmetry is a multiple of the smallest angle of symmetry and divides 360°.',
    ],
    topics: [
      {
        id: 'c6-m9-t1',
        title: '9.1 Line of Symmetry (Reflection Symmetry)',
        explanation: [
          'A figure has Line Symmetry if a line can be drawn through it so that folding the figure along that line makes the two halves coincide (match) completely.',
          'The fold line is called the Line of Symmetry (or Axis of Symmetry). The two halves are mirror images of each other.',
          'A square has 4 lines of symmetry (2 joining midpoints of opposite sides, and 2 along the diagonals). A rectangle (that is not a square) has ONLY 2 lines of symmetry (its diagonals are NOT lines of symmetry because folding along a diagonal does not make the corners coincide!).',
        ],
        keyPoints: [
          'A regular polygon with n sides has exactly n lines of symmetry.',
          'A circle has infinitely many lines of symmetry (every diameter is a line of symmetry).',
        ],
        examples: [
          {
            id: 'c6-m9-ex1',
            difficulty: 'Easy',
            question: 'How many lines of symmetry does an equilateral triangle have, and how many does a scalene triangle have?',
            steps: [
              'An equilateral triangle has 3 equal sides and 3 equal angles -> 3 lines of symmetry.',
              'A scalene triangle has all 3 sides of different lengths -> 0 lines of symmetry.',
            ],
            finalAnswer: 'Equilateral triangle: 3; Scalene triangle: 0.',
          },
        ],
      },
      {
        id: 'c6-m9-t2',
        title: '9.2 Rotational Symmetry',
        explanation: [
          'A figure has Rotational Symmetry if, when rotated around a central fixed point (Centre of Rotation) by an angle less than 360°, it looks exactly the same as its starting position.',
          'The smallest angle of turn for which the figure overlaps itself is the Smallest Angle of Symmetry (θ). All other angles of rotational symmetry are multiples of θ: θ, 2θ, 3θ, ..., 360°.',
          'The number of times a figure coincides with itself in one full 360° turn is its Order of Rotational Symmetry = 360° ÷ θ.',
        ],
        keyPoints: [
          'Every figure matches itself after a full 360° turn, so we say a figure has rotational symmetry ONLY if its smallest angle of symmetry is less than 360° (order ≥ 2).',
          'A regular n-gon has rotational symmetry of order n, with smallest angle 360° ÷ n.',
        ],
        examples: [
          {
            id: 'c6-m9-ex2',
            difficulty: 'Medium',
            question: 'Find all angles of rotational symmetry for a regular pentagon and a regular hexagon.',
            steps: [
              'Regular pentagon (5 equal sides): smallest angle = 360° ÷ 5 = 72°. Multiples up to 360°: 72°, 144°, 216°, 288°, 360°.',
              'Regular hexagon (6 equal sides): smallest angle = 360° ÷ 6 = 60°. Multiples up to 360°: 60°, 120°, 180°, 240°, 300°, 360°.',
            ],
            finalAnswer: 'Pentagon: 72°, 144°, 216°, 288°, 360°; Hexagon: 60°, 120°, 180°, 240°, 300°, 360°.',
          },
        ],
      },
    ],
    definitions: [
      { term: 'Line of Symmetry', meaning: 'A line that divides a figure into two identical mirror-image halves that coincide when folded along the line.' },
      { term: 'Rotational Symmetry', meaning: 'The property of a shape that looks identical to its original orientation after a partial rotation (< 360°) around a central point.' },
      { term: 'Angle of Symmetry', meaning: 'Any angle of rotation (up to 360°) through which a figure can be turned around its centre to coincide with itself.' },
    ],
    formulas: [
      { name: 'Smallest Angle of Rotational Symmetry (Regular n-gon)', expression: 'θ = 360° ÷ n', symbols: 'n = number of equal sides / order of symmetry' },
      { name: 'Order of Rotational Symmetry', expression: 'Order = 360° ÷ (Smallest Angle of Symmetry)', symbols: 'Must be a whole number ≥ 2 for rotational symmetry' },
    ],
    commonMistakes: [
      'Claiming a rectangle has 4 lines of symmetry (a non-square rectangle has only 2; its diagonals do not reflect the sides onto each other).',
      'Thinking a figure with rotational symmetry (like a 3-blade pinwheel or the letter Z) must also have line symmetry (Z has rotational symmetry of 180°, but 0 lines of symmetry!).',
    ],
    tables: [
      {
        title: 'Symmetry Properties of Common Shapes',
        headers: ['Shape', 'Lines of Symmetry', 'Smallest Rotational Angle', 'Rotational Order'],
        rows: [
          ['Scalene Triangle', '0', '360° (No rotational symmetry)', '1'],
          ['Isosceles Triangle (not equilateral)', '1', '360° (No rotational symmetry)', '1'],
          ['Equilateral Triangle', '3', '120°', '3'],
          ['Rectangle (non-square)', '2', '180°', '2'],
          ['Square', '4', '90°', '4'],
          ['Regular Hexagon', '6', '60°', '6'],
          ['Circle', 'Infinite', 'Any angle > 0°', 'Infinite'],
        ],
      },
    ],
    summary:
      'Chapter 9 explores both reflection (line) symmetry and rotational symmetry, establishing exact relationships between regular polygons, mirror folds, and factors of 360°.',
    quickRevision: [
      'Regular n-sided polygon has n lines of symmetry and rotational symmetry of order n.',
      'Smallest angle of rotational symmetry must divide 360° exactly.',
      'A rectangle has 2 lines of symmetry and rotational symmetry at 180° and 360°.',
    ],
    practiceQuestions: [
      {
        id: 'c6-m9-pq1',
        question: 'Can a figure have 50° as its smallest angle of rotational symmetry? Why or why not?',
        answer: 'No, because 360 is not divisible by 50.',
        explanation: 'Repeated turns of the smallest angle must land exactly on 360°. Since 360 ÷ 50 = 7.2 (not a whole number), 50° cannot be the smallest angle of rotational symmetry.',
      },
    ],
  },
  {
    id: 'c6-math-ch10',
    classNum: 6,
    subjectId: 'mathematics',
    bookTitle: 'Ganita Prakash (NCERT 2024–25 Edition)',
    chapterNumber: 10,
    title: 'The Other Side of Zero',
    edition: 'NCERT 2024–25 (Ganita Prakash)',
    sourceUrl: 'https://ncert.nic.in/textbook.php?fegp1=10-10',
    verificationDate: '2025-04-01',
    status: 'Verified',
    overview:
      'The Other Side of Zero extends whole numbers to the complete set of Integers (..., -3, -2, -1, 0, +1, +2, +3, ...). Using Bela’s Building of Fun (elevator floors above and below ground), token models (+1 and -1 zero pairs), bank credits/debits, temperatures, and altitudes, students master comparing, adding, and subtracting integers—including Brahmagupta’s historic rules for zero and negative numbers.',
    learningObjectives: [
      'Understand positive and negative numbers as opposites relative to a reference zero point (ground floor, sea level, 0°C).',
      'Locate and compare integers on a horizontal or vertical number line.',
      'Add and subtract positive and negative integers using the elevator movement model and the (+ / -) token zero-pair model.',
      'State and apply Brahmagupta’s rules of integer arithmetic from 628 CE.',
    ],
    topics: [
      {
        id: 'c6-m10-t1',
        title: '10.1 Bela’s Building of Fun, Number Line & Comparing Integers',
        explanation: [
          'Imagine an elevator in a building where the Ground Floor is 0, floors above ground are +1, +2, +3, ... and basement floors below ground are -1, -2, -3, ...',
          'Together, the positive numbers (+1, +2, +3, ...), negative numbers (-1, -2, -3, ...), and zero (0) form the collection of Integers.',
          'On a horizontal number line, numbers increase as we move to the RIGHT and decrease as we move to the LEFT. Therefore, -2 > -5 (just as Floor -2 is higher than Floor -5, and -2°C is warmer than -5°C).',
        ],
        keyPoints: [
          'Zero (0) is neither positive nor negative.',
          'Every positive integer is greater than 0, and 0 is greater than every negative integer.',
          'The Additive Inverse (opposite) of +a is -a, and their sum is always 0: (+a) + (-a) = 0.',
        ],
        examples: [
          {
            id: 'c6-m10-ex1',
            difficulty: 'Easy',
            question: 'You start on Floor +2 in Bela’s building and press -5 in the elevator. Which floor do you reach?',
            steps: [
              'Target floor = Starting floor + Movement.',
              'Start at +2 and move 5 floors down: (+2) + (-5) = -3.',
            ],
            finalAnswer: 'Floor -3',
          },
        ],
      },
      {
        id: 'c6-m10-t2',
        title: '10.2 Token Model, Subtraction & Brahmagupta’s Rules (628 CE)',
        explanation: [
          'In the Token Model, one positive token (+) and one negative token (-) form a "Zero Pair" because (+1) + (-1) = 0. You can add or remove zero pairs without changing the total value.',
          'Subtracting an integer is the same as ADDING its inverse (opposite): a - b = a + (-b). In particular, subtracting a negative number increases the value: a - (-b) = a + b!',
          'In 628 CE, Brahmagupta gave the world’s first complete rules for positive numbers (fortunes), negative numbers (debts), and zero in Brahmasphutasiddhanta: the sum of two debts is a debt; the sum of a fortune and a debt of equal value is zero.',
        ],
        keyPoints: [
          '(+a) + (+b) = +(a + b)',
          '(-a) + (-b) = -(a + b)',
          'a - (-b) = a + (+b)',
        ],
        examples: [
          {
            id: 'c6-m10-ex2',
            difficulty: 'Medium',
            question: 'Evaluate: (i) (-12) + (+7) and (ii) (-4) - (-9).',
            steps: [
              'For (i) (-12) + (+7): 7 positive tokens cancel 7 negative tokens into zero pairs, leaving 5 negative tokens = -5.',
              'For (ii) (-4) - (-9): Subtracting -9 is the same as adding its inverse +9.',
              '(-4) + (+9) = +5.',
            ],
            finalAnswer: '(i) -5 and (ii) +5',
          },
        ],
      },
    ],
    definitions: [
      { term: 'Integers', meaning: 'The complete set of numbers comprising positive whole numbers (+1, +2, ...), negative whole numbers (-1, -2, ...), and zero (0).' },
      { term: 'Additive Inverse', meaning: 'The opposite of a number on the other side of zero at the same distance; the sum of a number and its additive inverse is always 0.' },
      { term: 'Zero Pair', meaning: 'A pair consisting of one positive (+1) and one negative (-1) unit whose combined value is 0.' },
    ],
    formulas: [
      { name: 'Elevator Target Floor Equation', expression: 'Starting Floor + Movement = Target Floor', symbols: 'Movement = Target Floor - Starting Floor' },
      { name: 'Subtraction via Additive Inverse', expression: 'a - b = a + (-b)  and  a - (-b) = a + b', symbols: 'a, b are any integers' },
    ],
    commonMistakes: [
      'Thinking -8 is greater than -3 because 8 > 3 (on the number line, -8 lies to the left of -3, so -8 < -3).',
      'Forgetting to change subtraction of a negative into addition: writing 5 - (-3) = 2 instead of 5 + 3 = 8.',
    ],
    summary:
      'Chapter 10 completes Class 6 Ganita Prakash by introducing negative numbers and integers through intuitive floor/elevator and token models, rooted in Brahmagupta’s foundational laws of zero and negative numbers.',
    quickRevision: [
      'Numbers increase to the right on the number line: ... < -3 < -2 < -1 < 0 < +1 < +2 < ...',
      '-1 is the largest negative integer.',
      'Subtracting a number = Adding its additive inverse: a - (-b) = a + b.',
    ],
    practiceQuestions: [
      {
        id: 'c6-m10-pq1',
        question: 'The temperature in Leh at midnight was -7°C and rose to +4°C by noon. By how many degrees did the temperature rise?',
        answer: '+11°C',
        explanation: 'Change in temperature = Final - Initial = (+4) - (-7) = 4 + 7 = +11°C.',
      },
    ],
  },

  // =========================================================================
  // CLASS 6 SCIENCE — CURIOSITY (NCERT 2024–25)
  // =========================================================================
  {
    id: 'c6-sci-ch1',
    classNum: 6,
    subjectId: 'science',
    bookTitle: 'Curiosity — Textbook of Science for Grade 6 (NCERT 2024–25)',
    chapterNumber: 1,
    title: 'Mindful Eating: A Path to a Healthy Body',
    edition: 'NCERT 2024–25 (Curiosity)',
    sourceUrl: 'https://ncert.nic.in/textbook.php',
    verificationDate: '2025-04-01',
    status: 'Verified',
    overview:
      'Explores regional diversity of food across India, major nutrients (carbohydrates, proteins, fats, vitamins, minerals), dietary fibres and water, biochemical tests for starch, fats, and proteins, balanced diet, deficiency diseases, and food miles.',
    learningObjectives: [
      'Identify the major nutrients in food and their physiological functions in the human body.',
      'Perform simple laboratory tests for starch (iodine test), proteins (copper sulphate + caustic soda), and fats (oily patch test).',
      'Understand deficiency diseases caused by lack of specific vitamins or minerals.',
      'Recognize the importance of millets (Shree Anna), balanced diets, and reducing food wastage.',
    ],
    topics: [
      {
        id: 'c6-s1-t1',
        title: '1.1 Components of Food & Biochemical Tests',
        explanation: [
          'Carbohydrates and Fats mainly provide energy to our body (Energy-giving foods). Fats give more energy than the same weight of carbohydrates.',
          'Proteins are needed for growth and repair of body tissues (Body-building foods).',
          'Vitamins and Minerals protect our body against diseases and keep eyes, bones, teeth, and gums healthy (Protective foods). Roughage (dietary fibre) helps our body get rid of undigested food.',
        ],
        keyPoints: [
          'Iodine Test for Starch: A few drops of dilute iodine solution turn starch-rich food blue-black.',
          'Protein Test: Mashed food + water + 2 drops copper sulphate (CuSO₄) + 10 drops caustic soda (NaOH) turns violet.',
          'Fat Test: Rubbing food on clean paper leaves a translucent oily patch.',
        ],
      },
    ],
    definitions: [
      { term: 'Balanced Diet', meaning: 'A diet containing all essential nutrients, roughage, and water in the right quantities needed for good health.' },
      { term: 'Fortification', meaning: 'Adding essential micronutrients (such as iodine in salt or iron/folic acid in flour) to staple foods during processing.' },
      { term: 'Millets (Shree Anna)', meaning: 'Nutrient-rich small-seeded native grains such as Jowar, Bajra, and Ragi rich in iron, calcium, and fibre.' },
    ],
    formulas: [
      { name: 'Starch Indicator Reaction', expression: 'Starch + Dilute Iodine (I₂) → Blue-Black Complex', symbols: 'Positive test for complex carbohydrate' },
    ],
    commonMistakes: [
      'Thinking a balanced diet is identical for everyone—nutrient requirements depend on age, physical activity level, and health condition.',
    ],
    tables: [
      {
        title: 'Key Vitamin & Mineral Deficiency Diseases',
        headers: ['Nutrient', 'Deficiency Disease / Disorder', 'Main Symptoms'],
        rows: [
          ['Vitamin A', 'Loss of vision (Night Blindness)', 'Poor vision in dim light'],
          ['Vitamin B₁', 'Beriberi', 'Weak muscles and very little energy to work'],
          ['Vitamin C', 'Scurvy', 'Bleeding gums, wounds take longer to heal'],
          ['Vitamin D', 'Rickets', 'Bones become soft and bent'],
          ['Calcium', 'Bone and tooth decay', 'Weak bones, tooth decay'],
          ['Iodine', 'Goitre', 'Glands in the neck appear swollen'],
          ['Iron', 'Anaemia', 'Weakness, pale skin, fatigue'],
        ],
      },
    ],
    summary:
      'A healthy body requires a balanced diet combining carbohydrates, fats, proteins, vitamins, minerals, dietary fibre, and water, tested experimentally and supported by local seasonal foods and millets.',
    quickRevision: [
      'Starch + Iodine -> Blue-black.',
      'Protein + CuSO₄ + NaOH -> Violet.',
      'Vitamin C -> Scurvy; Vitamin D -> Rickets; Iron -> Anaemia; Iodine -> Goitre.',
    ],
    practiceQuestions: [
      {
        id: 'c6-s1-pq1',
        question: 'Which vitamin is synthesized by our body in the presence of sunlight, and what disorder results from its deficiency?',
        answer: 'Vitamin D; Rickets',
        explanation: 'Human skin synthesizes Vitamin D in sunlight, which helps the body absorb calcium for strong bones.',
      },
    ],
  },
  {
    id: 'c6-sst-ch1',
    classNum: 6,
    subjectId: 'social-science',
    bookTitle: 'Exploring Society: India and Beyond (NCERT 2024–25)',
    chapterNumber: 1,
    title: 'Locating Places on the Earth',
    edition: 'NCERT 2024–25',
    sourceUrl: 'https://ncert.nic.in/textbook.php',
    verificationDate: '2025-04-01',
    status: 'Verified',
    overview:
      'Introduces maps (physical, political, thematic), map scale, cardinal directions, globes, parallels of latitude, meridians of longitude, the Prime Meridian, Indian Standard Time (IST at 82°30′E), and time zones.',
    learningObjectives: [
      'Interpret map components: distance (scale), direction (cardinal & intermediate points), and conventional symbols.',
      'Locate coordinates on the globe using parallels of latitude and meridians of longitude.',
      'Calculate local time differences using the rule that Earth rotates 360° in 24 hours (15° per hour or 4 minutes per 1°).',
    ],
    topics: [
      {
        id: 'c6-ss1-t1',
        title: '1.1 Latitudes, Longitudes & Indian Standard Time (IST)',
        explanation: [
          'The Equator (0° latitude) divides the Earth into the Northern and Southern Hemispheres. Important parallels include the Tropic of Cancer (23.5°N) and Tropic of Capricorn (23.5°S).',
          'Meridians of Longitude run from the North Pole to the South Pole. The Prime Meridian (0° at Greenwich) divides the Earth into Eastern and Western Hemispheres.',
          'Indian Standard Time (IST) is based on the meridian 82°30′E (82.5°E), which is 5 hours and 30 minutes ahead of Greenwich Mean Time (GMT + 5:30).',
        ],
        keyPoints: [
          'Earth rotates 15° of longitude every 1 hour (or 1° every 4 minutes).',
          'Places East of Greenwich are ahead in time; places West are behind.',
        ],
      },
    ],
    definitions: [
      { term: 'Latitude', meaning: 'Angular distance of a point north or south of the Equator, measured in degrees from 0° to 90°.' },
      { term: 'Longitude', meaning: 'Angular distance of a point east or west of the Prime Meridian, measured from 0° to 180°.' },
    ],
    formulas: [
      { name: 'Longitude-Time Conversion', expression: '15° longitude = 60 minutes (1° = 4 minutes)', symbols: '360° ÷ 24 hours = 15°/hour' },
    ],
    commonMistakes: [
      'Subtracting time when moving East instead of adding time.',
    ],
    summary:
      'Coordinates of latitude and longitude form a global grid that pinpoints any location on Earth and determines standard time zones.',
    quickRevision: [
      'IST meridian = 82°30′E (GMT + 5 hours 30 minutes).',
      'Ancient Indian astronomers used the Ujjayini (Ujjain) meridian as their prime meridian (Madhya Rekha).',
    ],
    practiceQuestions: [
      {
        id: 'c6-ss1-pq1',
        question: 'If it is 12:00 noon at Greenwich (0°), what is the Indian Standard Time (82.5°E)?',
        answer: '5:30 PM',
        explanation: '82.5 × 4 minutes = 330 minutes = 5 hours 30 minutes ahead of 12:00 noon -> 5:30 PM.',
      },
    ],
  },
  {
    id: 'c6-eng-ch1',
    classNum: 6,
    subjectId: 'english',
    bookTitle: 'Poorvi — English Textbook for Grade 6 (NCERT 2024–25)',
    chapterNumber: 1,
    title: 'A Bottle of Dew (Unit 1: Fables and Folk Tales)',
    edition: 'NCERT 2024–25 (Poorvi)',
    sourceUrl: 'https://ncert.nic.in/textbook.php',
    verificationDate: '2025-04-01',
    status: 'Verified',
    overview:
      'A classic Indian folk tale retold by Sudha Murty about Rama Natha, who searches for a magic potion to turn objects into gold, and the wise sage Mahipati, who teaches him that real wealth comes from patient hard work and diligence.',
    learningObjectives: [
      'Analyze character transformation and moral themes in Indian folk literature.',
      'Master vocabulary in context (barren, chant, diligence, tend, cheated) and grammar (homophones, adverbs of manner).',
      'Write structured paragraph responses and formal notice/diary entries.',
    ],
    topics: [
      {
        id: 'c6-en1-t1',
        title: '1.1 Theme, Summary & Character Analysis',
        explanation: [
          'Rama Natha inherited large tracts of land from his father but neglected them, spending money on people who promised a magic potion that turns any object into gold.',
          'Sage Mahipati told him to plant banana saplings, water them with his own hands, and collect 5 litres of morning dew from the leaves over the years.',
          'Meanwhile, his wife Madhumati sold the abundant banana harvests in the market. After six years, when the potion did not turn copper to gold, Madhumati showed him the stack of gold coins earned from selling the bananas—proving that hard work is the true magic potion.',
        ],
        keyPoints: [
          'Central Moral: There is no shortcut to success; sustained effort and honest labour create lasting prosperity.',
        ],
      },
    ],
    definitions: [
      { term: 'Barren Land', meaning: 'Land that is currently unproductive or uncultivated.' },
      { term: 'Sage', meaning: 'A profoundly wise and respected spiritual teacher.' },
    ],
    formulas: [],
    commonMistakes: [
      'Confusing homophones like "dew" (moisture drops) and "due" (expected or owed).',
    ],
    summary:
      'Through Sage Mahipati’s clever task, Rama Natha transforms from an idle dreamer chasing magic into a hardworking farmer who earns true wealth.',
    quickRevision: [
      'Author: Sudha Murty.',
      'Protagonist: Rama Natha; Wife: Madhumati; Wise Sage: Mahipati.',
    ],
    practiceQuestions: [
      {
        id: 'c6-en1-pq1',
        question: 'Why did Sage Mahipati ask Rama Natha to collect five litres of dew himself?',
        answer: 'To ensure Rama Natha tended a large banana plantation daily for several years with his own hands.',
        explanation: 'Since morning dew forms in tiny drops, collecting 5 litres required cultivating hundreds of banana plants over six years, turning barren land into a thriving orchard.',
      },
    ],
  },
  {
    id: 'c6-hin-ch1',
    classNum: 6,
    subjectId: 'hindi',
    bookTitle: 'Malhar (मल्हार) — NCERT 2024–25',
    chapterNumber: 1,
    title: 'मातृभूमि (Matribhumi) — कविता एवं व्याकरण',
    edition: 'NCERT 2024–25 (Malhar)',
    sourceUrl: 'https://ncert.nic.in/textbook.php',
    verificationDate: '2025-04-01',
    status: 'Verified',
    overview:
      'सोहनलाल द्विवेदी द्वारा रचित कविता "मातृभूमि" में भारत की प्राकृतिक सुषमा, हिमालय, गंगा-यमुना, महापुरुषों की विरासत और देशभक्ति के भावों का सरल अध्ययन तथा संज्ञा, सर्वनाम और पर्यायवाची शब्दों का अभ्यास।',
    learningObjectives: [
      'कविता के केंद्रीय भाव एवं भारत की भौगोलिक व सांस्कृतिक विशेषताओं को समझना।',
      'तत्सम-तद्भव शब्दों, पर्यायवाची तथा विलोम शब्दों का सही प्रयोग करना।',
    ],
    topics: [
      {
        id: 'c6-hi1-t1',
        title: '1.1 भावार्थ एवं मुख्य बिंदु (Summary & Grammar)',
        explanation: [
          'कवि सोहनलाल द्विवेदी भारत भूमि की वंदना करते हुए कहते हैं कि इसके उत्तर में आकाश को चूमता हिमालय है और दक्षिण में हिंद महासागर इसके चरण पखारता है।',
          'गंगा, यमुना और त्रिवेणी की पवित्र धाराएँ इस भूमि को सींचती हैं तथा गौतम बुद्ध, रघुपति राम, श्रीकृष्ण और सीता जैसी महान विभूतियों ने यहाँ जन्म लेकर विश्व को शांति व धर्म का संदेश दिया।',
        ],
        keyPoints: [
          'रचयिता: सोहनलाल द्विवेदी।',
          'पर्यायवाची: सिंधु = सागर, समुद्र; नभ = आकाश, गगन; गिरि = पर्वत, पहाड़।',
        ],
      },
    ],
    definitions: [
      { term: 'त्रिवेणी (Triveni)', meaning: 'तीन पवित्र नदियों (गंगा, यमुना और सरस्वती) का संगम स्थल।' },
      { term: 'मलय पवन (Malaya Pavan)', meaning: 'दक्षिण के मलय पर्वत से आने वाली सुगंधित एवं शीतल वायु।' },
    ],
    formulas: [],
    commonMistakes: [
      'मातृभूमि की वर्तनी में "तृ" के स्थान पर "त्र" लिखने की त्रुटि से बचें।',
    ],
    summary:
      'यह पाठ विद्यार्थियों में मातृभूमि के प्रति गौरव, प्रकृति-प्रेम और भाषा की शुद्धता का विकास करता है।',
    quickRevision: [
      'कवि: सोहनलाल द्विवेदी।',
      'विलोम शब्द: पुण्य × पाप, शांति × अशांति, जन्म × मरण।',
    ],
    practiceQuestions: [
      {
        id: 'c6-hi1-pq1',
        question: 'कविता में भारत के मस्तक और चरणों की तुलना किससे की गई है?',
        answer: 'मस्तक की तुलना हिमालय पर्वत से और चरणों की तुलना हिंद महासागर (सिंधु) से की गई है।',
        explanation: 'उत्तर दिशा में ऊँचा हिमालय मुकुट के समान और दक्षिण में समुद्र चरण पखारते हुए चित्रित है।',
      },
    ],
  },

  // =========================================================================
  // CLASSES 7, 8, 9, 10, 11, 12 — REPRESENTATIVE VERIFIED NCERT CHAPTERS
  // =========================================================================
  {
    id: 'c7-math-ch1',
    classNum: 7,
    subjectId: 'mathematics',
    bookTitle: 'Mathematics — Textbook for Class VII (NCERT Rationalised)',
    chapterNumber: 1,
    title: 'Integers',
    edition: 'NCERT Rationalised Edition',
    sourceUrl: 'https://ncert.nic.in/textbook.php?gemh1=1-13',
    verificationDate: '2025-04-01',
    status: 'Verified',
    overview:
      'Extends integer operations to multiplication and division of positive and negative integers, closure, commutativity, associativity, multiplicative identity (1), and the distributive property of multiplication over addition.',
    learningObjectives: [
      'Multiply and divide positive and negative integers accurately using sign rules.',
      'Apply the distributive property a × (b + c) = (a × b) + (a × c) to simplify mental calculations.',
    ],
    topics: [
      {
        id: 'c7-m1-t1',
        title: '1.1 Multiplication, Division & Properties of Integers',
        explanation: [
          'Product of two integers with LIKE signs is POSITIVE: (+) × (+) = (+) and (-) × (-) = (+).',
          'Product of two integers with UNLIKE signs is NEGATIVE: (+) × (-) = (-) and (-) × (+) = (-).',
          'Distributive Property: For any integers a, b, c, we have a × (b + c) = a × b + a × c.',
        ],
        keyPoints: [
          'Additive identity for integers is 0 (a + 0 = a); Multiplicative identity is 1 (a × 1 = a).',
          'Division by 0 is undefined; 0 ÷ a = 0 for any non-zero integer a.',
        ],
        examples: [
          {
            id: 'c7-m1-ex1',
            difficulty: 'Medium',
            question: 'Evaluate (-48) × 105 using the distributive property.',
            steps: [
              'Write 105 as (100 + 5).',
              '(-48) × (100 + 5) = (-48 × 100) + (-48 × 5) = -4800 + (-240) = -5040.',
            ],
            finalAnswer: '-5040',
          },
        ],
      },
    ],
    definitions: [
      { term: 'Multiplicative Identity', meaning: 'The number 1, because multiplying any integer a by 1 leaves it unchanged (a × 1 = a).' },
    ],
    formulas: [
      { name: 'Distributive Law', expression: 'a × (b + c) = (a × b) + (a × c)', symbols: 'a, b, c ∈ Z' },
    ],
    commonMistakes: [
      'Confusing addition sign rules with multiplication sign rules: (-4) + (-5) = -9, whereas (-4) × (-5) = +20.',
    ],
    summary:
      'Class 7 Integers formalizes sign rules for multiplication and division and algebraic properties (closure, commutativity, associativity, distributivity).',
    quickRevision: [
      'Product of an EVEN number of negative integers is positive; ODD number is negative.',
      'a ÷ (-1) = -a.',
    ],
    practiceQuestions: [
      {
        id: 'c7-m1-pq1',
        question: 'In a test, (+4) marks are given for every correct answer and (-2) marks for every incorrect answer. Riya answered 10 questions correctly and 5 incorrectly. What is her score?',
        answer: '30 marks',
        explanation: '(10 × 4) + (5 × (-2)) = 40 - 10 = 30 marks.',
      },
    ],
  },
  {
    id: 'c7-sci-ch1',
    classNum: 7,
    subjectId: 'science',
    bookTitle: 'Science — Textbook for Class VII (NCERT Rationalised)',
    chapterNumber: 1,
    title: 'Nutrition in Plants',
    edition: 'NCERT Rationalised Edition',
    sourceUrl: 'https://ncert.nic.in/textbook.php?gesc1=1-13',
    verificationDate: '2025-04-01',
    status: 'Verified',
    overview:
      'Covers autotrophic nutrition, photosynthesis in leaves (chlorophyll, stomata, guard cells, xylem transport), heterotrophic plants (parasitic Cuscuta, insectivorous pitcher plant, saprotrophic fungi), and symbiotic lichen/Rhizobium relationships.',
    learningObjectives: [
      'Explain the process and balanced equation of photosynthesis in green plants.',
      'Distinguish autotrophs, parasites, insectivorous plants, saprotrophs, and symbionts.',
    ],
    topics: [
      {
        id: 'c7-s1-t1',
        title: '1.1 Photosynthesis & Modes of Nutrition',
        explanation: [
          'Green plants synthesize their own food from carbon dioxide and water in the presence of sunlight and chlorophyll. Oxygen is released during this process, and carbohydrates are stored as starch.',
          'Rhizobium bacteria live in root nodules of leguminous plants (gram, peas, moong) and convert atmospheric nitrogen into soluble nitrates that the plant can absorb.',
        ],
        keyPoints: [
          'Stomata are tiny pores on leaf surfaces surrounded by guard cells for gas exchange and transpiration.',
        ],
      },
    ],
    definitions: [
      { term: 'Autotrophs', meaning: 'Organisms that synthesize their own organic food from simple inorganic substances (CO₂ and H₂O).' },
      { term: 'Symbiosis', meaning: 'A mutually beneficial relationship where two organisms live together and share shelter and nutrients (e.g., algae and fungi in Lichens).' },
    ],
    formulas: [
      { name: 'Photosynthesis Equation', expression: '6CO₂ + 6H₂O —(Sunlight / Chlorophyll)→ C₆H₁₂O₆ + 6O₂', symbols: 'Carbon dioxide + Water → Glucose + Oxygen' },
    ],
    commonMistakes: [
      'Thinking leaves with red or violet pigments cannot perform photosynthesis (they still contain chlorophyll masked by other pigments).',
    ],
    summary:
      'Photosynthesis powers life on Earth by converting solar energy into chemical energy, supplemented by diverse heterotrophic and nitrogen-fixing symbioses.',
    quickRevision: [
      'Cuscuta (Amarbel) = Parasite; Pitcher plant = Insectivorous; Mushroom = Saprotroph; Lichen = Symbiosis.',
    ],
    practiceQuestions: [
      {
        id: 'c7-s1-pq1',
        question: 'Why do insectivorous plants trap insects even though they are green and carry out photosynthesis?',
        answer: 'To fulfill their nitrogen requirement because they grow in nitrogen-deficient soil.',
        explanation: 'Digesting trapped insects supplies essential nitrogenous compounds for protein synthesis.',
      },
    ],
  },
  {
    id: 'c8-math-ch1',
    classNum: 8,
    subjectId: 'mathematics',
    bookTitle: 'Mathematics — Textbook for Class VIII (NCERT Rationalised)',
    chapterNumber: 1,
    title: 'Rational Numbers',
    edition: 'NCERT Rationalised Edition',
    sourceUrl: 'https://ncert.nic.in/textbook.php?hemh1=1-13',
    verificationDate: '2025-04-01',
    status: 'Verified',
    overview:
      'Defines rational numbers in the form p/q (where p, q are integers and q ≠ 0), explores closure, commutativity, associativity, additive identity (0), multiplicative identity (1), and distributivity.',
    learningObjectives: [
      'Identify whether natural numbers, whole numbers, integers, and rational numbers are closed under +, -, ×, ÷.',
      'Find additive and multiplicative inverses (reciprocals) and simplify rational expressions using distributivity.',
    ],
    topics: [
      {
        id: 'c8-m1-t1',
        title: '1.1 Properties of Rational Numbers & Identities',
        explanation: [
          'A Rational Number is any number that can be expressed as p/q where p and q are integers and q ≠ 0.',
          'Rational numbers are closed under addition, subtraction, and multiplication. They are closed under division ONLY if 0 is excluded.',
          'The Multiplicative Inverse (Reciprocal) of a/b is b/a (for a ≠ 0) such that (a/b) × (b/a) = 1. Zero has NO reciprocal.',
        ],
        keyPoints: [
          'Additive inverse of a/b is -a/b.',
          'Between any two distinct rational numbers, there are infinitely many rational numbers.',
        ],
      },
    ],
    definitions: [
      { term: 'Rational Number', meaning: 'A number of the form p/q where p, q ∈ Z and q ≠ 0.' },
    ],
    formulas: [
      { name: 'Midpoint Between Two Rationals', expression: 'm = (a + b) ÷ 2', symbols: 'a < m < b' },
    ],
    commonMistakes: [
      'Changing the sign when taking the multiplicative inverse (the reciprocal of -3/7 is -7/3, NOT +7/3).',
    ],
    summary:
      'Rational numbers extend integers and fractions into a complete number system closed under all four arithmetic operations (except division by zero).',
    quickRevision: [
      '0 is the additive identity; 1 is the multiplicative identity.',
      '1 and -1 are the only rational numbers equal to their own reciprocals.',
    ],
    practiceQuestions: [
      {
        id: 'c8-m1-pq1',
        question: 'Multiply 6/13 by the reciprocal of -7/16.',
        answer: '-96/91',
        explanation: 'Reciprocal of -7/16 is -16/7. Product = (6/13) × (-16/7) = -96/91.',
      },
    ],
  },
  {
    id: 'c8-sci-ch1',
    classNum: 8,
    subjectId: 'science',
    bookTitle: 'Science — Textbook for Class VIII (NCERT Rationalised)',
    chapterNumber: 1,
    title: 'Crop Production and Management',
    edition: 'NCERT Rationalised Edition',
    sourceUrl: 'https://ncert.nic.in/textbook.php?hesc1=1-13',
    verificationDate: '2025-04-01',
    status: 'Verified',
    overview:
      'Covers Kharif and Rabi crops, seven steps of agricultural practices (preparation of soil, sowing, adding manure and fertilisers, irrigation, protection from weeds, harvesting, storage), and animal husbandry.',
    learningObjectives: [
      'Differentiate between Kharif and Rabi crops with seasonal examples.',
      'Compare organic manure with chemical fertilisers and modern irrigation methods (sprinkler and drip systems).',
    ],
    topics: [
      {
        id: 'c8-s1-t1',
        title: '1.1 Kharif vs Rabi Crops & Agricultural Practices',
        explanation: [
          'Kharif Crops are sown in the rainy season (June to September) in India: Paddy, maize, soyabean, groundnut, and cotton.',
          'Rabi Crops are grown in the winter season (October to March): Wheat, gram, pea, mustard, and linseed.',
          'Drip Irrigation delivers water drop by drop directly near plant roots, conserving maximum water in arid regions.',
        ],
        keyPoints: [
          'Manure improves soil texture, water retention, and beneficial microbes without causing water pollution.',
        ],
      },
    ],
    definitions: [
      { term: 'Weeding', meaning: 'Removal of undesirable plants (weeds) that grow naturally alongside the main crop and compete for water, nutrients, and sunlight.' },
    ],
    formulas: [],
    commonMistakes: [
      'Classifying paddy (rice) as a Rabi crop—paddy requires abundant standing water and is a classic Kharif crop.',
    ],
    summary:
      'Systematic crop production combines soil tilling, quality seed selection, balanced nutrient management, water-saving irrigation, and dry pest-free storage.',
    quickRevision: [
      'Kharif (June–Sept): Paddy, Maize, Cotton.',
      'Rabi (Oct–March): Wheat, Gram, Mustard, Pea.',
    ],
    practiceQuestions: [
      {
        id: 'c8-s1-pq1',
        question: 'Which modern irrigation system is best suited for watering fruit plants and gardens with minimal water wastage?',
        answer: 'Drip System',
        explanation: 'Drip irrigation releases water drop by drop directly at the root zone so virtually no water is lost to evaporation or runoff.',
      },
    ],
  },
  {
    id: 'c9-math-ch1',
    classNum: 9,
    subjectId: 'mathematics',
    bookTitle: 'Ganita Manjari (गणित मंजरी) — Class IX (NCERT 2026–27 Edition)',
    chapterNumber: 1,
    title: 'Number Systems & Real Numbers',
    edition: 'NCERT 2026–27 (Ganita Manjari)',
    sourceUrl: 'https://ncert.nic.in/textbook.php',
    verificationDate: '2026-04-01',
    status: 'Verified',
    overview:
      'Introduces irrational numbers, real numbers and their decimal expansions (terminating, non-terminating recurring, non-terminating non-recurring), operations on real numbers, rationalising denominators, and laws of exponents for real numbers.',
    learningObjectives: [
      'Distinguish rational and irrational numbers by their decimal expansions.',
      'Rationalise denominators of expressions of the form 1 / (a + b√x) and apply fractional exponent laws.',
    ],
    topics: [
      {
        id: 'c9-m1-t1',
        title: '1.1 Irrational Numbers, Decimal Expansions & Rationalisation',
        explanation: [
          'A number s is called Irrational if it cannot be written in the form p/q (p, q ∈ Z, q ≠ 0). Examples: √2, √3, √5, π.',
          'The decimal expansion of a rational number is either terminating or non-terminating recurring. The decimal expansion of an irrational number is non-terminating AND non-recurring.',
          'To rationalise the denominator of 1 / (√a + √b), multiply numerator and denominator by its conjugate (√a - √b), using (√a + √b)(√a - √b) = a - b.',
        ],
        keyPoints: [
          'Every real number corresponds to a unique point on the number line.',
        ],
        examples: [
          {
            id: 'c9-m1-ex1',
            difficulty: 'Medium',
            question: 'Express 0.333... (0.3̄) in the form p/q, and rationalise the denominator of 1 / (√7 - 2).',
            steps: [
              'Let x = 0.333... Then 10x = 3.333... Subtracting: 9x = 3 => x = 3/9 = 1/3.',
              'For 1 / (√7 - 2): multiply top and bottom by (√7 + 2).',
              'Denominator = (√7)² - 2² = 7 - 4 = 3. Result = (√7 + 2) / 3.',
            ],
            finalAnswer: '1/3 and (√7 + 2)/3',
          },
        ],
      },
    ],
    definitions: [
      { term: 'Irrational Number', meaning: 'A real number that cannot be expressed as a ratio of two integers; its decimal expansion neither terminates nor repeats.' },
    ],
    formulas: [
      { name: 'Rationalising Conjugate Identity', expression: '(√a + √b)(√a - √b) = a - b', symbols: 'a, b > 0' },
      { name: 'Laws of Exponents', expression: 'aᵐ · aⁿ = aᵐ⁺ⁿ,  (aᵐ)ⁿ = aᵐⁿ,  aᵐ / aⁿ = aᵐ⁻ⁿ', symbols: 'a > 0, m, n ∈ Q' },
    ],
    commonMistakes: [
      'Thinking π is rational because we approximate it as 22/7 (22/7 is rational, but true π = 3.14159265... is irrational).',
    ],
    summary:
      'Rational and irrational numbers together complete the real number line, governed by exact algebraic identities for surds and rational exponents.',
    quickRevision: [
      'Rational = Terminating OR Non-terminating recurring.',
      'Irrational = Non-terminating AND Non-recurring.',
      '64^(1/3) = (4³)^(1/3) = 4.',
    ],
    practiceQuestions: [
      {
        id: 'c9-m1-pq1',
        question: 'Evaluate: (125)^(-1/3).',
        answer: '1/5',
        explanation: '125 = 5³. So (5³)^(-1/3) = 5^(-1) = 1/5.',
      },
    ],
  },
  {
    id: 'c9-sci-ch8',
    classNum: 9,
    subjectId: 'science',
    bookTitle: 'Exploration (जिज्ञासा) — Class IX (NCERT 2026–27 Edition)',
    chapterNumber: 7,
    title: 'Motion, Speed and Acceleration',
    edition: 'NCERT 2026–27 (Exploration)',
    sourceUrl: 'https://ncert.nic.in/textbook.php',
    verificationDate: '2026-04-01',
    status: 'Verified',
    overview:
      'Covers distance vs displacement, uniform vs non-uniform motion, speed, velocity, acceleration, graphical representation of motion (distance-time and velocity-time graphs), and the three kinematic equations of uniformly accelerated motion.',
    learningObjectives: [
      'Differentiate scalar quantities (distance, speed) from vector quantities (displacement, velocity, acceleration).',
      'Apply v = u + at, s = ut + ½at², and v² - u² = 2as to solve numerical physics problems.',
    ],
    topics: [
      {
        id: 'c9-s7-t1',
        title: '7.1 Distance, Displacement & Equations of Motion',
        explanation: [
          'Distance is the total path length covered by an object (always ≥ 0). Displacement is the shortest straight-line distance from the initial to the final position along with direction.',
          'Slope of a Distance-Time graph gives Speed. Slope of a Velocity-Time graph gives Acceleration, and the Area under a Velocity-Time graph gives Displacement (s).',
        ],
        keyPoints: [
          'To convert km/h to m/s, multiply by 5/18 (since 1000 m / 3600 s = 5/18).',
        ],
        examples: [
          {
            id: 'c9-s7-ex1',
            difficulty: 'Medium',
            question: 'A car accelerates uniformly from 18 km/h to 36 km/h in 5 s. Find its acceleration and distance covered.',
            steps: [
              'Convert velocities to m/s: u = 18 × (5/18) = 5 m/s; v = 36 × (5/18) = 10 m/s.',
              'Acceleration a = (v - u) / t = (10 - 5) / 5 = 1 m/s².',
              'Distance s = ut + ½at² = (5 × 5) + 0.5 × 1 × 5² = 25 + 12.5 = 37.5 m.',
            ],
            finalAnswer: 'a = 1 m/s² and s = 37.5 m',
          },
        ],
      },
    ],
    definitions: [
      { term: 'Acceleration', meaning: 'Rate of change of velocity per unit time: a = (v - u) / t, measured in m/s².' },
    ],
    formulas: [
      { name: 'First Equation of Motion', expression: 'v = u + at', symbols: 'u = initial velocity, v = final velocity, a = acceleration, t = time' },
      { name: 'Second Equation of Motion', expression: 's = ut + ½at²', symbols: 's = displacement' },
      { name: 'Third Equation of Motion', expression: 'v² - u² = 2as', symbols: 'Relates velocity and displacement without time' },
    ],
    commonMistakes: [
      'Averaging two speeds as (v₁ + v₂)/2 when equal distances are travelled at different speeds (for equal distances, Average Speed = 2v₁v₂ / (v₁ + v₂)).',
    ],
    summary:
      'Kinematics describes how objects move using position, velocity, and acceleration, unified by graphs and the three equations of uniformly accelerated motion.',
    quickRevision: [
      '1 km/h = 5/18 m/s.',
      'Uniform circular motion has constant speed but continuously changing velocity (accelerated motion).',
    ],
    practiceQuestions: [
      {
        id: 'c9-s7-pq1',
        question: 'An athlete completes one round of a circular track of diameter 200 m in 40 s. What is the displacement at the end of 40 s?',
        answer: '0 m',
        explanation: 'After exactly 1 round (40 s), the athlete returns to the starting point, so net displacement is zero.',
      },
    ],
  },
  {
    id: 'c10-math-ch1',
    classNum: 10,
    subjectId: 'mathematics',
    bookTitle: 'Mathematics — Textbook for Class X (NCERT Rationalised)',
    chapterNumber: 1,
    title: 'Real Numbers',
    edition: 'NCERT Rationalised Edition',
    sourceUrl: 'https://ncert.nic.in/textbook.php?jemh1=1-14',
    verificationDate: '2025-04-01',
    status: 'Verified',
    overview:
      'Focuses on the Fundamental Theorem of Arithmetic, prime factorisation method for finding HCF and LCM, the identity HCF(a, b) × LCM(a, b) = a × b, and rigorous proofs by contradiction for the irrationality of √2, √3, and √5.',
    learningObjectives: [
      'State and apply the Fundamental Theorem of Arithmetic.',
      'Calculate HCF and LCM using prime factorisation and verify HCF(a, b) × LCM(a, b) = a × b.',
      'Prove that √2, √3, √5, and combinations like 3 + 2√5 are irrational numbers.',
    ],
    topics: [
      {
        id: 'c10-m1-t1',
        title: '1.1 Fundamental Theorem of Arithmetic & Irrationality Proofs',
        explanation: [
          'Every composite number can be expressed (factorised) as a product of primes, and this factorisation is unique, apart from the order in which the prime factors occur.',
          'HCF = Product of the smallest power of each common prime factor. LCM = Product of the greatest power of each prime factor involved.',
          'Theorem: Let p be a prime number. If p divides a², then p divides a (where a is a positive integer). This theorem is the key step in proving √p is irrational.',
        ],
        keyPoints: [
          'For any two positive integers a and b: HCF(a, b) × LCM(a, b) = a × b.',
          'Note: HCF × LCM = Product does NOT hold directly for three numbers a, b, c.',
        ],
        examples: [
          {
            id: 'c10-m1-ex1',
            difficulty: 'Medium',
            question: 'Given that HCF(306, 657) = 9, find LCM(306, 657).',
            steps: [
              'Use the relation HCF(a, b) × LCM(a, b) = a × b.',
              'LCM(306, 657) = (306 × 657) ÷ 9 = 34 × 657 = 22,338.',
            ],
            finalAnswer: '22,338',
          },
        ],
      },
    ],
    definitions: [
      { term: 'Fundamental Theorem of Arithmetic', meaning: 'Every composite integer greater than 1 has a unique prime factorisation up to ordering of factors.' },
    ],
    formulas: [
      { name: 'Two-Number HCF-LCM Relation', expression: 'HCF(a, b) × LCM(a, b) = a × b', symbols: 'a, b ∈ Z⁺' },
    ],
    commonMistakes: [
      'Applying HCF × LCM = a × b × c to three numbers (that formula is valid only for TWO numbers).',
    ],
    summary:
      'Class 10 Real Numbers connects unique prime factorisation to HCF/LCM properties and proves the irrationality of quadratic surds.',
    quickRevision: [
      '6ⁿ can never end with the digit 0 for any natural number n because its prime factorisation (2 × 3)ⁿ lacks the prime factor 5.',
    ],
    practiceQuestions: [
      {
        id: 'c10-m1-pq1',
        question: 'Find the HCF and LCM of 96 and 404 by prime factorisation.',
        answer: 'HCF = 4, LCM = 9696',
        explanation: '96 = 2⁵ × 3; 404 = 2² × 101. HCF = 2² = 4. LCM = (96 × 404) / 4 = 9696.',
      },
    ],
  },
  {
    id: 'c10-sci-ch1',
    classNum: 10,
    subjectId: 'science',
    bookTitle: 'Science — Textbook for Class X (NCERT Rationalised)',
    chapterNumber: 1,
    title: 'Chemical Reactions and Equations',
    edition: 'NCERT Rationalised Edition',
    sourceUrl: 'https://ncert.nic.in/textbook.php?jesc1=1-13',
    verificationDate: '2025-04-01',
    status: 'Verified',
    overview:
      'Covers balancing chemical equations (Law of Conservation of Mass), combination, decomposition (thermal, electrolytic, photolytic), displacement, double displacement (precipitation), oxidation-reduction (redox), corrosion, and rancidity.',
    learningObjectives: [
      'Balance skeletal chemical equations with physical state symbols (s), (l), (g), (aq).',
      'Classify chemical reactions and identify the substance oxidized, reduced, oxidizing agent, and reducing agent.',
    ],
    topics: [
      {
        id: 'c10-s1-t1',
        title: '1.1 Types of Chemical Reactions & Redox',
        explanation: [
          'Combination Reaction: Two or more reactants combine to form a single product, e.g., slaking of lime: CaO(s) + H₂O(l) → Ca(OH)₂(aq) + Heat (exothermic).',
          'Decomposition Reaction: A single reactant breaks down into two or more products using heat (thermal), electricity (electrolysis of water), or sunlight (2AgCl → 2Ag + Cl₂ used in black-and-white photography).',
          'Oxidation is the gain of oxygen or loss of hydrogen; Reduction is the loss of oxygen or gain of hydrogen.',
        ],
        keyPoints: [
          'Whitewashing walls uses Ca(OH)₂ solution, which reacts slowly with CO₂ in air to form a shiny thin layer of calcium carbonate (CaCO₃).',
        ],
      },
    ],
    definitions: [
      { term: 'Redox Reaction', meaning: 'A chemical reaction in which one reactant gets oxidized while the other gets reduced simultaneously.' },
      { term: 'Precipitation Reaction', meaning: 'A double displacement reaction that produces an insoluble solid (precipitate), such as BaSO₄.' },
    ],
    formulas: [
      { name: 'Slaking of Lime', expression: 'CaO(s) + H₂O(l) → Ca(OH)₂(aq) + Heat', symbols: 'Quicklime → Slaked lime' },
      { name: 'Double Displacement Precipitation', expression: 'Na₂SO₄(aq) + BaCl₂(aq) → BaSO₄(s)↓ + 2NaCl(aq)', symbols: 'White precipitate of Barium Sulphate' },
    ],
    commonMistakes: [
      'Changing chemical subscripts (e.g., changing H₂O to H₂O₂) when balancing an equation—only stoichiometric coefficients in front of formulas may be changed.',
    ],
    summary:
      'Chemical reactions rearrange atoms while conserving total mass, classified into combination, decomposition, displacement, double displacement, and redox processes.',
    quickRevision: [
      'Thermal decomposition of Ferrous Sulphate: 2FeSO₄(s) → Fe₂O₃(s) + SO₂(g) + SO₃(g).',
      'Chips packets are flushed with unreactive Nitrogen gas (N₂) to prevent rancidity (oxidation of fats/oils).',
    ],
    practiceQuestions: [
      {
        id: 'c10-s1-pq1',
        question: 'In the reaction CuO + H₂ → Cu + H₂O, which substance is oxidized and which is reduced?',
        answer: 'H₂ is oxidized to H₂O; CuO is reduced to Cu.',
        explanation: 'H₂ gains oxygen (oxidized) and acts as the reducing agent; CuO loses oxygen (reduced) and acts as the oxidizing agent.',
      },
    ],
  },
  {
    id: 'c11-phy-ch1',
    classNum: 11,
    subjectId: 'physics',
    bookTitle: 'Physics Part I & II — Class XI (NCERT Rationalised)',
    chapterNumber: 1,
    title: 'Units and Measurements',
    edition: 'NCERT Rationalised Edition',
    sourceUrl: 'https://ncert.nic.in/textbook.php?keph1=1-7',
    verificationDate: '2025-04-01',
    status: 'Verified',
    overview:
      'Covers the International System of Units (7 base SI units), significant figures, rounding off rules, dimensional formulas of physical quantities, the Principle of Homogeneity of Dimensions, and dimensional analysis applications.',
    learningObjectives: [
      'Determine the number of significant figures in measurements and arithmetic results.',
      'Derive dimensional formulas for force, energy, pressure, power, and viscosity, and check dimensional consistency of equations.',
    ],
    topics: [
      {
        id: 'c11-p1-t1',
        title: '1.1 SI Base Units, Significant Figures & Dimensional Analysis',
        explanation: [
          'The 7 SI base quantities and units are: Length (metre, m), Mass (kilogram, kg), Time (second, s), Electric Current (ampere, A), Thermodynamic Temperature (kelvin, K), Amount of Substance (mole, mol), and Luminous Intensity (candela, cd).',
          'Principle of Homogeneity: Only physical quantities having the exact same dimensions can be added, subtracted, or equated.',
        ],
        keyPoints: [
          'Force = [M L T⁻²]; Work / Energy / Torque = [M L² T⁻²]; Pressure / Stress = [M L⁻¹ T⁻²].',
        ],
      },
    ],
    definitions: [
      { term: 'Significant Figures', meaning: 'The reliable digits in a measurement plus the first uncertain digit.' },
    ],
    formulas: [
      { name: 'Dimensional Formula of Force', expression: '[F] = [M¹ L¹ T⁻²]', symbols: '1 Newton = 1 kg·m/s²' },
      { name: 'Dimensional Formula of Universal Gravitational Constant (G)', expression: '[G] = [M⁻¹ L³ T⁻²]', symbols: 'From F = Gm₁m₂/r²' },
    ],
    commonMistakes: [
      'Counting leading zeros in decimals like 0.0045 as significant (0.0045 has only 2 significant figures: 4 and 5).',
    ],
    summary:
      'SI units, significant figure rules, and dimensional analysis form the mathematical grammar of all physics equations.',
    quickRevision: [
      'Leading zeros are NEVER significant; trailing zeros in a number with a decimal point ARE significant.',
    ],
    practiceQuestions: [
      {
        id: 'c11-p1-pq1',
        question: 'In the van der Waals equation (P + a/V²)(V - b) = RT, what are the dimensions of constant b?',
        answer: '[M⁰ L³ T⁰] (same as Volume V)',
        explanation: 'By homogeneity of dimensions, b is subtracted from volume V, so [b] = [V] = [L³].',
      },
    ],
  },
  {
    id: 'c12-phy-ch1',
    classNum: 12,
    subjectId: 'physics',
    bookTitle: 'Physics Part I & II — Class XII (NCERT Rationalised)',
    chapterNumber: 1,
    title: 'Electric Charges and Fields',
    edition: 'NCERT Rationalised Edition',
    sourceUrl: 'https://ncert.nic.in/textbook.php?leph1=1-8',
    verificationDate: '2025-04-01',
    status: 'Verified',
    overview:
      'Covers quantization and conservation of electric charge, Coulomb’s Law, superposition principle, electric field lines, electric dipole field and torque, Electric Flux, and Gauss’s Law with symmetry applications.',
    learningObjectives: [
      'Apply quantization of charge q = ne and Coulomb’s inverse-square law in vector and scalar form.',
      'Compute the electric field of an electric dipole on axial and equatorial points and apply Gauss’s Law.',
    ],
    topics: [
      {
        id: 'c12-p1-t1',
        title: '1.1 Coulomb’s Law, Electric Dipole & Gauss’s Law',
        explanation: [
          'Quantization of Charge: Any observable electric charge q is an integral multiple of the elementary charge e = 1.6 × 10⁻¹⁹ C (q = ±ne).',
          'Coulomb’s Law: F = (1 / 4πε₀) · |q₁q₂| / r², where 1 / (4πε₀) ≈ 9 × 10⁹ N·m²/C².',
          'Gauss’s Law: The total electric flux Φ through any closed surface (Gaussian surface) equals 1/ε₀ times the net charge q_enclosed enclosed by the surface: Φ = ∮ E · dA = q_enclosed / ε₀.',
        ],
        keyPoints: [
          'For a short dipole (r >> a), E_axial = 2 × E_equatorial in magnitude and opposite in direction.',
        ],
      },
    ],
    definitions: [
      { term: 'Electric Dipole Moment (p)', meaning: 'A vector of magnitude p = q × 2a directed from negative charge (-q) to positive charge (+q).' },
      { term: 'Gauss’s Law', meaning: 'Net electric flux through a closed surface is q_in / ε₀, independent of the size or shape of the closed surface.' },
    ],
    formulas: [
      { name: 'Coulomb’s Law', expression: 'F = k |q₁q₂| / r²', symbols: 'k = 1/(4πε₀) = 8.99 × 10⁹ N·m²/C²' },
      { name: 'Torque on a Dipole in Uniform Field', expression: 'τ = p × E  (Magnitude: τ = pE sin θ)', symbols: 'θ = angle between p and E' },
      { name: 'Gauss’s Law', expression: 'Φ_E = q_enclosed / ε₀', symbols: 'ε₀ = 8.854 × 10⁻¹² C²/(N·m²)' },
    ],
    commonMistakes: [
      'Drawing electric dipole moment vector p from +q to -q (by convention, p points from -q to +q, whereas electric field lines run from +q to -q).',
    ],
    summary:
      'Electrostatics unifies charge quantization, Coulomb’s force law, dipole fields, and Gauss’s flux theorem.',
    quickRevision: [
      '1 Coulomb of charge corresponds to 6.25 × 10¹⁸ electrons.',
      'Field of an infinite plane sheet of charge density σ is E = σ / (2ε₀) (independent of distance r).',
    ],
    practiceQuestions: [
      {
        id: 'c12-p1-pq1',
        question: 'What is the net electric flux through a closed cube enclosing an electric dipole?',
        answer: 'Zero',
        explanation: 'An electric dipole consists of +q and -q, so net enclosed charge q_enclosed = (+q) + (-q) = 0. By Gauss’s Law, Φ = 0 / ε₀ = 0.',
      },
    ],
  },
  {
    id: 'c11-acc-ch1',
    classNum: 11,
    subjectId: 'accountancy',
    bookTitle: 'Financial Accounting Part I & II — Class XI (NCERT)',
    chapterNumber: 1,
    title: 'Introduction to Accounting & Accounting Equation',
    edition: 'NCERT Rationalised Edition',
    sourceUrl: 'https://ncert.nic.in/textbook.php',
    verificationDate: '2025-04-01',
    status: 'Verified',
    overview:
      'Introduces financial accounting concepts, qualitative characteristics of accounting information, basic accounting terms (Assets, Liabilities, Capital, Revenue, Expenses, Debtors, Creditors), and the fundamental Accounting Equation.',
    learningObjectives: [
      'Classify assets (non-current vs current) and liabilities.',
      'Apply the Accounting Equation (Assets = Liabilities + Capital) and rules of Debit and Credit.',
    ],
    topics: [
      {
        id: 'c11-ac1-t1',
        title: '1.1 Fundamental Accounting Equation & Debit/Credit Rules',
        explanation: [
          'Accounting is the process of identifying, measuring, recording, and communicating economic transactions of an enterprise to users.',
          'Dual Aspect Concept: Every transaction affects at least two accounts such that Total Assets always equal Total Liabilities plus Owner’s Capital.',
          'Modern Rules of Debit and Credit (CLEAR): Capital, Liabilities, and Revenue increase with a CREDIT; Expenses and Assets increase with a DEBIT.',
        ],
        keyPoints: [
          'Assets = Liabilities + Capital.',
        ],
      },
    ],
    definitions: [
      { term: 'Debtors (Trade Receivables)', meaning: 'Persons or entities who owe money to the business for goods sold or services rendered on credit.' },
      { term: 'Creditors (Trade Payables)', meaning: 'Persons or entities to whom the business owes money for credit purchases.' },
    ],
    formulas: [
      { name: 'Fundamental Accounting Equation', expression: 'Assets (A) = Liabilities (L) + Capital (C)', symbols: 'Holds true after every business transaction' },
    ],
    commonMistakes: [
      'Treating drawings (owner withdrawing cash for personal use) as a business expense rather than a reduction of Capital.',
    ],
    summary:
      'Financial accounting rests on the dual-aspect identity Assets = Liabilities + Capital and systematic debit/credit rules.',
    quickRevision: [
      'Increase in Asset or Expense -> Debit (Dr.); Increase in Liability, Capital, or Revenue -> Credit (Cr.).',
    ],
    practiceQuestions: [
      {
        id: 'c11-ac1-pq1',
        question: 'If total assets of a business are ₹4,50,000 and external liabilities are ₹1,20,000, what is the owner’s capital?',
        answer: '₹3,30,000',
        explanation: 'Capital = Assets - Liabilities = ₹4,50,000 - ₹1,20,000 = ₹3,30,000.',
      },
    ],
  },
  {
    id: 'c12-eco-ch1',
    classNum: 12,
    subjectId: 'economics',
    bookTitle: 'Introductory Macroeconomics & Indian Economic Development (Class XII NCERT)',
    chapterNumber: 2,
    title: 'National Income Accounting',
    edition: 'NCERT Rationalised Edition',
    sourceUrl: 'https://ncert.nic.in/textbook.php',
    verificationDate: '2025-04-01',
    status: 'Verified',
    overview:
      'Covers circular flow of income, stock vs flow variables, final vs intermediate goods, Gross vs Net (Depreciation), Domestic vs National (NFIA), Market Price vs Factor Cost (Net Indirect Taxes), and the three methods of calculating GDP (Value Added, Income, and Expenditure methods).',
    learningObjectives: [
      'Convert between GDP_MP, NDP_FC, GNP_MP, and NNP_FC (National Income).',
      'Distinguish Nominal GDP from Real GDP and calculate the GDP Deflator.',
    ],
    topics: [
      {
        id: 'c12-ec2-t1',
        title: '2.1 Aggregates of National Income & Three Calculation Methods',
        explanation: [
          'National Income is defined as Net National Product at Factor Cost (NNP_FC).',
          'Three conversion bridges: (1) Gross - Depreciation = Net; (2) Domestic + Net Factor Income from Abroad (NFIA) = National; (3) Market Price - Net Indirect Taxes (NIT) = Factor Cost.',
          'Expenditure Method: GDP_MP = C + I + G + (X - M), where C is private final consumption, I is gross domestic capital formation, G is government final consumption, and (X - M) is net exports.',
        ],
        keyPoints: [
          'Transfer payments (old-age pensions, scholarships) are NOT included in National Income because no productive service is rendered in return.',
        ],
      },
    ],
    definitions: [
      { term: 'Net Factor Income from Abroad (NFIA)', meaning: 'Factor income earned by normal residents from the rest of the world minus factor income paid to non-residents within the domestic territory.' },
    ],
    formulas: [
      { name: 'National Income (NNP_FC) from GDP_MP', expression: 'NNP_FC = GDP_MP - Depreciation + NFIA - Net Indirect Taxes', symbols: 'NIT = Indirect Taxes (GST) - Subsidies' },
      { name: 'GDP Deflator (Price Index)', expression: 'GDP Deflator = (Nominal GDP ÷ Real GDP) × 100', symbols: 'Measures overall price level change' },
    ],
    commonMistakes: [
      'Including intermediate goods separately in GDP—this causes double counting!',
    ],
    summary:
      'National income accounting measures an economy’s aggregate output equivalently through Value Added, Factor Income, and Final Expenditure.',
    quickRevision: [
      'Gross - Depreciation = Net; Domestic + NFIA = National; MP - NIT = FC.',
    ],
    practiceQuestions: [
      {
        id: 'c12-ec2-pq1',
        question: 'Calculate NNP_FC if GDP_MP = ₹5,000 Cr, Depreciation = ₹300 Cr, NFIA = -₹50 Cr, and Net Indirect Taxes = ₹450 Cr.',
        answer: '₹4,200 Cr',
        explanation: 'NNP_FC = 5000 - 300 + (-50) - 450 = ₹4,200 Cr.',
      },
    ],
  },
];
