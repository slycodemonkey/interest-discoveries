export interface GameState {
  engagement: number
  peakEngagement: number
  isActive: boolean
  conversationCount: number
  topicsDiscussed: string[]
  difficulty: "demo" | "easy" | "normal" | "hard"
  score: number
  achievements: Achievement[]
  streakCount: number
  lastEngagementChange: number
  aiName: string
  lowEngagementStreak: number
  aiInterests: string[]
  discoveredInterests: string[]
  startTime?: Date
  endTime?: Date
  messages: Message[] // Added messages array to GameState
  mood: "shy" | "neutral" | "interested" | "excited"
  conversationHistory: Array<{ role: "user" | "assistant"; content: string }>
  gameMode: "casual" | "speed_dating" | "deep_connection"
  timeRemaining?: number
  highScore?: number
  isNewHighScore?: boolean
  gameStartTime?: Date
  gameDuration?: number
  lastInterestDiscoveryTime?: Date
}

export interface Achievement {
  id: string
  name: string
  description: string
  unlocked: boolean
  unlockedAt?: Date
}

export interface Message {
  id: string
  text: string
  sender: "user" | "ai"
  timestamp: Date
  engagementChange?: number
  engagementReason?: string // Added reason for engagement changes
  mood?: "shy" | "neutral" | "interested" | "excited"
}

export interface GameSettings {
  difficulty: "demo" | "easy" | "normal" | "hard"
  startingEngagement: number
  decayRate: number
  decayDelay: number
  minEngagement: number
}

export type GameMode = "casual" | "speed_dating" | "deep_connection"

const DEMO_INTERESTS = [
  "Kickboxing",
  "Writing fantasy novels",
  "Bird Watching",
  "Painting",
  "Baking",
  "Broadway Shows",
  "Stargazing",
  "Mineral Collecting",
  "Chess",
  "Sudoku",
]

