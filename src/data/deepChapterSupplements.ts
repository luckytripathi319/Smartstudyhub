import {
  DefinitionItem,
  DiagramDescription,
  DistinctionItem,
  FormulaItem,
  PracticeQuestionItem,
  StudyTable,
  TopicSection,
} from '../types/study';

export interface ChapterSupplement {
  additionalTopics?: TopicSection[];
  extraParagraphsByTopicId?: Record<string, string[]>;
  additionalDefinitions?: DefinitionItem[];
  importantFacts?: string[];
  additionalFormulas?: FormulaItem[];
  diagramsExplained?: DiagramDescription[];
  distinctions?: DistinctionItem[];
  additionalCommonMistakes?: string[];
  additionalTables?: StudyTable[];
  additionalPracticeQuestions?: PracticeQuestionItem[];
  extendedSummary?: string;
  additionalQuickRevision?: string[];
}

export const CHAPTER_SUPPLEMENTS: Record<string, ChapterSupplement> = {
  'c6-math-ch1': {
    extraParagraphsByTopicId: {
      'c6-m1-t1': [
        'Why do mathematicians study patterns instead of just memorizing isolated facts? In the NCERT Ganita Prakash curriculum, Mathematics is presented both as an art and as a science of patterns. When we observe a regularity—such as the number of petals on a flower, the arrangement of seeds in a sunflower, or the steps of a temple staircase—we formulate a conjecture (a mathematical guess) and then seek a logical explanation (a proof) for why that pattern holds true forever.',
        'Consider the sequence of Counting Numbers: 1, 2, 3, 4, 5, 6, ... Each term increases by a constant difference of 1. When we select every alternate number starting from 1, we obtain the Odd Numbers (1, 3, 5, 7, 9, 11, ...), where the nth term is given by the algebraic rule 2n - 1. When we select multiples of 2 starting from 2, we obtain the Even Numbers (2, 4, 6, 8, 10, 12, ...), where the nth term is 2n.',
        'In Indian mathematical history, the scholar Virahanka (around 600–800 CE) analyzed Prakrit poetic meters made of short syllables (Laghu, lasting 1 beat) and long syllables (Guru, lasting 2 beats). Asking "In how many ways can a rhythmic line of n beats be composed?" led directly to the Virahanka sequence: 1, 2, 3, 5, 8, 13, 21, 34, 55, 89... Centuries later in Europe, this same sequence became known as the Fibonacci sequence.',
      ],
      'c6-m1-t2': [
        'Visual proofs (proofs without words) are among the most powerful tools in elementary number theory. Suppose we want to understand why 1 + 3 + 5 + 7 + 9 = 25 = 5². Start with 1 dot in the top-left corner (a 1×1 square). Wrap an L-shaped border (called a gnomon) of 3 dots around its right and bottom edges to form a 2×2 square of 4 dots. Next, wrap an L-shaped border of 5 dots around the 2×2 square to form a 3×3 square of 9 dots. Continuing this process, the nth L-shaped layer always has n + (n - 1) = 2n - 1 dots (the nth odd number), and completing the nth layer always produces an exact n × n square grid containing n² dots!',
        'Similarly, we can visualize why the sum of two consecutive Triangular Numbers is always a Square Number (T_{n-1} + T_n = n²). Draw an n × n square grid of dots. Draw a diagonal line from the top-left corner to the bottom-right corner. The diagonal and the dots below it form a right-angled triangle of 1 + 2 + 3 + ... + n = T_n dots. The dots strictly above the diagonal form a smaller right-angled triangle of 1 + 2 + ... + (n - 1) = T_{n-1} dots. Together, the two triangles interlock to fill the entire n × n square!',
      ],
      'c6-m1-t3': [
        'Patterns in geometry mirror patterns in arithmetic. When we examine Regular Polygons—closed plane figures in which all sides have equal length and all interior angles have equal measure—we get a shape sequence indexed by the number of sides n = 3, 4, 5, 6, ...: Equilateral Triangle (3), Square (4), Regular Pentagon (5), Regular Hexagon (6), Regular Heptagon (7), Regular Octagon (8), Regular Nonagon (9), and Regular Decagon (10).',
        'Another fascinating geometric sequence is the sequence of Stacked Triangles and Koch Snowflake fractals. In the Koch Snowflake, we begin with an equilateral triangle having 3 equal sides. In Step 1, the middle third of each side is replaced by two segments forming an outward equilateral bump, turning each segment into 4 smaller segments (3 × 4 = 12 sides). In Step 2, each of the 12 sides turns into 4 segments (12 × 4 = 48 sides). After k steps, the figure has 3 × 4^k sides!',
      ],
    },
    additionalTopics: [
      {
        id: 'c6-m1-t4',
        title: '1.4 Hexagonal Numbers, Cube Numbers & Powers of 2 and 3',
        explanation: [
          'Centered Hexagonal Numbers (1, 7, 19, 37, 61, 91, ...) arise when we place 1 dot at the center and surround it with concentric hexagonal rings. Ring 1 adds 6 dots (1 + 6 = 7). Ring 2 adds 12 dots (7 + 12 = 19). Ring 3 adds 18 dots (19 + 18 = 37). Notice that 1 + 6×1 = 7, 1 + 6×(1+2) = 19, 1 + 6×(1+2+3) = 37. In general, the nth centered hexagonal number equals 6 × T_{n-1} + 1!',
          'Cube Numbers (1, 8, 27, 64, 125, 216, 343, 512, 729, 1000, ...) count the number of unit cubes in a three-dimensional cube of side n. Remarkable identity (Nicomachus’s Theorem): The sum of the first n cube numbers equals the square of the nth triangular number! For example, 1³ + 2³ + 3³ = 1 + 8 + 27 = 36 = 6² = (1 + 2 + 3)².',
          'Powers of 2 (1, 2, 4, 8, 16, 32, 64, 128, ...) grow by doubling at each step. If you fold a large sheet of paper in half repeatedly, the number of layers doubles with each fold. Moreover, the sum of powers of 2 from 1 up to 2^(n-1) is always 1 less than the next power of 2: 1 + 2 + 4 + 8 = 15 = 16 - 1.',
        ],
        keyPoints: [
          'Centered hexagonal numbers follow the rule: 1, 1+6(1)=7, 1+6(3)=19, 1+6(6)=37, 1+6(10)=61.',
          'Sum of first n cubes: 1³ + 2³ + ... + n³ = (1 + 2 + ... + n)² = (T_n)².',
          'Sum of powers of 2: 1 + 2 + 4 + ... + 2^(n-1) = 2^n - 1.',
        ],
        examples: [
          {
            id: 'c6-m1-ex4',
            difficulty: 'Medium',
            question: 'Verify that 1³ + 2³ + 3³ + 4³ equals the square of the 4th triangular number.',
            steps: [
              'Compute the sum of the first 4 cubes: 1³ + 2³ + 3³ + 4³ = 1 + 8 + 27 + 64 = 100.',
              'Find the 4th triangular number: T₄ = 1 + 2 + 3 + 4 = 10.',
              'Square the 4th triangular number: (T₄)² = 10² = 100. Both sides are equal!',
            ],
            finalAnswer: '100 = 10² (Verified)',
          },
          {
            id: 'c6-m1-ex5',
            difficulty: 'Challenging',
            question: 'Find the 5th centered hexagonal number using its relationship with triangular numbers.',
            steps: [
              'The nth centered hexagonal number is given by H_n = 6 × T_{n-1} + 1.',
              'For n = 5, we need the 4th triangular number T₄ = 1 + 2 + 3 + 4 = 10.',
              'Substitute T₄ = 10: H₅ = 6 × 10 + 1 = 61.',
            ],
            finalAnswer: '61',
          },
        ],
      },
    ],
    importantFacts: [
      '1 and 36 are both triangular numbers and square numbers (1 = T₁ = 1²; 36 = T₈ = 6²). The next number that is both triangular and square is 1225 (T₄₉ = 35²).',
      'Every odd number greater than 1 is the difference of two consecutive square numbers: 2n - 1 = n² - (n - 1)².',
      'In a complete graph K_n with n vertices where every pair of vertices is joined by a line segment, the total number of line segments is the (n - 1)th triangular number: n(n - 1)/2.',
      'Ancient Indian mathematicians Pingala, Virahanka, Gopala, and Hemachandra studied the sequence 1, 2, 3, 5, 8, 13, 21... in connection with Sanskrit and Prakrit prosody (Chhandas Shastra).',
    ],
    diagramsExplained: [
      {
        title: 'Nested L-Shaped Grids (Gnomons) Forming Square Numbers',
        description:
          'Imagine a 5×5 square array of 25 dots. Color the top-left dot red (1). Color the 3 dots bordering its right and bottom in blue (3). Color the next L-shaped layer of 5 dots green (5), the next layer of 7 dots amber (7), and the outer layer of 9 dots purple (9). This visual diagram proves why 1 + 3 + 5 + 7 + 9 = 5² = 25.',
        keyLabels: ['1×1 Core (1 dot)', '2nd Layer (+3 dots)', '3rd Layer (+5 dots)', 'nth Layer (+(2n-1) dots)', 'Total = n × n Square'],
      },
      {
        title: 'Diagonal Partition of a Square Grid into Two Consecutive Triangular Numbers',
        description:
          'In a 4×4 square grid of 16 dots, a diagonal line separates the grid into a lower-left triangle of 1 + 2 + 3 + 4 = 10 dots (T₄) and an upper-right triangle of 1 + 2 + 3 = 6 dots (T₃). Together, T₃ + T₄ = 6 + 10 = 16 = 4².',
        keyLabels: ['Lower Triangle T_n', 'Upper Triangle T_{n-1}', 'Combined n × n Square (n²)'],
      },
      {
        title: 'Diagonal Reading of a Square Grid (Up-and-Down Sum)',
        description:
          'Reading an n × n square grid along its parallel anti-diagonals from top-left to bottom-right counts 1 dot, then 2 dots, then 3 dots, ..., up to n dots on the main diagonal, and then (n-1) dots, ..., down to 1 dot in the bottom-right corner. Thus 1 + 2 + ... + n + ... + 2 + 1 = n².',
        keyLabels: ['Main Diagonal (n dots)', 'Symmetric Rising & Falling Diagonals', 'Total = n²'],
      },
    ],
    distinctions: [
      {
        title: 'Triangular Numbers vs Square Numbers',
        items: [
          'Triangular Numbers (1, 3, 6, 10, 15, 21, ...) are formed by adding consecutive counting numbers: 1 + 2 + 3 + ... + n = n(n+1)/2.',
          'Square Numbers (1, 4, 9, 16, 25, 36, ...) are formed by multiplying a counting number by itself (n × n) or by adding consecutive odd numbers starting from 1: 1 + 3 + 5 + ... + (2n-1) = n².',
          'Adding two consecutive triangular numbers always produces a square number: T_{n-1} + T_n = n².',
        ],
      },
      {
        title: 'Regular Polygon vs Irregular Polygon',
        items: [
          'A Regular Polygon has BOTH all sides equal in length (equilateral) AND all interior angles equal in measure (equiangular), such as an equilateral triangle or a square.',
          'An Irregular Polygon may have equal sides but unequal angles (like a non-square rhombus) or equal angles but unequal sides (like a non-square rectangle).',
        ],
      },
    ],
    additionalPracticeQuestions: [
      {
        id: 'c6-m1-pq3',
        question: 'Find the sum of all odd numbers from 1 to 39.',
        answer: '400',
        explanation: '39 is the 20th odd number because 2(20) - 1 = 39. The sum of the first 20 odd numbers is 20² = 400.',
      },
      {
        id: 'c6-m1-pq4',
        question: 'If the 8th triangular number is 36 and the 9th triangular number is 45, what is their sum and why is it a square number?',
        answer: '81 = 9²',
        explanation: 'T₈ + T₉ = 36 + 45 = 81 = 9². Consecutive triangular numbers T_{n-1} and T_n always combine to form an n × n square.',
      },
      {
        id: 'c6-m1-pq5',
        question: 'In the Virahanka sequence 1, 2, 3, 5, 8, 13, 21, 34, 55, ..., find the next three terms after 55.',
        answer: '89, 144, 233',
        explanation: '34 + 55 = 89; 55 + 89 = 144; 89 + 144 = 233.',
      },
    ],
  },

  'c6-math-ch2': {
    extraParagraphsByTopicId: {
      'c6-m2-t1': [
        'In geometry, idealized objects help us model the physical world with complete precision. A Point (like the sharp tip of a compass or a star in the night sky) indicates an exact position but has zero size. A Line Segment AB is the straight path of shortest distance between point A and point B; because it starts at A and ends at B, it can be measured with a ruler in centimetres or millimetres.',
        'When we imagine extending a line segment AB infinitely far beyond A in one direction and beyond B in the opposite direction without ever bending, we obtain a Line. Because we cannot draw an infinite line on paper, we place arrowheads at both ends of our drawing. If we fix one endpoint O and extend the segment endlessly in only one direction through a point A, we get a Ray OA (like a beam of light emerging from a torch).',
      ],
      'c6-m2-t2': [
        'Whenever two rays share a common starting point, or two line segments meet at a corner, they form an Angle. Dynamically, an angle measures the amount of turn (rotation) needed to bring one ray onto the other around the vertex. For example, opening a book, swinging a door on its hinges, or the turning of clock hands all illustrate angles as rotations.',
        'Why are there 360 degrees in a full circle? The number 360 was chosen by ancient astronomers and mathematicians because 360 is highly composite—it is divisible evenly by 2, 3, 4, 5, 6, 8, 9, 10, 12, 15, 18, 20, 24, 30, 36, 40, 45, 60, 72, 90, 120, and 180! This makes dividing a circle into halves (180°), quarters (90°), sixths (60°), eighths (45°), or twelfths (30°) exact without fractions.',
      ],
    },
    additionalTopics: [
      {
        id: 'c6-m2-t3',
        title: '2.3 Using a Protractor: Measuring & Drawing Angles Step-by-Step',
        explanation: [
          'A semicircular protractor is calibrated from 0° to 180° along two curved scales: an Inner Scale (running anticlockwise from right to left) and an Outer Scale (running clockwise from left to right). At any mark on the rim, the sum of the inner scale reading and the outer scale reading is always 180°.',
          'To measure an angle ∠AOB accurately: (1) Place the midpoint (centre mark) of the protractor’s straight baseline directly on the vertex O. (2) Align the 0° baseline of the protractor along one arm OA. (3) Check which scale has 0° lying on arm OA, and follow that same scale around the rim to read the degree mark where the second arm OB crosses.',
          'You can also find the angle between two rays when neither ray is aligned with 0°: simply read the degree marks where both rays cross the same scale and take their positive difference! For example, if one ray is at 35° and the other is at 115° on the inner scale, the angle between them is 115° - 35° = 80°.',
        ],
        keyPoints: [
          'Inner scale + Outer scale reading at the same tick mark = 180°.',
          'Always verify your measurement by visual estimation first: if an angle clearly looks acute (< 90°), its measure cannot be 130°!',
          'To draw a reflex angle θ (where 180° < θ < 360°), draw the interior angle (360° - θ) and mark the outer arc around the vertex.',
        ],
        examples: [
          {
            id: 'c6-m2-ex4',
            difficulty: 'Medium',
            question: 'A wheel has 24 equally spaced spokes (like the Ashoka Chakra). What is the angle between any two adjacent spokes?',
            steps: [
              'A complete rotation around the hub of the wheel measures 360°.',
              'The 24 equally spaced spokes divide the 360° circle into 24 equal angles.',
              'Angle between two adjacent spokes = 360° ÷ 24 = 15°.',
            ],
            finalAnswer: '15°',
          },
        ],
      },
    ],
    importantFacts: [
      'In the Ashoka Chakra on the Indian National Flag, 24 spokes divide 360° into 24 equal acute angles of 15° each.',
      'The minute hand of a clock turns 360° in 60 minutes, which is 6° per minute. The hour hand turns 30° in 60 minutes, which is 0.5° per minute.',
      'Two lines in the same plane that intersect at a right angle (90°) are called Perpendicular Lines.',
    ],
    diagramsExplained: [
      {
        title: 'Semicircular Protractor Dual-Scale Alignment Diagram',
        description:
          'Shows a semicircular protractor centered at vertex O of ∠AOB. Arm OA points to the right along the 0° mark of the inner scale. Arm OB passes through the mark labeled 60° on the inner scale and 120° on the outer scale. Because OA is at 0° on the inner scale, the correct measure is 60° (acute).',
        keyLabels: ['Vertex O at Center Crosshair', 'Base Ray OA at 0°', 'Inner Scale (0° to 180° Anticlockwise)', 'Outer Scale (0° to 180° Clockwise)'],
      },
    ],
    distinctions: [
      {
        title: 'Line Segment vs Ray vs Line',
        items: [
          'Line Segment AB: Has 2 fixed endpoints, definite measurable length, cannot be extended.',
          'Ray OA: Has 1 fixed starting point (O), extends endlessly in one direction, infinite length.',
          'Line AB: Has 0 endpoints, extends endlessly in both directions, infinite length.',
        ],
      },
    ],
    additionalPracticeQuestions: [
      {
        id: 'c6-m2-pq2',
        question: 'Through how many degrees does the minute hand of a clock turn in 20 minutes?',
        answer: '120°',
        explanation: 'In 60 minutes, the minute hand turns 360° (6° per minute). In 20 minutes, it turns 20 × 6° = 120°.',
      },
      {
        id: 'c6-m2-pq3',
        question: 'State the type of angle formed between the North and South-East directions on a magnetic compass.',
        answer: '135° (Obtuse Angle)',
        explanation: 'North to East is 90°, and East to South-East is half of 90° = 45°. Total angle = 90° + 45° = 135°, which is obtuse.',
      },
    ],
  },
};
