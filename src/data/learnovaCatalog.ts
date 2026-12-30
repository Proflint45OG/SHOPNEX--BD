import { BadgeDef, Course, DailyChallenge, SubjectMeta } from '../learnovaTypes';

export const LEARNOVA_HERO_IMAGE = '/src/assets/images/learnova_hero_campus_1798634832975.jpg';

const IMG_MATH = '/src/assets/images/learnova_cat_math_1798634832970.jpg';
const IMG_SCIENCE = '/src/assets/images/learnova_cat_science_1798634833078.jpg';
const IMG_CS = '/src/assets/images/learnova_cat_cs_1798634833078.jpg';
const IMG_HISTORY = '/src/assets/images/learnova_cat_history_1798634833766.jpg';

export const SUBJECTS: SubjectMeta[] = [
  { id: 'mathematics', name: 'Mathematics', tagline: 'Algebra, calculus & probability', iconName: 'Sigma', accentClass: 'text-blue-600 dark:text-blue-400' },
  { id: 'science', name: 'Science', tagline: 'Physics, optics & cellular biology', iconName: 'Atom', accentClass: 'text-violet-600 dark:text-violet-400' },
  { id: 'english', name: 'English', tagline: 'Rhetoric, essays & precision grammar', iconName: 'Feather', accentClass: 'text-indigo-600 dark:text-indigo-400' },
  { id: 'computer-science', name: 'Computer Science', tagline: 'Algorithms, systems & architecture', iconName: 'Cpu', accentClass: 'text-cyan-600 dark:text-cyan-400' },
  { id: 'history', name: 'History', tagline: 'Revolutions, trade & civilizations', iconName: 'Landmark', accentClass: 'text-amber-600 dark:text-amber-400' },
  { id: 'general-knowledge', name: 'General Knowledge', tagline: 'Geography, economics & world literacy', iconName: 'Globe2', accentClass: 'text-emerald-600 dark:text-emerald-400' },
  { id: 'programming', name: 'Programming', tagline: 'TypeScript, React & Python mastery', iconName: 'Code2', accentClass: 'text-purple-600 dark:text-purple-400' },
];

export const BADGES: BadgeDef[] = [
  { id: 'first-lesson', title: 'First Spark', description: 'Complete your very first interactive lesson.', iconName: 'Sparkles', criteriaLabel: '1 lesson completed' },
  { id: 'quiz-starter', title: 'Quiz Challenger', description: 'Submit your first graded quiz or exam.', iconName: 'Brain', criteriaLabel: '1 quiz completed' },
  { id: 'perfect-score', title: 'Precision Mind', description: 'Score 100% on any Learnova quiz.', iconName: 'Target', criteriaLabel: '100% quiz score' },
  { id: 'streak-3', title: 'Momentum Builder', description: 'Maintain a 3-day active study streak.', iconName: 'Flame', criteriaLabel: '3-day streak' },
  { id: 'xp-250', title: 'Rising Scholar', description: 'Earn 250 total XP across lessons and quizzes.', iconName: 'Award', criteriaLabel: '250 XP earned' },
  { id: 'xp-750', title: 'Deep Thinker', description: 'Reach 750 XP on your learning journey.', iconName: 'Crown', criteriaLabel: '750 XP earned' },
];

export const DAILY_CHALLENGE: DailyChallenge = {
  id: 'daily-2026-12-30',
  title: 'Today’s Quick Logic Challenge',
  subjectId: 'computer-science',
  xpBonus: 50,
  question: {
    id: 'dc-q1',
    type: 'mcq',
    prompt: 'What is the average time complexity of searching for a target value in a sorted array using Binary Search?',
    options: ['O(n)', 'O(log n)', 'O(n log n)', 'O(1)'],
    correctIndex: 1,
    explanation: 'Binary search halves the remaining search space on every comparison, yielding logarithmic time complexity O(log n).',
  },
};