export const generateAIInterests = () => {
  const interestCategories = {
    outdoor: [
      "hiking",
      "camping",
      "rock climbing",
      "mountain biking",
      "trail running",
      "kayaking",
      "canoeing",
      "rafting",
      "skiing",
      "snowboarding",
      "surfing",
      "paddleboarding",
      "fishing",
      "hunting",
      "birdwatching",
      "nature photography",
      "geocaching",
      "orienteering",
      "backpacking",
      "wilderness survival",
      "outdoor cooking",
      "stargazing",
      "astronomy",
      "gardening",
      "farming",
      "beekeeping",
      "horseback riding",
      "cycling",
      "running",
      "jogging",
      "walking",
      "parkour",
      "skateboarding",
      "rollerblading",
      "frisbee",
      "ultimate frisbee",
      "disc golf",
      "golf",
      "tennis",
      "badminton",
      "volleyball",
      "beach volleyball",
      "soccer",
      "football",
      "baseball",
      "softball",
      "basketball",
      "outdoor yoga",
    ],
    indoor: [
      "reading",
      "writing",
      "journaling",
      "poetry",
      "creative writing",
      "blogging",
      "painting",
      "drawing",
      "sketching",
      "watercolor",
      "oil painting",
      "acrylic painting",
      "digital art",
      "graphic design",
      "illustration",
      "calligraphy",
      "pottery",
      "ceramics",
      "sculpture",
      "woodworking",
      "carpentry",
      "furniture making",
      "jewelry making",
      "knitting",
      "crocheting",
      "sewing",
      "quilting",
      "embroidery",
      "cross-stitch",
      "origami",
      "paper crafts",
      "scrapbooking",
      "card making",
      "candle making",
      "soap making",
      "cooking",
      "baking",
      "pastry making",
      "bread making",
      "wine making",
      "brewing",
      "mixology",
      "coffee roasting",
      "tea blending",
      "indoor plants",
      "houseplants",
      "terrariums",
    ],
    music: [
      "playing guitar",
      "playing piano",
      "playing violin",
      "playing drums",
      "playing bass",
      "playing saxophone",
      "playing trumpet",
      "playing flute",
      "playing clarinet",
      "playing harmonica",
      "singing",
      "songwriting",
      "music production",
      "audio engineering",
      "DJing",
      "beatboxing",
      "classical music",
      "jazz",
      "rock music",
      "pop music",
      "electronic music",
      "hip hop",
      "country music",
      "folk music",
      "blues",
      "reggae",
      "world music",
      "opera",
      "musical theater",
      "choir",
      "band",
      "orchestra",
      "music theory",
      "music history",
      "vinyl collecting",
      "concert going",
      "music festivals",
      "karaoke",
      "open mic nights",
      "busking",
      "music teaching",
    ],
    technology: [
      "programming",
      "web development",
      "mobile app development",
      "game development",
      "artificial intelligence",
      "machine learning",
      "data science",
      "cybersecurity",
      "blockchain",
      "cryptocurrency",
      "robotics",
      "3D printing",
      "electronics",
      "Arduino",
      "Raspberry Pi",
      "home automation",
      "smart home",
      "virtual reality",
      "augmented reality",
      "computer building",
      "hardware repair",
      "software testing",
      "database management",
      "cloud computing",
      "network administration",
      "tech blogging",
      "coding tutorials",
      "open source",
      "hackathons",
      "tech meetups",
      "gadget collecting",
      "vintage computers",
      "retro gaming",
      "emulation",
      "tech podcasts",
      "tech news",
      "startup culture",
      "entrepreneurship",
      "digital marketing",
      "SEO",
      "social media",
      "content creation",
    ],
    fitness: [
      "weightlifting",
      "powerlifting",
      "bodybuilding",
      "crossfit",
      "yoga",
      "pilates",
      "martial arts",
      "boxing",
      "kickboxing",
      "muay thai",
      "jiu jitsu",
      "karate",
      "taekwondo",
      "judo",
      "wrestling",
      "fencing",
      "archery",
      "swimming",
      "diving",
      "water polo",
      "triathlon",
      "marathon running",
      "sprinting",
      "track and field",
      "gymnastics",
      "dance",
      "ballet",
      "hip hop dance",
      "salsa",
      "ballroom dancing",
      "swing dancing",
      "tango",
      "breakdancing",
      "pole dancing",
      "aerial arts",
      "circus arts",
      "acrobatics",
      "parkour",
      "calisthenics",
      "stretching",
      "breathwork",
      "nutrition",
      "meal prep",
      "fitness coaching",
    ],
    social: [
      "board games",
      "card games",
      "chess",
      "checkers",
      "poker",
      "bridge",
      "scrabble",
      "trivia",
      "pub quizzes",
      "escape rooms",
      "murder mystery",
      "role playing games",
      "dungeons and dragons",
      "larping",
      "cosplay",
      "conventions",
      "meetups",
      "networking",
      "public speaking",
      "toastmasters",
      "debate",
      "book clubs",
      "wine tasting",
      "beer tasting",
      "whiskey tasting",
      "cooking classes",
      "art classes",
      "dance classes",
      "language exchange",
      "volunteering",
      "community service",
      "charity work",
      "fundraising",
      "activism",
      "political campaigns",
      "local government",
      "neighborhood watch",
      "community gardening",
      "mentoring",
    ],
    creative: [
      "filmmaking",
      "video editing",
      "photography",
      "photo editing",
      "animation",
      "stop motion",
      "claymation",
      "screenwriting",
      "storytelling",
      "improv",
      "stand-up comedy",
      "magic tricks",
      "puppetry",
      "voice acting",
      "podcasting",
      "radio",
      "theater",
      "acting",
      "directing",
      "stage design",
      "costume design",
      "makeup artistry",
      "special effects",
      "prop making",
      "model building",
      "miniatures",
      "dioramas",
      "collage",
      "mixed media",
      "street art",
      "graffiti",
      "murals",
      "tattoo design",
      "fashion design",
      "interior design",
      "architecture",
      "landscape design",
      "floral arrangement",
      "event planning",
      "party planning",
      "wedding planning",
    ],
    intellectual: [
      "philosophy",
      "psychology",
      "sociology",
      "anthropology",
      "history",
      "archaeology",
      "linguistics",
      "literature",
      "poetry analysis",
      "art history",
      "music theory",
      "film studies",
      "cultural studies",
      "political science",
      "economics",
      "mathematics",
      "physics",
      "chemistry",
      "biology",
      "astronomy",
      "geology",
      "environmental science",
      "research",
      "academic writing",
      "teaching",
      "tutoring",
      "mentoring",
      "learning languages",
      "etymology",
      "crossword puzzles",
      "sudoku",
      "logic puzzles",
      "brain teasers",
      "memory games",
      "speed reading",
      "critical thinking",
      "debate",
      "public policy",
      "law",
      "ethics",
    ],
    travel: [
      "backpacking",
      "luxury travel",
      "budget travel",
      "solo travel",
      "group travel",
      "family travel",
      "adventure travel",
      "cultural immersion",
      "food tourism",
      "wine tourism",
      "eco-tourism",
      "sustainable travel",
      "road trips",
      "train travel",
      "cruise travel",
      "camping trips",
      "glamping",
      "hostels",
      "couchsurfing",
      "travel photography",
      "travel blogging",
      "travel planning",
      "itinerary creation",
      "local experiences",
      "language immersion",
      "volunteer travel",
      "medical tourism",
      "spiritual retreats",
      "pilgrimage",
      "festival travel",
      "sports tourism",
      "historical sites",
      "national parks",
      "world heritage sites",
      "off-the-beaten-path",
      "urban exploration",
      "rural tourism",
      "island hopping",
      "mountain climbing",
    ],
    food: [
      "fine dining",
      "street food",
      "ethnic cuisine",
      "fusion cooking",
      "molecular gastronomy",
      "farm-to-table",
      "organic cooking",
      "vegan cooking",
      "vegetarian cooking",
      "gluten-free cooking",
      "keto cooking",
      "paleo cooking",
      "raw food",
      "fermentation",
      "pickling",
      "canning",
      "smoking meats",
      "grilling",
      "barbecue",
      "pizza making",
      "pasta making",
      "sushi making",
      "dim sum",
      "tapas",
      "food photography",
      "food blogging",
      "restaurant reviews",
      "food festivals",
      "farmers markets",
      "food trucks",
      "pop-up restaurants",
      "cooking competitions",
      "food history",
      "nutrition science",
      "food safety",
      "menu planning",
      "catering",
      "food styling",
      "cookbook collecting",
      "recipe development",
      "food pairing",
      "spice blending",
    ],
    games: [
      "video games",
      "retro gaming",
      "indie games",
      "mobile games",
      "VR games",
      "AR games",
      "console gaming",
      "PC gaming",
      "competitive gaming",
      "esports",
      "game streaming",
      "game development",
      "game design",
      "game testing",
      "speedrunning",
      "achievement hunting",
      "game collecting",
      "arcade games",
      "pinball",
      "tabletop games",
      "miniature games",
      "war games",
      "strategy games",
      "party games",
      "cooperative games",
      "legacy games",
      "escape room games",
      "puzzle games",
      "word games",
      "trivia games",
      "card collecting",
      "trading card games",
      "deck building games",
      "role-playing games",
      "live action role play",
      "game mastering",
      "world building",
      "character creation",
      "game tournaments",
      "game conventions",
    ],
    collecting: [
      "coin collecting",
      "stamp collecting",
      "postcard collecting",
      "vintage toys",
      "action figures",
      "comic books",
      "graphic novels",
      "manga",
      "anime merchandise",
      "movie memorabilia",
      "sports memorabilia",
      "autograph collecting",
      "vintage clothing",
      "vintage jewelry",
      "antique furniture",
      "vintage electronics",
      "record collecting",
      "book collecting",
      "first editions",
      "rare books",
      "art collecting",
      "sculpture collecting",
      "pottery collecting",
      "glass collecting",
      "crystal collecting",
      "mineral collecting",
      "fossil collecting",
      "shell collecting",
      "butterfly collecting",
      "insect collecting",
      "plant collecting",
      "seed collecting",
      "vintage cameras",
      "watch collecting",
      "pen collecting",
      "knife collecting",
      "bottle collecting",
    ],
    nature: [
      "botany",
      "zoology",
      "marine biology",
      "ornithology",
      "entomology",
      "mycology",
      "ecology",
      "conservation",
      "wildlife photography",
      "nature journaling",
      "field guides",
      "specimen collecting",
      "pressed flowers",
      "herbarium",
      "nature walks",
      "forest bathing",
      "wilderness therapy",
      "outdoor education",
      "environmental activism",
      "citizen science",
      "weather watching",
      "cloud identification",
      "storm chasing",
      "tide pooling",
      "rock hounding",
      "mineral identification",
      "fossil hunting",
      "mushroom foraging",
      "wild edibles",
      "medicinal plants",
      "permaculture",
      "sustainable living",
      "off-grid living",
      "homesteading",
      "self-sufficiency",
      "renewable energy",
      "composting",
      "water conservation",
      "wildlife rehabilitation",
      "animal rescue",
      "pet training",
      "dog breeding",
      "cat breeding",
    ],
    wellness: [
      "holistic health",
      "alternative medicine",
      "herbal medicine",
      "aromatherapy",
      "crystal healing",
      "energy healing",
      "reiki",
      "acupuncture",
      "massage therapy",
      "reflexology",
      "chiropractic",
      "naturopathy",
      "homeopathy",
      "ayurveda",
      "traditional chinese medicine",
      "meditation",
      "spiritual practices",
      "prayer",
      "religious studies",
      "theology",
      "comparative religion",
      "mysticism",
      "astrology",
      "tarot",
      "numerology",
      "palmistry",
      "dream interpretation",
      "lucid dreaming",
      "sleep optimization",
      "circadian rhythm",
      "biohacking",
      "longevity",
      "anti-aging",
      "detoxification",
      "fasting",
      "juice cleansing",
      "spa treatments",
      "self-care",
      "mental health",
      "therapy",
      "counseling",
    ],
    business: [
      "entrepreneurship",
      "startups",
      "small business",
      "franchising",
      "consulting",
      "coaching",
      "business development",
      "sales",
      "marketing",
      "advertising",
      "branding",
      "public relations",
      "market research",
      "business analysis",
      "project management",
      "operations management",
      "supply chain management",
      "logistics",
      "inventory management",
      "quality control",
      "lean manufacturing",
      "six sigma",
      "business process improvement",
      "change management",
      "leadership development",
      "team building",
      "human resources",
      "talent acquisition",
      "performance management",
      "training and development",
      "organizational psychology",
      "workplace culture",
      "diversity and inclusion",
      "corporate social responsibility",
      "sustainability",
      "green business",
      "social entrepreneurship",
      "impact investing",
      "venture capital",
      "angel investing",
      "crowdfunding",
      "business networking",
      "professional development",
    ],
    science: [
      "laboratory work",
      "scientific research",
      "experimental design",
      "data analysis",
      "statistical analysis",
      "scientific writing",
      "peer review",
      "conference presentations",
      "grant writing",
      "science communication",
      "science education",
      "STEM outreach",
      "citizen science",
      "maker spaces",
      "fab labs",
      "prototyping",
      "invention",
      "patent research",
      "technology transfer",
      "science policy",
      "ethics in science",
      "history of science",
      "philosophy of science",
      "interdisciplinary research",
      "collaboration",
      "open science",
      "reproducibility",
      "scientific methodology",
      "hypothesis testing",
      "literature review",
      "systematic review",
      "meta-analysis",
      "field work",
      "laboratory management",
      "equipment maintenance",
      "safety protocols",
      "quality assurance",
      "regulatory compliance",
      "scientific instrumentation",
      "measurement techniques",
      "calibration",
      "troubleshooting",
      "problem solving",
    ],
    arts: [
      "fine arts",
      "contemporary art",
      "abstract art",
      "realism",
      "impressionism",
      "expressionism",
      "surrealism",
      "pop art",
      "street art",
      "installation art",
      "performance art",
      "conceptual art",
      "land art",
      "video art",
      "digital art",
      "new media art",
      "interactive art",
      "kinetic art",
      "light art",
      "sound art",
      "textile art",
      "fiber art",
      "glass art",
      "metalwork",
      "blacksmithing",
      "silversmithing",
      "goldsmithing",
      "enameling",
      "mosaic",
      "stained glass",
      "printmaking",
      "lithography",
      "etching",
      "screen printing",
      "block printing",
      "bookbinding",
      "papermaking",
      "marbling",
      "gilding",
      "restoration",
      "conservation",
      "art history",
      "art criticism",
      "art curation",
      "gallery management",
      "art dealing",
      "art appraisal",
      "art education",
    ],
    sports: [
      "professional sports",
      "amateur sports",
      "youth sports",
      "college sports",
      "olympic sports",
      "extreme sports",
      "adventure sports",
      "water sports",
      "winter sports",
      "combat sports",
      "racquet sports",
      "team sports",
      "individual sports",
      "endurance sports",
      "strength sports",
      "precision sports",
      "motor sports",
      "equestrian sports",
      "air sports",
      "mind sports",
      "sports coaching",
      "sports training",
      "sports psychology",
      "sports medicine",
      "sports nutrition",
      "sports analytics",
      "sports journalism",
      "sports broadcasting",
      "sports photography",
      "sports memorabilia",
      "fantasy sports",
      "sports betting",
      "sports history",
      "sports statistics",
      "sports equipment",
      "sports technology",
      "sports venues",
      "sports events",
      "sports tourism",
      "sports volunteering",
      "sports officiating",
      "sports administration",
      "sports marketing",
      "sports sponsorship",
      "sports law",
      "sports ethics",
      "adaptive sports",
      "paralympic sports",
    ],
    lifestyle: [
      "minimalism",
      "maximalism",
      "hygge",
      "lagom",
      "wabi-sabi",
      "feng shui",
      "marie kondo",
      "organization",
      "decluttering",
      "time management",
      "productivity",
      "life hacking",
      "habit formation",
      "goal setting",
      "personal development",
      "self-improvement",
      "life coaching",
      "career coaching",
      "relationship coaching",
      "dating",
      "marriage",
      "parenting",
      "family life",
      "work-life balance",
      "retirement planning",
      "financial planning",
      "budgeting",
      "investing",
      "real estate",
      "home improvement",
      "DIY projects",
      "upcycling",
      "repurposing",
      "sustainable living",
      "zero waste",
      "plastic-free living",
      "ethical consumption",
      "fair trade",
      "local sourcing",
      "seasonal living",
      "slow living",
      "digital detox",
      "social media management",
      "online privacy",
    ],
    entertainment: [
      "movies",
      "television",
      "streaming",
      "binge watching",
      "film festivals",
      "movie theaters",
      "drive-in theaters",
      "home theater",
      "projectors",
      "sound systems",
      "celebrity culture",
      "gossip",
      "entertainment news",
      "red carpet events",
      "award shows",
      "premieres",
      "fan clubs",
      "fan fiction",
      "fan art",
      "cosplay",
      "conventions",
      "meet and greets",
      "autograph collecting",
      "memorabilia",
      "merchandise",
      "collectibles",
      "limited editions",
      "special releases",
      "behind the scenes",
      "making of",
      "director's commentary",
      "deleted scenes",
      "bloopers",
      "trivia",
      "easter eggs",
      "theories",
      "analysis",
      "reviews",
      "ratings",
      "recommendations",
      "watchlists",
      "bucket lists",
      "guilty pleasures",
      "comfort viewing",
      "nostalgia",
    ],
  }

  // Flatten all interests with category labels
  const allInterests: Array<{ interest: string; category: string }> = []
  Object.entries(interestCategories).forEach(([category, interests]) => {
    interests.forEach((interest) => {
      allInterests.push({ interest, category })
    })
  })

  // Shuffle all interests
  const shuffled = allInterests.sort(() => 0.5 - Math.random())

  const numInterests = 10 // Always select exactly 10 interests
  const selectedInterests: string[] = []
  const usedCategories: { [key: string]: number } = {}

  for (const item of shuffled) {
    if (selectedInterests.length >= numInterests) break

    const categoryCount = usedCategories[item.category] || 0
    const maxPerCategory = Math.ceil(numInterests / 3) // Max 3-4 can be from same category

    if (categoryCount < maxPerCategory) {
      selectedInterests.push(item.interest)
      usedCategories[item.category] = categoryCount + 1
    }
  }

  return selectedInterests
}

export const getInterestsForDifficulty = (difficulty: "demo" | "easy" | "normal" | "hard"): string[] => {
  if (difficulty === "demo") {
    return [...DEMO_INTERESTS] // Return a copy of the fixed demo interests
  }
  return generateAIInterests() // Generate random interests for other difficulties
}

export class ConversationGameLogic {
  private gameState: GameState
  private onStateChange: (state: GameState) => void
  private onGameEnd: (reason: string, finalState: GameState) => void
  private onAchievementUnlocked: (achievement: Achievement) => void
  private onInterestDiscovered?: (interest: string) => void
  private gameSettings: GameSettings & { gameMode: GameMode }
  private engagementDecayInterval?: NodeJS.Timeout
  private gameTimerInterval?: NodeJS.Timeout
  private engagementDeclineRateMultiplier = 1.0

  constructor(
    onStateChange: (state: GameState) => void,
    onGameEnd: (reason: string, finalState: GameState) => void,
    onAchievementUnlocked: (achievement: Achievement) => void,
    gameSettings: Partial<GameSettings & { gameMode: GameMode }> = {},
    onInterestDiscovered?: (interest: string) => void,
  ) {
    this.onStateChange = onStateChange
    this.onGameEnd = onGameEnd
    this.onAchievementUnlocked = onAchievementUnlocked
    this.onInterestDiscovered = onInterestDiscovered
    this.gameSettings = {
      difficulty: "normal",
      startingEngagement: 50,
      decayRate: 1,
      decayDelay: 30000, // 30 seconds
      minEngagement: 0,
      gameMode: "casual",
      ...gameSettings,
    }

    const aiNames = [
      "Mateo",
    ]

    const selectedAiName = aiNames[Math.floor(Math.random() * aiNames.length)]

    const savedHighScore = typeof window !== "undefined" ? localStorage.getItem("conversationGameHighScore") : null
    const highScore = savedHighScore ? Number.parseInt(savedHighScore, 10) : 0

    this.gameState = {
      engagement: this.gameSettings.startingEngagement,
      peakEngagement: this.gameSettings.startingEngagement,
      isActive: false,
      conversationCount: 0,
      topicsDiscussed: [],
      difficulty: this.gameSettings.difficulty,
      score: 0,
      achievements: this.getAvailableAchievements(selectedAiName),
      streakCount: 0,
      lastEngagementChange: 0,
      aiName: selectedAiName,
      lowEngagementStreak: 0,
      aiInterests: [],
      discoveredInterests: [],
      startTime: undefined,
      endTime: undefined,
      messages: [],
      mood: "neutral",
      conversationHistory: [],
      gameMode: this.gameSettings.gameMode,
      timeRemaining: undefined,
      highScore: highScore,
      isNewHighScore: false,
    }
  }