export const COURSES: Course[] = [
  {
    id: 'math-calculus-intuition',
    subjectId: 'mathematics',
    title: 'Functions, Quadratics & Calculus Intuition',
    subtitle: 'See equations move instead of memorizing symbols',
    description: 'Build rock-solid intuition for algebraic transformations, quadratic parabolas, rates of change, and derivatives using interactive graphs and worked steps.',
    difficulty: 'Intermediate',
    instructor: 'Dr. Elena Rostova',
    estimatedHours: 6,
    xpReward: 240,
    rating: 4.9,
    enrolledLabel: '14,280 learners',
    image: IMG_MATH,
    visualTone: 'blue',
    featured: true,
    chapters: [
      {
        id: 'ch-m1',
        title: 'Chapter 1: Modeling Curves & Quadratics',
        lessons: [
          {
            id: 'ls-m1-1',
            title: 'How Coefficients Shape a Parabola',
            durationMin: 12,
            summary: 'Explore how leading coefficient a, linear slope b, and intercept c move and stretch a quadratic curve in real time.',
            bodyParagraphs: [
              'Every quadratic function follows the standard form f(x) = ax² + bx + c. Rather than treating a, b, and c as abstract letters, think of them as physical dials controlling curvature, horizontal tilt, and vertical elevation.',
              'When a is positive, the parabola opens upward and forms a minimum valley—ideal for minimizing cost or error. When a flips negative, it opens downward and forms a peak—perfect for projectile arcs or maximizing profit.',
            ],
            formulaOrCode: {
              label: 'Vertex Coordinate Formula',
              content: 'xᵥ = -b / (2a)   ·   f(x) = a(x - h)² + k',
            },
            keyTakeaways: [
              'Increasing |a| makes the parabola narrower and steeper.',
              'Changing c shifts the entire curve purely vertically.',
              'The discriminant Δ = b² - 4ac reveals the number of real roots.',
            ],
            interactive: {
              kind: 'parabola',
              title: 'Interactive Quadratic Explorer',
              description: 'Drag sliders for a, b, and c to observe vertex position and real-time roots.',
            },
          },
          {
            id: 'ls-m1-2',
            title: 'Instantaneous Rate of Change (Derivatives)',
            durationMin: 15,
            summary: 'Transition from average slope between two points to the exact tangent line slope at a single instant.',
            bodyParagraphs: [
              'A speedometer in a car does not tell you your average speed over an entire trip—it measures your instantaneous velocity right now. Calculus generalizes that exact idea to any smooth curve.',
              'By shrinking the horizontal step h toward zero, a secant line pivots into a tangent line whose slope equals the derivative f′(x).',
            ],
            formulaOrCode: {
              label: 'Power Rule Shortcut',
              content: 'd/dx [ xⁿ ] = n · xⁿ⁻¹    (e.g., d/dx [ 3x² + 5x ] = 6x + 5)',
            },
            keyTakeaways: [
              'Average rate of change uses a secant line across two inputs.',
              'Derivative f′(x) equals zero at local maxima and minima.',
            ],
          },
        ],
      },
    ],
    quiz: {
      id: 'qz-math-1',
      title: 'Quadratics & Derivatives Checkpoint',
      questions: [
        { id: 'qm1', type: 'mcq', prompt: 'If f(x) = -2x² + 4x + 1, which way does the parabola open?', options: ['Upward', 'Downward', 'Leftward', 'Rightward'], correctIndex: 1, explanation: 'Because the leading coefficient a = -2 is negative, the curve opens downward.' },
        { id: 'qm2', type: 'mcq', prompt: 'What is the derivative of f(x) = 4x³?', options: ['4x²', '12x²', '12x³', 'x⁴'], correctIndex: 1, explanation: 'By the power rule, multiply by 3 and reduce the exponent by 1: 4 × 3x² = 12x².' },
        { id: 'qm3', type: 'boolean', prompt: 'True or False: When a quadratic has discriminant b² - 4ac = 0, it touches the x-axis at exactly one point.', options: ['True', 'False'], correctIndex: 0, explanation: 'A zero discriminant means the two roots collapse into a single repeated real root at the vertex.' },
        { id: 'qm4', type: 'mcq', prompt: 'For f(x) = x² - 6x + 8, what is the x-coordinate of the vertex?', options: ['x = -3', 'x = 3', 'x = 6', 'x = 2'], correctIndex: 1, explanation: 'Using xᵥ = -b / (2a) = -(-6) / (2×1) = 3.' },
      ],
    },
  },
  {
    id: 'math-probability-lab',
    subjectId: 'mathematics',
    title: 'Probability, Bayes & Smart Decisions',
    subtitle: 'Quantify uncertainty and interpret statistics clearly',
    description: 'Master conditional probability, expected value, and real-world data distributions without getting tripped up by counterintuitive odds.',
    difficulty: 'Beginner',
    instructor: 'Prof. Marcus Chen',
    estimatedHours: 4,
    xpReward: 180,
    rating: 4.8,
    enrolledLabel: '9,140 learners',
    visualTone: 'indigo',
    chapters: [
      {
        id: 'ch-mp1',
        title: 'Chapter 1: Foundations of Chance',
        lessons: [
          {
            id: 'ls-mp1-1',
            title: 'Independent Events & Expected Value',
            durationMin: 10,
            summary: 'Calculate long-run averages for games, investments, and everyday risk.',
            bodyParagraphs: [
              'Expected value weights every possible outcome by its probability. Over many repeated trials, your average result gravitates toward this weighted center.',
            ],
            formulaOrCode: { label: 'Expected Value', content: 'E[X] = Σ xᵢ · P(xᵢ)' },
            keyTakeaways: ['Multiply outcome value by its probability.', 'Independent events do not alter one another’s odds.'],
          },
        ],
      },
    ],
    quiz: {
      id: 'qz-prob-1',
      title: 'Probability Essentials Quiz',
      questions: [
        { id: 'qp1', type: 'mcq', prompt: 'What is the probability of flipping two Heads in a row on a fair coin?', options: ['1/2', '1/3', '1/4', '3/4'], correctIndex: 2, explanation: 'Independent events multiply: (1/2) × (1/2) = 1/4.' },
        { id: 'qp2', type: 'boolean', prompt: 'True or False: The sum of probabilities for all mutually exclusive outcomes in a sample space equals 1.', options: ['True', 'False'], correctIndex: 0, explanation: 'Every possible outcome combined accounts for 100% (1.0) of the probability space.' },
        { id: 'qp3', type: 'mcq', prompt: 'Which measure of central tendency is least affected by extreme outliers?', options: ['Mean', 'Median', 'Range', 'Variance'], correctIndex: 1, explanation: 'The median depends only on the middle ordered value, so extreme outliers barely move it.' },
      ],
    },
  },
  {
    id: 'science-optics-waves',
    subjectId: 'science',
    title: 'Light, Optics & Wave Physics',
    subtitle: 'Understand refraction, interference, and the EM spectrum',
    description: 'Discover how waves carry energy through prisms, lenses, and optical fibers—the same physics powering global high-speed internet.',
    difficulty: 'Intermediate',
    instructor: 'Dr. Priya Nair',
    estimatedHours: 5,
    xpReward: 220,
    rating: 4.9,
    enrolledLabel: '11,600 learners',
    image: IMG_SCIENCE,
    visualTone: 'purple',
    featured: true,
    chapters: [
      {
        id: 'ch-s1',
        title: 'Chapter 1: Wave Behavior & Prisms',
        lessons: [
          {
            id: 'ls-s1-1',
            title: 'Frequency, Wavelength & Harmonic Motion',
            durationMin: 14,
            summary: 'Manipulate amplitude and frequency to see how light and sound waves carry energy.',
            bodyParagraphs: [
              'Every wave repeats a rhythmic pattern characterized by amplitude (peak height), wavelength (distance per cycle), and frequency (cycles per second, measured in Hertz).',
              'In a vacuum, electromagnetic waves always travel at the speed of light c ≈ 3.0 × 10⁸ m/s, so higher frequency necessarily means shorter wavelength.',
            ],
            formulaOrCode: { label: 'Universal Wave Equation', content: 'v = f · λ    (Speed = Frequency × Wavelength)' },
            keyTakeaways: [
              'Violet light carries higher frequency and energy than red light.',
              'Amplitude governs intensity/brightness, not color.',
            ],
            interactive: {
              kind: 'wave',
              title: 'Live Wave Visualizer',
              description: 'Adjust wave amplitude and frequency to observe harmonic oscillation.',
            },
          },
          {
            id: 'ls-s1-2',
            title: 'Refraction & Dispersion Through Glass',
            durationMin: 11,
            summary: 'Why a crystal prism separates pure white sunlight into a full rainbow spectrum.',
            bodyParagraphs: [
              'When light crosses from air into denser glass, its speed changes and the wavefront bends according to Snell’s Law. Because shorter violet wavelengths slow down slightly more than red wavelengths, white light fans into distinct colors.',
            ],
            keyTakeaways: ['Bending depends on refractive index n.', 'Total internal reflection powers fiber-optic cables.'],
          },
        ],
      },
    ],
    quiz: {
      id: 'qz-sci-1',
      title: 'Optics & Wave Physics Quiz',
      questions: [
        { id: 'qs1', type: 'mcq', prompt: 'Which color in the visible spectrum has the highest frequency?', options: ['Red', 'Yellow', 'Green', 'Violet'], correctIndex: 3, explanation: 'Violet has the shortest visible wavelength (~400nm), so it oscillates at the highest frequency.' },
        { id: 'qs2', type: 'mcq', prompt: 'According to v = f · λ, if wave speed stays constant and frequency doubles, what happens to wavelength?', options: ['Doubles', 'Halves', 'Stays the same', 'Quadruples'], correctIndex: 1, explanation: 'Frequency and wavelength are inversely proportional at constant wave speed.' },
        { id: 'qs3', type: 'boolean', prompt: 'True or False: Sound waves can travel freely through the vacuum of outer space.', options: ['True', 'False'], correctIndex: 1, explanation: 'Sound is a mechanical wave requiring a material medium (air, liquid, or solid) to propagate.' },
      ],
    },
  },
  {
    id: 'science-cell-genetics',
    subjectId: 'science',
    title: 'Cellular Biology & DNA Fundamentals',
    subtitle: 'From ATP energy engines to modern CRISPR concepts',
    description: 'Walk inside the living cell to uncover how organelles coordinate protein synthesis, cellular respiration, and genetic inheritance.',
    difficulty: 'Beginner',
    instructor: 'Dr. Liam O’Connor',
    estimatedHours: 5,
    xpReward: 190,
    rating: 4.8,
    enrolledLabel: '8,450 learners',
    visualTone: 'emerald',
    chapters: [
      {
        id: 'ch-sb1',
        title: 'Chapter 1: Cell Architecture',
        lessons: [
          {
            id: 'ls-sb1-1',
            title: 'DNA Base Pairing & Transcription',
            durationMin: 12,
            summary: 'Decode how A, T, C, and G nucleotides store blueprints for every living organism.',
            bodyParagraphs: [
              'DNA forms a double helix held together by complementary hydrogen bonds: Adenine pairs with Thymine, and Cytosine pairs with Guanine.',
            ],
            keyTakeaways: ['A pairs with T (or U in RNA).', 'C pairs with G.'],
          },
        ],
      },
    ],
    quiz: {
      id: 'qz-bio-1',
      title: 'Biology & DNA Quick Check',
      questions: [
        { id: 'qb1', type: 'mcq', prompt: 'Which organelle is responsible for generating most of a cell’s ATP?', options: ['Ribosome', 'Mitochondrion', 'Golgi apparatus', 'Lysosome'], correctIndex: 1, explanation: 'Mitochondria perform aerobic cellular respiration to synthesize ATP.' },
        { id: 'qb2', type: 'boolean', prompt: 'True or False: In DNA, Adenine (A) always pairs with Guanine (G).', options: ['True', 'False'], correctIndex: 1, explanation: 'In DNA, A pairs with T and C pairs with G.' },
      ],
    },
  },
  {
    id: 'cs-algorithms-structures',
    subjectId: 'computer-science',
    title: 'Algorithms, Complexity & Data Structures',
    subtitle: 'Think like a systems engineer about speed and scale',
    description: 'Analyze Big-O growth rates, hash maps, trees, graphs, and sorting strategies with visual comparisons that make technical interviews effortless.',
    difficulty: 'Intermediate',
    instructor: 'Kenji Takahashi',
    estimatedHours: 7,
    xpReward: 260,
    rating: 4.9,
    enrolledLabel: '19,820 learners',
    image: IMG_CS,
    visualTone: 'cyan',
    featured: true,
    chapters: [
      {
        id: 'ch-cs1',
        title: 'Chapter 1: Big-O & Efficient Search',
        lessons: [
          {
            id: 'ls-cs1-1',
            title: 'Visualizing Time Complexity Growth',
            durationMin: 14,
            summary: 'Compare O(1), O(log n), O(n), O(n log n), and O(n²) as input size scales to thousands of items.',
            bodyParagraphs: [
              'Big-O notation measures how an algorithm’s work grows as the input size n gets very large. Choosing an O(n log n) sort over an O(n²) sort can turn a 10-minute wait into a 10-millisecond snap.',
              'Drag the dataset size slider below to witness how dramatically quadratic growth diverges from logarithmic and linear strategies.',
            ],
            formulaOrCode: {
              label: 'Binary Search (TypeScript)',
              isCode: true,
              content: `function binarySearch(arr: number[], target: number): number {\n  let left = 0, right = arr.length - 1;\n  while (left <= right) {\n    const mid = Math.floor((left + right) / 2);\n    if (arr[mid] === target) return mid;\n    if (arr[mid] < target) left = mid + 1;\n    else right = mid - 1;\n  }\n  return -1;\n}`,
            },
            keyTakeaways: [
              'Hash tables give O(1) average lookup.',
              'Sorted arrays enable O(log n) binary search.',
              'Avoid nested loops on huge datasets when a map suffices.',
            ],
            interactive: {
              kind: 'complexity',
              title: 'Algorithm Growth Simulator',
              description: 'Scale input size N to compare operation counts across four classic Big-O classes.',
            },
          },
        ],
      },
    ],
    quiz: {
      id: 'qz-cs-1',
      title: 'Algorithms & Big-O Mastery Quiz',
      questions: [
        { id: 'qcs1', type: 'mcq', prompt: 'Which data structure follows the Last-In, First-Out (LIFO) principle?', options: ['Queue', 'Stack', 'Hash Map', 'Linked List'], correctIndex: 1, explanation: 'A Stack pushes and pops items from the same top end (LIFO).' },
        { id: 'qcs2', type: 'mcq', prompt: 'What is the average lookup time complexity of a well-sized Hash Table?', options: ['O(1)', 'O(log n)', 'O(n)', 'O(n²)'], correctIndex: 0, explanation: 'Hash functions map keys directly to bucket indices in constant average time.' },
        { id: 'qcs3', type: 'boolean', prompt: 'True or False: Merge Sort has worst-case time complexity of O(n log n).', options: ['True', 'False'], correctIndex: 0, explanation: 'Merge Sort consistently divides arrays in half and merges linearly across log n levels.' },
      ],
    },
  },
  {
    id: 'programming-typescript-react',
    subjectId: 'programming',
    title: 'Modern TypeScript & React Architecture',
    subtitle: 'Build type-safe, accessible web apps from scratch',
    description: 'Master strict TypeScript types, reusable React components, custom hooks, and state architecture used by leading engineering teams.',
    difficulty: 'Intermediate',
    instructor: 'Sofia Alvarez',
    estimatedHours: 8,
    xpReward: 280,
    rating: 4.9,
    enrolledLabel: '22,410 learners',
    visualTone: 'purple',
    featured: true,
    chapters: [
      {
        id: 'ch-pr1',
        title: 'Chapter 1: Type Safety & State',
        lessons: [
          {
            id: 'ls-pr1-1',
            title: 'Discriminated Unions & Predictable UI',
            durationMin: 16,
            summary: 'Eliminate impossible UI states using clean TypeScript union types.',
            bodyParagraphs: [
              'Instead of juggling separate booleans like isLoading, hasError, and isSuccess, model async requests as a single discriminated union. TypeScript guarantees you handle every state exhaustively.',
            ],
            formulaOrCode: {
              label: 'Discriminated Union Pattern',
              isCode: true,
              content: `type RequestState<T> =\n  | { status: 'idle' }\n  | { status: 'loading' }\n  | { status: 'error'; message: string }\n  | { status: 'success'; data: T };`,
            },
            keyTakeaways: ['One status field prevents conflicting boolean flags.', 'Type narrowing makes JSX cleaner and safer.'],
          },
        ],
      },
    ],
    quiz: {
      id: 'qz-pr-1',
      title: 'TypeScript & React Quiz',
      questions: [
        { id: 'qpr1', type: 'mcq', prompt: 'Which React hook is best for memoizing an expensive derived value?', options: ['useEffect', 'useMemo', 'useRef', 'useId'], correctIndex: 1, explanation: 'useMemo caches the computed result and only recalculates when its dependencies change.' },
        { id: 'qpr2', type: 'boolean', prompt: 'True or False: React state updates must never mutate existing arrays or objects directly.', options: ['True', 'False'], correctIndex: 0, explanation: 'Immutable updates let React detect reference changes reliably and schedule accurate re-renders.' },
      ],
    },
  },
  {
    id: 'history-modern-revolutions',
    subjectId: 'history',
    title: 'Age of Exploration & Modern Revolutions',
    subtitle: 'Trace the ideas and trade routes that shaped today’s world',
    description: 'Examine how maritime navigation, the printing press, the Enlightenment, and industrial breakthroughs transformed societies across continents.',
    difficulty: 'Beginner',
    instructor: 'Dr. Arthur Pendelton',
    estimatedHours: 5,
    xpReward: 200,
    rating: 4.8,
    enrolledLabel: '7,620 learners',
    image: IMG_HISTORY,
    visualTone: 'amber',
    chapters: [
      {
        id: 'ch-h1',
        title: 'Chapter 1: Connections & Knowledge',
        lessons: [
          {
            id: 'ls-h1-1',
            title: 'How the Printing Press Accelerated Science',
            durationMin: 13,
            summary: 'Explore why movable type unleashed rapid literacy and scientific peer review.',
            bodyParagraphs: [
              'Before movable type expanded in the 15th century, copying a single manuscript took months by hand. Mass-printed books slashed costs, preserved diagrams faithfully, and allowed thinkers across Europe and Asia to critique and build upon each other’s work.',
            ],
            keyTakeaways: ['Information reproduction shifted from linear to exponential.', 'Standardized texts fueled modern universities.'],
          },
        ],
      },
    ],
    quiz: {
      id: 'qz-his-1',
      title: 'World History Checkpoint',
      questions: [
        { id: 'qh1', type: 'mcq', prompt: 'In which century did the First Industrial Revolution begin in Britain?', options: ['16th century', '17th century', '18th century', '20th century'], correctIndex: 2, explanation: 'Mechanized textiles and steam power took off in the mid-to-late 18th century.' },
        { id: 'qh2', type: 'boolean', prompt: 'True or False: The Silk Road was only a single road carrying exclusively silk.', options: ['True', 'False'], correctIndex: 1, explanation: 'It was an interconnected network of land and sea routes carrying paper, spices, glassware, ideas, and astronomy.' },
      ],
    },
  },
  {
    id: 'english-academic-rhetoric',
    subjectId: 'english',
    title: 'Academic Writing & Persuasive Rhetoric',
    subtitle: 'Write clear, compelling essays and research arguments',
    description: 'Strengthen thesis statements, paragraph cohesion, active voice, and critical evaluation to communicate ideas with executive clarity.',
    difficulty: 'Beginner',
    instructor: 'Hannah Lindholm',
    estimatedHours: 4,
    xpReward: 170,
    rating: 4.8,
    enrolledLabel: '10,330 learners',
    visualTone: 'indigo',
    chapters: [
      {
        id: 'ch-e1',
        title: 'Chapter 1: Clarity & Structure',
        lessons: [
          {
            id: 'ls-e1-1',
            title: 'Crafting High-Impact Thesis Statements',
            durationMin: 11,
            summary: 'Turn vague topic descriptions into arguable, specific central claims.',
            bodyParagraphs: [
              'A strong thesis does not merely announce your topic—it takes a defensible stance and previews the analytical spine of your essay.',
            ],
            keyTakeaways: ['Avoid phrases like "This essay will talk about."', 'Connect your claim directly to a "because" mechanism.'],
          },
        ],
      },
    ],
    quiz: {
      id: 'qz-eng-1',
      title: 'Writing & Rhetoric Quiz',
      questions: [
        { id: 'qe1', type: 'mcq', prompt: 'Which sentence uses the active voice?', options: ['The experiment was completed by the team.', 'The team completed the experiment.', 'A report was written yesterday.', 'Mistakes were made in the calculation.'], correctIndex: 1, explanation: 'In active voice, the subject ("The team") directly performs the action ("completed").' },
        { id: 'qe2', type: 'boolean', prompt: 'True or False: A good thesis statement should be debatable rather than a plain factual statement.', options: ['True', 'False'], correctIndex: 0, explanation: 'A thesis makes an interpretive claim that requires evidence and reasoning to defend.' },
      ],
    },
  },
  {
    id: 'gk-finance-geography',
    subjectId: 'general-knowledge',
    title: 'Financial Literacy & Global Economics',
    subtitle: 'Master compounding, inflation, and world geography',
    description: 'Practical knowledge for life: understand compound interest, diversification, GDP, inflation, and key geopolitical regions.',
    difficulty: 'Beginner',
    instructor: 'David Okafor',
    estimatedHours: 4,
    xpReward: 190,
    rating: 4.9,
    enrolledLabel: '15,490 learners',
    visualTone: 'emerald',
    chapters: [
      {
        id: 'ch-gk1',
        title: 'Chapter 1: Money & Time',
        lessons: [
          {
            id: 'ls-gk1-1',
            title: 'The Mathematics of Compound Interest',
            durationMin: 10,
            summary: 'See visually why starting early dramatically multiplies long-term savings.',
            bodyParagraphs: [
              'Compound interest means earning returns not just on your original principal, but also on previously accumulated returns. Use the interactive slider to compare linear saving versus exponential compounding.',
            ],
            formulaOrCode: { label: 'Compound Growth', content: 'A = P · (1 + r)ᵗ' },
            keyTakeaways: ['Time in the market magnifies compounding curves.', 'The Rule of 72 estimates doubling time: 72 ÷ rate%.'],
            interactive: {
              kind: 'compound',
              title: 'Compound Interest Simulator',
              description: 'Adjust starting amount, annual rate, and years to visualize wealth growth.',
            },
          },
        ],
      },
    ],
    quiz: {
      id: 'qz-gk-1',
      title: 'Economics & Global Literacy Quiz',
      questions: [
        { id: 'qgk1', type: 'mcq', prompt: 'Using the Rule of 72, roughly how many years does it take for money to double at 8% annual return?', options: ['6 years', '9 years', '12 years', '16 years'], correctIndex: 1, explanation: '72 ÷ 8 = 9 years.' },
        { id: 'qgk2', type: 'boolean', prompt: 'True or False: Inflation increases the purchasing power of cash sitting in a zero-interest drawer.', options: ['True', 'False'], correctIndex: 1, explanation: 'Inflation raises average prices over time, reducing the purchasing power of idle cash.' },
      ],
    },
  },
];

export function getCourseById(id: string): Course | undefined {
  return COURSES.find((c) => c.id === id);
}

export function getSubjectById(id: string): SubjectMeta | undefined {
  return SUBJECTS.find((s) => s.id === id);
}

export function getAllLessonCount(course: Course): number {
  return course.chapters.reduce((sum, ch) => sum + ch.lessons.length, 0);
}