  private getAvailableAchievements(aiName: string): Achievement[] {
    return [
      {
        id: "first_connection",
        name: "First Spark",
        description: `Make a great first impression with ${aiName}`,
        unlocked: false,
      },
      {
        id: "charming_conversationalist",
        name: "Charming Conversationalist",
        description: "Keep the conversation flowing smoothly",
        unlocked: false,
      },
      {
        id: "chemistry_builder",
        name: "Chemistry Builder",
        description: "Build romantic chemistry through great conversation",
        unlocked: false,
      },
      {
        id: "heart_stealer",
        name: "Heart Stealer",
        description: "Completely captivate your date",
        unlocked: false,
      },
      {
        id: "smooth_operator",
        name: "Smooth Operator",
        description: "Maintain high engagement for 60 seconds",
        unlocked: false,
      },
      {
        id: "date_rescuer",
        name: "Date Rescuer",
        description: `Turn around a failing date (start below 30%, reach 70%+)`,
        unlocked: false,
      },
      {
        id: "marathon_talker",
        name: "Marathon Talker",
        description: "Keep the conversation going for 10+ minutes",
        unlocked: false,
      },
      {
        id: "high_scorer",
        name: "High Scorer",
        description: "Beat your previous high score",
        unlocked: false,
      },
    ]
  }

  startGame(settings?: Partial<GameSettings & { gameMode: GameMode }>): void {
    if (settings) {
      this.gameSettings = { ...this.gameSettings, ...settings }
    }

    const difficultyModifiers = {
      demo: { engagement: 60 },
      easy: { engagement: 60 },
      normal: { engagement: 55 },
      hard: { engagement: 40 },
    }

    const modifier = difficultyModifiers[this.gameSettings.difficulty]

    const aiNames = [
      "Mateo",
    ]

    const selectedAiName = aiNames[Math.floor(Math.random() * aiNames.length)]

    const generateDiverseInterests = () => {
      return getInterestsForDifficulty(this.gameSettings.difficulty)
    }

    const gameStartTime = new Date()

    this.gameState = {
      engagement: modifier.engagement,
      peakEngagement: modifier.engagement,
      isActive: true,
      conversationCount: 0,
      topicsDiscussed: [],
      difficulty: this.gameSettings.difficulty,
      score: 0,
      achievements: this.getAvailableAchievements(selectedAiName),
      streakCount: 0,
      lastEngagementChange: 0,
      aiName: selectedAiName,
      lowEngagementStreak: 0,
      aiInterests: generateDiverseInterests(),
      discoveredInterests: [],
      startTime: gameStartTime,
      endTime: undefined,
      messages: [],
      mood: "neutral",
      conversationHistory: [],
      gameMode: this.gameSettings.gameMode,
      timeRemaining: undefined,
      highScore: this.gameState.highScore,
      isNewHighScore: false,
      gameStartTime: gameStartTime,
      gameDuration: 0,
      lastInterestDiscoveryTime: undefined,
    }

    if (this.gameState.difficulty === "demo") {
      this.engagementDeclineRateMultiplier = 0.5 // Demo mode has slower decline
    } else {
      this.engagementDeclineRateMultiplier = 1.0 // Default for others
    }

    this.startEngagementDecay()
    this.startGameTimer()
    this.onStateChange(this.gameState)
  }

  endGame(reason: "disengagement" | "manual" = "manual") {
    console.log("[v0] GameLogic: endGame called with reason:", reason)
    console.log("[v0] GameLogic: Current score before calculation:", this.gameState.score)
    if (this.gameState.isActive && reason === "disengagement") {
      const endMessage: Message = {
        id: `end-${Date.now()}`,
        text: "It's been nice chatting with you, but I've gotta run.  See ya",
        sender: "ai",
        timestamp: new Date(),
        mood: "neutral",
      }
      this.gameState.messages.push(endMessage)
      this.gameState.conversationHistory.push({ role: "assistant", content: endMessage.text })

      // Force immediate state update with the farewell message
      console.log("[v0] GameLogic: Farewell message added, forcing state update")
      this.onStateChange({ ...this.gameState })
    }

    this.gameState.isActive = false
    this.gameState.endTime = new Date()
    this.clearTimers()

    this.calculateFinalScore()
    console.log("[v0] GameLogic: Score after calculation:", this.gameState.score)

    const previousHighScore = this.gameState.highScore || 0
    if (this.gameState.score > previousHighScore) {
      this.gameState.isNewHighScore = true
      this.gameState.highScore = this.gameState.score

      if (typeof window !== "undefined") {
        localStorage.setItem("conversationGameHighScore", this.gameState.score.toString())
      }

      const highScoreAchievement = this.gameState.achievements.find((a) => a.id === "high_scorer")
      if (highScoreAchievement && !highScoreAchievement.unlocked) {
        highScoreAchievement.unlocked = true
        highScoreAchievement.unlockedAt = new Date()
        this.onAchievementUnlocked?.(highScoreAchievement)
      }
    } else {
      this.gameState.isNewHighScore = false
    }

    console.log(
      "[v0] GameLogic: Final game state:",
      JSON.stringify({
        score: this.gameState.score,
        highScore: this.gameState.highScore,
        isNewHighScore: this.gameState.isNewHighScore,
        engagement: this.gameState.engagement,
        discoveredInterests: this.gameState.discoveredInterests.length,
      }),
    )

    this.onGameEnd(reason, this.gameState)
  }

  processMessage(userMessage: string, aiResponse: any): Message {
    console.log("[v0] GameLogic: Processing message - engagement before:", this.gameState.engagement)
    console.log("[v0] GameLogic: AI response received:", JSON.stringify(aiResponse, null, 2))

    const userMsg: Message = {
      id: `user-${Date.now()}`,
      text: userMessage,
      sender: "user",
      timestamp: new Date(),
    }
    this.gameState.messages.push(userMsg)
    this.gameState.conversationHistory.push({ role: "user", content: userMessage })

    const previousEngagement = this.gameState.engagement
    const engagementChange = aiResponse.engagementChange || 0

    this.gameState.engagement = Math.max(0, Math.min(100, this.gameState.engagement + engagementChange))

    if (this.gameState.engagement > this.gameState.peakEngagement) {
      this.gameState.peakEngagement = this.gameState.engagement
    }

    console.log(
      "[v0] GameLogic: Previous engagement:",
      previousEngagement,
      "change:",
      engagementChange,
      "new engagement:",
      this.gameState.engagement,
    )

    let engagementReason = ""
    if (engagementChange > 0) {
      if (engagementChange >= 5) {
        engagementReason = "Great question about interests!"
      } else if (engagementChange >= 1) {
        engagementReason = "Good conversation starter"
      }
    } else if (engagementChange < 0) {
      if (engagementChange <= -3) {
        engagementReason = "Too vague - try asking about specific interests"
      } else {
        engagementReason = "Neutral response"
      }
    }

    const aiMessage: Message = {
      id: `ai-${Date.now()}`,
      text: aiResponse.message,
      sender: "ai",
      timestamp: new Date(),
      engagementChange: engagementChange,
      engagementReason: engagementReason,
      mood: aiResponse.mood,
    }

    this.gameState.messages.push(aiMessage)
    this.gameState.conversationHistory.push({ role: "assistant", content: aiMessage.text })

    console.log("[v0] GameLogic: Checking for interests in AI response...")
    console.log("[v0] GameLogic: aiResponse.interests:", aiResponse.interests)
    console.log("[v0] GameLogic: Current discovered interests:", this.gameState.discoveredInterests)

    this.checkAchievements(aiResponse)

    console.log("[v0] GameLogic: Updating state with", this.gameState.messages.length, "messages")
    this.onStateChange({ ...this.gameState })

    return aiMessage
  }

  private checkAchievements(aiResponse: any): void {
    console.log("[v0] GameLogic: checkAchievements - engagement before:", this.gameState.engagement)

    if (aiResponse.interests && aiResponse.interests.length > 0) {
      aiResponse.interests.forEach((humanDiscoveredInterest: string) => {
        console.log("[v0] GameLogic: Processing human-discovered interest:", humanDiscoveredInterest)
        if (
          humanDiscoveredInterest &&
          humanDiscoveredInterest.trim() !== "" &&
          humanDiscoveredInterest !== "UNKNOWN" &&
          humanDiscoveredInterest !== "<UNKNOWN>" &&
          !this.gameState.discoveredInterests.includes(humanDiscoveredInterest)
        ) {
          console.log("[v0] GameLogic: Adding engagement bonus for human-discovered interest")
          this.gameState.discoveredInterests.push(humanDiscoveredInterest)
          this.gameState.score += 100
          console.log("[v0] GameLogic: Engagement before bonus:", this.gameState.engagement)

          const bonusAmount = 8
          this.gameState.engagement = Math.min(100, this.gameState.engagement + bonusAmount)

          if (this.gameState.engagement > this.gameState.peakEngagement) {
            this.gameState.peakEngagement = this.gameState.engagement
          }

          console.log("[v0] GameLogic: Engagement after bonus:", this.gameState.engagement)

          this.gameState.lastInterestDiscoveryTime = new Date()

          if (this.onInterestDiscovered) {
            this.onInterestDiscovered(humanDiscoveredInterest)
          }

          // const discoveryMessage: Message = {
          //   id: `discovery-${Date.now()}-${Math.random()}`,
          //   text: `🎉 You discovered an interest: "${humanDiscoveredInterest}"!`,
          //   sender: "ai",
          //   timestamp: new Date(),
          //   engagementChange: bonusAmount,
          //   engagementReason: `Interest discovery bonus: +${bonusAmount} engagement`,
          //   mood: "excited",
          // }
          // this.gameState.messages.push(discoveryMessage)
          // this.gameState.conversationHistory.push({ role: "assistant", content: discoveryMessage.text })
        }
      })
    }

    console.log("[v0] GameLogic: checkAchievements - engagement after:", this.gameState.engagement)
  }

  private isAchievementUnlocked(id: string): boolean {
    return this.gameState.achievements.find((a) => a.id === id)?.unlocked || false
  }

  private unlockAchievement(id: string) {
    const achievement = this.gameState.achievements.find((a) => a.id === id)
    if (achievement && !achievement.unlocked) {
      achievement.unlocked = true
      achievement.unlockedAt = new Date()
      this.onAchievementUnlocked(achievement)

      this.gameState.score += 100
    }
  }

  private calculateFinalScore() {
    console.log("[v0] GameLogic: calculateFinalScore called")
    console.log("[v0] GameLogic: Engagement:", this.gameState.engagement)
    console.log("[v0] GameLogic: Conversation count:", this.gameState.conversationCount)
    console.log("[v0] GameLogic: Discovered interests:", this.gameState.discoveredInterests.length)
    let score = 0

    score += Math.round(this.gameState.engagement) * 10

    score += this.gameState.conversationCount * 25

    score += this.gameState.topicsDiscussed.length * 50

    score += this.gameState.streakCount * 15

    score += this.gameState.discoveredInterests.length * 200

    const achievementBonus = this.gameState.achievements.filter((a) => a.unlocked).length * 100

    const difficultyMultipliers = { demo: 0.8, easy: 0.8, normal: 1.0, hard: 1.3 }
    score *= difficultyMultipliers[this.gameState.difficulty]

    this.gameState.score = Math.round(score)
    console.log("[v0] GameLogic: Final calculated score:", this.gameState.score)
  }

  private startEngagementDecay() {
    // Easy: 5 minutes (300 cycles) = 0.167 points per cycle
    // Normal: 3 minutes (180 cycles) = 0.25 points per cycle
    // Hard: 2 minutes (120 cycles) = 0.25 points per cycle
    const decayRates = { demo: 0.167, easy: 0.167, normal: 0.25, hard: 0.25 }
    const baseDecayRate = decayRates[this.gameState.difficulty]

    this.engagementDecayInterval = setInterval(() => {
      if (this.gameState.isActive && this.gameState.engagement > 0) {
        let currentDecayRate = baseDecayRate

        currentDecayRate *= this.engagementDeclineRateMultiplier

        // Check if an interest was discovered recently (within 2 minutes)
        const timeSinceLastInterest = this.gameState.lastInterestDiscoveryTime
          ? Date.now() - this.gameState.lastInterestDiscoveryTime.getTime()
          : Number.POSITIVE_INFINITY

        if (timeSinceLastInterest < 120000) {
          // 2 minutes
          // Slower decay initially after interest discovery
          currentDecayRate *= 0.5 // 50% slower decay
        } else if (this.gameState.discoveredInterests.length > 0) {
          // Normal decay rate if interests were discovered but not recently
          currentDecayRate *= 1.0 // No modification
        }

        if (this.gameState.engagement < 30) {
          const penaltyMultipliers = { demo: 1.02, easy: 1.02, normal: 1.03, hard: 1.05 }
          currentDecayRate *= penaltyMultipliers[this.gameState.difficulty]
        }

        if (this.gameState.lowEngagementStreak > 1) {
          const streakMultipliers = { demo: 1.01, easy: 1.01, normal: 1.02, hard: 1.03 }
          currentDecayRate *= streakMultipliers[this.gameState.difficulty]
        }

        const previousEngagement = this.gameState.engagement
        this.gameState.engagement = Math.max(0, this.gameState.engagement - currentDecayRate)
        console.log(
          `[v0] GameLogic: Engagement decay - from ${previousEngagement} to ${this.gameState.engagement} (decay: -${currentDecayRate.toFixed(1)}, multiplier: ${this.engagementDeclineRateMultiplier})`,
        )

        this.onStateChange({ ...this.gameState })

        if (this.gameState.engagement < 15) {
          this.endGame("disengagement")
        }
      }
    }, 1000) // Changed from 8000ms to 1000ms for smoother updates
  }

  private startGameTimer() {
    if (this.gameTimerInterval) {
      clearInterval(this.gameTimerInterval)
    }

    this.gameTimerInterval = setInterval(() => {
      if (this.gameState.isActive && this.gameState.gameStartTime) {
        const newDuration = Math.floor((Date.now() - this.gameState.gameStartTime.getTime()) / 1000)
        if (newDuration !== this.gameState.gameDuration) {
          this.gameState.gameDuration = newDuration
          console.log("[v0] GameLogic: Timer update - duration:", newDuration)
          this.onStateChange({ ...this.gameState })
        }
      }
    }, 1000)
  }

  private clearTimers() {
    if (this.engagementDecayInterval) {
      clearInterval(this.engagementDecayInterval)
      this.engagementDecayInterval = undefined
    }
    if (this.gameTimerInterval) {
      clearInterval(this.gameTimerInterval)
      this.gameTimerInterval = undefined
    }
  }

  getGameState(): GameState {
    return { ...this.gameState }
  }

  getConversationTips(): string[] {
    const tips: string[] = []

    if (this.gameState.discoveredInterests.length === 0) {
      const interestHints = this.generateInterestSpecificHints()
      tips.push(...interestHints)

      if (this.gameState.engagement < 40) {
        tips.push("They seem shy - try gentle, open-ended questions")
        tips.push("Ask about their weekend plans or recent experiences")
      }
    } else {
      tips.push(`You're connecting over: ${this.gameState.discoveredInterests.join(", ")}`)
      tips.push("Ask deeper questions about their discovered interests")
    }

    if (this.gameState.conversationCount < 3) {
      tips.push("Start with light topics to build rapport")
    }

    if (this.gameState.lowEngagementStreak > 1) {
      tips.push("They're getting restless - quickly change topics or ask an engaging question")
      tips.push("Try asking about something completely different")
    }

    if (tips.length < 2) {
      tips.push("Listen for clues in their responses about what interests them")
      tips.push("Share something about yourself to encourage them to open up")
    }

    return tips.slice(0, 5)
  }

  private generateInterestSpecificHints(): string[] {
    const hints: string[] = []
    const undiscoveredInterests = this.gameState.aiInterests.filter(
      (interest) => !this.gameState.discoveredInterests.includes(interest),
    )

    const interestHintMap: Record<string, string> = {
      painting: "Ask about creative outlets or artistic pursuits",
      drawing: "Try asking about visual arts or creative hobbies",
      sculpture: "Ask about hands-on creative work",
      photography: "Ask about capturing moments or visual interests",
      illustration: "Ask about creative projects or artistic work",
      pottery: "Ask about crafts or working with materials",
      "jewelry making": "Ask about detailed handwork or accessories",
      woodworking: "Ask about building or crafting things",
      knitting: "Ask about relaxing hobbies or handmade items",
      origami: "Ask about precise arts or paper crafts",
      guitar: "Ask about musical interests or instruments",
      piano: "Try asking about musical hobbies",
      violin: "Ask about classical interests or music",
      drums: "Ask about rhythm or musical expression",
      singing: "Ask about vocal activities or performance",
      "music production": "Ask about creating or mixing audio",
      djing: "Ask about music or entertainment",
      "rock climbing": "Ask about adventure or physical challenges",
      hiking: "Ask about outdoor activities or nature",
      cycling: "Ask about staying active or transportation",
      swimming: "Ask about water activities or fitness",
      yoga: "Ask about wellness or mindful practices",
      "martial arts": "Ask about discipline or physical training",
      dancing: "Ask about movement or rhythmic activities",
      running: "Ask about fitness routines or outdoor activities",
      weightlifting: "Ask about strength or fitness goals",
      calisthenics: "Ask about bodyweight training or fitness",
      taekwondo: "Ask about martial arts or disciplined practices",
      programming: "Ask about technology or problem-solving",
      "web development": "Ask about digital projects or online work",
      "game development": "Ask about interactive media or gaming",
      "3d modeling": "Ask about digital design or visualization",
      robotics: "Ask about automation or tech projects",
      electronics: "Ask about gadgets or technical hobbies",
      "tech blogging": "Ask about writing or sharing knowledge",
      "sound systems": "Ask about audio equipment or music setup",
      chess: "Ask about strategy or mental challenges",
      reading: "Ask about books or learning",
      writing: "Ask about creative expression or storytelling",
      philosophy: "Ask about deep thinking or life perspectives",
      history: "Ask about past events or learning from history",
      astronomy: "Ask about space or scientific interests",
      psychology: "Ask about understanding people or behavior",
      linguistics: "Ask about languages or communication",
      chemistry: "Ask about science or how things work",
      "rare books": "Ask about collecting or literary interests",
      cooking: "Ask about food or kitchen activities",
      baking: "Ask about sweet treats or cooking",
      "wine tasting": "Ask about beverages or refined tastes",
      "coffee roasting": "Ask about coffee or morning routines",
      fermentation: "Ask about brewing or food preparation",
      travel: "Ask about places they've been or want to visit",
      "cultural exploration": "Ask about different cultures or experiences",
      "language learning": "Ask about communication or languages",
      "rural tourism": "Ask about countryside or nature experiences",
      "board games": "Ask about games or social activities",
      "video games": "Ask about gaming or interactive entertainment",
      "game mastering": "Ask about storytelling or creative leadership",
      "puzzle solving": "Ask about mental challenges or problem-solving",
      gardening: "Ask about plants or growing things",
      birdwatching: "Ask about nature or wildlife observation",
      fishing: "Ask about peaceful outdoor activities",
      camping: "Ask about outdoor adventures or nature",
      "sustainable living": "Ask about environmental practices or lifestyle choices",
      collecting: "Ask about hobbies or things they gather",
      "glass collecting": "Ask about collecting or decorative interests",
      "seed collecting": "Ask about gardening or nature interests",
      "model building": "Ask about detailed projects or assembly work",
      restoration: "Ask about preserving or fixing things",
    }

    for (const interest of undiscoveredInterests.slice(0, 3)) {
      const hint = interestHintMap[interest]
      if (hint) {
        hints.push(hint)
      }
    }

    if (hints.length < 2) {
      const fallbackHints = [
        "Ask about what they do in their free time",
        "Try asking about their favorite activities or pastimes",
        "Ask about things they're passionate about",
        "Try mentioning hobbies or interests you're curious about",
      ]

      for (const fallback of fallbackHints) {
        if (hints.length >= 2) break
        if (!hints.includes(fallback)) {
          hints.push(fallback)
        }
      }
    }

    return hints
  }

  getDifficultySettings() {
    return {
      demo: { name: "Demo", description: "Fixed interests for demonstration, 60% start, very slow decay" },
      easy: { name: "Easy", description: "Start at 60% engagement, very slow decay" },
      normal: { name: "Normal", description: "Start at 55% engagement, slow decay" },
      hard: { name: "Hard", description: "Start at 40% engagement, faster decay" },
    }
  }

  updateEngagement(change: number): void {
    this.gameState.engagement = Math.max(
      this.gameSettings.minEngagement,
      Math.min(100, this.gameState.engagement + change),
    )

    if (this.gameState.engagement > this.gameState.peakEngagement) {
      this.gameState.peakEngagement = this.gameState.engagement
    }

    this.updateMood()
  }

  private updateMood(): void {
    const { engagement } = this.gameState
    if (engagement < 25) this.gameState.mood = "shy"
    else if (engagement < 50) this.gameState.mood = "neutral"
    else if (engagement < 75) this.gameState.mood = "interested"
    else this.gameState.mood = "excited"
  }

  addDiscoveredInterest(interest: string): void {
    if (!this.gameState.discoveredInterests.includes(interest)) {
      this.gameState.discoveredInterests.push(interest)
    }
  }

  addMessage(role: "user" | "assistant", content: string): void {
    this.gameState.conversationHistory.push({ role, content })
  }

  resetHighScore() {
    this.gameState.highScore = 0
    if (typeof window !== "undefined") {
      localStorage.removeItem("conversationGameHighScore")
    }
  }

  addWelcomeMessage(): Message {
    const welcomeMessage: Message = {
      id: `welcome-${Date.now()}`,
      text: "Hey there!  My name is Mateo and I've got a lot of interests.  I bet it'll take you a bit of effort to figure them all out. I do get bored pretty easily though, but if you can uncover some of my interests, you might just convince me to stick around and chat longer. Let's see what you've got!!",
      sender: "ai",
      timestamp: new Date(),
      mood: "neutral",
    }

    this.gameState.messages.push(welcomeMessage)
    this.gameState.conversationHistory.push({ role: "assistant", content: welcomeMessage.text })
    this.onStateChange(this.gameState)

    return welcomeMessage
  }

  addUserMessage(userMessage: Message): void {
    this.gameState.messages.push(userMessage)
    this.gameState.conversationHistory.push({ role: "user", content: userMessage.text })
    this.onStateChange(this.gameState)
  }

  processAIResponse(aiResponse: any): Message {
    console.log("[v0] GameLogic: Processing AI response - engagement before:", this.gameState.engagement)
    console.log("[v0] GameLogic: AI response received:", JSON.stringify(aiResponse, null, 2))

    const previousEngagement = this.gameState.engagement
    const engagementChange = aiResponse.engagementChange || 0

    this.gameState.engagement = Math.max(0, Math.min(100, this.gameState.engagement + engagementChange))

    if (this.gameState.engagement > this.gameState.peakEngagement) {
      this.gameState.peakEngagement = this.gameState.engagement
    }

    console.log(
      "[v0] GameLogic: Previous engagement:",
      previousEngagement,
      "change:",
      engagementChange,
      "new engagement:",
      this.gameState.engagement,
    )

    let engagementReason = ""
    if (engagementChange > 0) {
      if (engagementChange >= 5) {
        engagementReason = "Great question about interests!"
      } else if (engagementChange >= 1) {
        engagementReason = "Good conversation starter"
      }
    } else if (engagementChange < 0) {
      if (engagementChange <= -3) {
        engagementReason = "Too vague - try asking about specific interests"
      } else {
        engagementReason = "Neutral response"
      }
    }

    const aiMessage: Message = {
      id: `ai-${Date.now()}`,
      text: aiResponse.message,
      sender: "ai",
      timestamp: new Date(),
      engagementChange: engagementChange,
      engagementReason: engagementReason,
      mood: aiResponse.mood,
    }

    this.gameState.messages.push(aiMessage)
    this.gameState.conversationHistory.push({ role: "assistant", content: aiMessage.text })

    console.log("[v0] GameLogic: Checking for interests in AI response...")
    console.log("[v0] GameLogic: aiResponse.interests:", aiResponse.interests)
    console.log("[v0] GameLogic: Current discovered interests:", this.gameState.discoveredInterests)

    this.checkAchievements(aiResponse)

    console.log("[v0] GameLogic: Updating state with", this.gameState.messages.length, "messages")
    this.onStateChange({ ...this.gameState })

    return aiMessage
  }

  setEngagementDeclineRateMultiplier(multiplier: number): void {
    this.engagementDeclineRateMultiplier = Math.max(0.1, Math.min(100.0, multiplier))
    console.log(`[v0] GameLogic: Engagement decline rate multiplier set to ${this.engagementDeclineRateMultiplier}`)
  }

  getEngagementDeclineRateMultiplier(): number {
    return this.engagementDeclineRateMultiplier
  }
}
