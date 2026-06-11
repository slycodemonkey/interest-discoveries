import { anthropic } from "@ai-sdk/anthropic"
import { generateText } from "ai"

const DEMO_INTERESTS = [
  "kickboxing",
  "writing fantasy novels",
  "bird watching",
  "painting",
  "baking",
  "Broadway shows",
  "stargazing",
  "mineral collecting",
  "chess",
  "sudoku",
]

const interestKeywords = {
  "indie music": ["indie", "music", "indie music", "independent music"],
  "jazz music": ["jazz", "music", "jazz music"],
  "classical music": ["classical", "music", "classical music", "orchestra", "symphony"],
  "atmospheric music": ["atmospheric", "music", "ambient", "atmospheric music"],
  blues: ["blues", "blues music"],
  singing: ["singing", "vocals", "voice", "singer"],
  songwriting: ["songwriting", "writing songs", "composing"],
  "sound systems": ["sound", "systems", "audio", "speakers"],
  "fiction books": ["fiction", "books", "novels", "stories"],
  "mystery novels": ["mystery", "novels", "detective", "thriller"],
  poetry: ["poetry", "poems", "verse"],
  "short stories": ["short stories", "stories"],
  "first editions": ["first", "editions", "rare books", "collectible books"],
  "watercolor painting": ["watercolor", "painting", "watercolors"],
  sketching: ["sketching", "drawing", "sketch"],
  "digital art": ["digital", "art", "digital drawing", "computer art"],
  photography: ["photography", "photos", "camera", "photographer"],
  murals: ["murals", "wall art", "street art"],
  "abstract art": ["abstract", "art", "abstract painting"],
  illustration: ["illustration", "illustrating", "drawings"],
  "graphic design": ["graphic", "design", "graphics", "visual design"],
  sculpture: ["sculpture", "sculpting", "carving"],
  "hiking trails": ["hiking", "trails", "hike", "walking trails"],
  "nature walks": ["nature", "walks", "nature walking", "outdoor walks"],
  gardening: ["gardening", "garden", "plants", "growing", "cultivation", "horticulture"],
  "bird watching": ["bird", "watching", "birding", "ornithology"],
  "vintage films": ["vintage", "films", "old movies", "classic films"],
  documentaries: ["documentaries", "documentary", "non-fiction films"],
  "foreign cinema": ["foreign", "cinema", "international films", "world cinema"],
  "art house movies": ["art", "house", "movies", "indie films", "arthouse"],
  "behind the scenes": ["behind", "the", "scenes", "making of", "film production"],
  "travel blogging": ["travel", "blogging", "travel writing", "travel blog"],
  "baking bread": ["baking", "bread", "baking bread", "bread making"],
  "cooking pasta": ["cooking", "pasta", "pasta making", "italian cooking"],
  "making tea": ["making", "tea", "tea brewing", "tea preparation"],
  "trying new recipes": ["trying", "new", "recipes", "cooking", "experimenting"],
  "pastry making": ["pastry", "making", "pastries", "baking"],
  brewing: ["brewing", "beer", "homebrew", "fermentation"],
  grilling: ["grilling", "barbecue", "bbq", "outdoor cooking"],
  "paleo cooking": ["paleo", "cooking", "paleo diet", "caveman diet"],
  "organic cooking": ["organic", "cooking", "organic food", "natural cooking"],
  "vegetarian cooking": ["vegetarian", "cooking", "veggie", "plant-based"],
  "wine making": ["wine", "making", "winemaking", "viticulture"],
  yoga: ["yoga", "meditation", "stretching", "mindfulness"],
  "outdoor yoga": ["outdoor", "yoga", "nature yoga", "park yoga"],
  judo: ["judo", "martial arts", "self-defense"],
  calisthenics: ["calisthenics", "bodyweight", "fitness", "exercise"],
  "track and field": ["track", "and", "field", "athletics", "running", "jumping"],
  "individual sports": [
    "individual sports",
    "solo sports",
    "personal sports",
    "running",
    "jogging",
    "biking",
    "cycling",
    "swimming",
    "tennis",
    "golf",
    "track",
    "marathon",
    "triathlon",
    "personal fitness",
    "solo training",
    "individual competition",
    "personal endurance",
    "self-paced",
    "individual challenges",
    "personal performance",
    "solo athlete",
    "individual discipline",
  ],
  "adventure sports": [
    "adventure sports",
    "extreme sports",
    "outdoor adventures",
    "mountain biking",
    "rock climbing",
    "bouldering",
    "kayaking",
    "rafting",
    "skydiving",
    "paragliding",
    "mountaineering",
    "adventure racing",
    "extreme activities",
    "adrenaline sports",
    "outdoor challenges",
    "wilderness sports",
    "adventure activities",
  ],
  "adaptive sports": [
    "adaptive sports",
    "paralympic sports",
    "disability sports",
    "adaptive athletics",
    "inclusive sports",
  ],
  "precision sports": ["precision sports", "archery", "target shooting", "bowling"],
  "rock climbing": [
    "rock climbing",
    "climbing",
    "climb",
    "climber",
    "bouldering",
    "vertical challenges",
    "rock formations",
    "climbing routes",
    "belaying",
    "rappelling",
  ],
  jogging: ["jogging", "jog", "running", "runner", "cardio", "morning run", "evening run", "trail running"],
  "soap making": ["soap", "making", "soap making", "handmade soap"],
  blacksmithing: ["blacksmithing", "metalwork", "forging", "blacksmith"],
  journaling: ["journaling", "diary", "writing", "journal"],
  "creative writing": ["creative", "writing", "writing", "storytelling"],
  screenwriting: ["screenwriting", "script writing", "screenplay"],
  embroidery: ["embroidery", "needlework", "stitching", "sewing"],
  "game development": ["game", "development", "game dev", "video games"],
  programming: ["programming", "coding", "software", "developer"],
  coding: ["coding", "programming", "software", "development"],
  "web development": ["web", "development", "website", "web design"],
  "software engineering": ["software", "engineering", "programming", "development"],
  "tech meetups": ["tech", "meetups", "technology", "networking"],
  hackathons: ["hackathons", "coding competition", "hack"],
  speedrunning: ["speedrunning", "gaming", "video games", "speed runs"],
  chemistry: ["chemistry", "science", "chemical", "lab work"],
  "business process improvement": [
    "business process improvement",
    "business optimization",
    "business processes",
    "process improvement",
    "workflow optimization",
    "business efficiency",
    "streamlining workflows",
    "process optimization",
    "business systems",
    "operational efficiency",
    "workflow analysis",
    "process analysis",
    "business workflows",
    "system optimization",
    "efficiency improvements",
    "process streamlining",
    "business transformation",
    "operational improvements",
    "workflow improvements",
    "business analysis",
    "process redesign",
    "workflow redesign",
    "business consulting",
    "process consulting",
    "lean processes",
    "six sigma",
    "continuous improvement",
    "kaizen",
    "business reengineering",
    "process reengineering",
  ],
  "online privacy": ["online privacy", "privacy", "data protection", "cybersecurity", "internet safety"],
  "miniature games": ["miniature games", "miniatures", "model games", "scale models", "toy soldiers"],
  "augmented reality": ["augmented reality", "AR", "virtual reality", "VR", "immersive technology"],
  "green business": [
    "green business",
    "off-grid living",
    "farmers markets",
    "rural tourism",
    "sustainability",
    "eco-friendly",
  ],
  "indoor plants": [
    "indoor plants",
    "houseplants",
    "house plants",
    "gardening",
    "garden",
    "plants",
    "growing plants",
    "plant care",
    "horticulture",
    "cultivation",
    "green thumb",
    "plant growing",
    "indoor gardening",
    "container gardening",
    "potted plants",
    "plant collection",
    "plant enthusiast",
    "botanical",
    "foliage",
    "greenery",
  ],
  "hip hop dance": [
    "hip hop dance",
    "hip hop",
    "hip-hop",
    "dance",
    "dancing",
    "street dance",
    "urban dance",
    "breakdancing",
    "breaking",
    "b-boying",
    "choreography",
    "dance moves",
    "dance style",
    "hip hop music",
    "rap music",
    "urban music",
    "dance genre",
    "music for dance",
    "dance to hip hop",
    "hip hop culture",
    "street culture",
    "urban culture",
  ],
  "tide pooling": ["tide pooling", "tide pools", "marine life", "ocean exploration", "coastal"],
  lagom: ["lagom", "swedish", "balance", "moderation"],
  tapas: ["tapas", "spanish", "small plates", "appetizers"],
  "island hopping": ["island hopping", "islands", "travel", "tropical"],
  counseling: ["counseling", "therapy", "helping", "support"],
  "sports tourism": ["sports tourism", "sports travel", "athletic travel"],
  couchsurfing: ["couchsurfing", "travel", "hosting", "budget travel"],
  "community service": ["community service", "volunteering", "helping"],
  "volunteer travel": ["volunteer travel", "service travel", "helping abroad"],
  ornithology: ["ornithology", "birds", "bird study", "avian"],
  "sports memorabilia": [
    "sports memorabilia",
    "memorabilia",
    "collectibles",
    "sports collectibles",
    "jerseys",
    "sports gear",
    "signed items",
    "autographs",
    "sports cards",
    "trading cards",
    "vintage sports",
    "sports history",
    "athletic achievements",
    "sports artifacts",
    "game-worn",
    "sports equipment",
    "balls",
    "sports balls",
    "equipment",
    "sports items",
    "collecting sports",
    "sports collection",
    "athletic memorabilia",
    "game memorabilia",
    "team memorabilia",
    "player memorabilia",
    "championship items",
    "trophy items",
    "sports souvenirs",
    "game tickets",
    "programs",
    "sports programs",
    "pennants",
    "banners",
    "sports banners",
  ],
  larping: [
    "larping",
    "larp",
    "live action role playing",
    "role playing",
    "roleplay",
    "fantasy roleplay",
    "medieval roleplay",
    "costume roleplay",
    "character roleplay",
    "immersive roleplay",
    "fantasy games",
    "medieval games",
    "costume games",
    "character games",
    "fantasy events",
    "medieval events",
    "roleplay events",
    "larp events",
    "fantasy combat",
    "medieval combat",
    "foam weapons",
    "boffer weapons",
    "latex weapons",
    "costume making",
    "character creation",
    "fantasy costumes",
    "medieval costumes",
  ],
  "gadget collecting": [
    "gadget collecting",
    "gadgets",
    "collecting gadgets",
    "tech gadgets",
    "electronic gadgets",
    "vintage gadgets",
    "retro gadgets",
    "old gadgets",
    "antique gadgets",
    "rare gadgets",
    "unique gadgets",
    "electronic devices",
    "vintage electronics",
    "retro electronics",
    "old electronics",
    "antique electronics",
    "rare electronics",
    "tech collecting",
    "electronics collecting",
    "device collecting",
    "vintage tech",
    "retro tech",
    "old tech",
    "antique tech",
    "rare tech",
    "unique tech",
    "electronic collectibles",
    "tech collectibles",
    "gadget collection",
    "electronics collection",
    "device collection",
    "tech collection",
  ],
  hygge: ["hygge", "cozy", "comfort", "danish", "coziness", "comfortable spaces", "relaxation"],
  improv: ["improv", "improvisation", "comedy", "theater", "acting", "performance"],
  etymology: ["etymology", "words", "language", "linguistics", "word origins", "language history"],
  "VR games": [
    "VR games",
    "virtual reality games",
    "VR gaming",
    "virtual reality",
    "VR",
    "immersive games",
    "virtual games",
    "headset games",
    "3D games",
    "immersive gaming",
    "virtual worlds",
    "VR experiences",
    "virtual experiences",
    "gaming",
    "video games",
    "interactive games",
    "digital games",
  ],
  "operations management": [
    "operations management",
    "operations",
    "management",
    "business operations",
    "process management",
    "workflow management",
    "operational efficiency",
    "business processes",
    "logistics",
    "supply chain",
    "project management",
  ],
  cycling: ["cycling", "biking", "bicycle", "bike", "road cycling", "mountain biking", "bike riding"],
  volleyball: ["volleyball", "volleyball game", "team sports", "net sports", "beach volleyball", "indoor volleyball"],
  chess: [
    "chess",
    "strategy games",
    "board games",
    "intellectual competitions",
    "complex pieces",
    "strategic board games",
  ],
  kickboxing: ["kickboxing", "martial arts", "punches", "kicks"],
  jogging: ["jogging", "casual cardio outdoors", "at my own pace"],
  sketching: ["sketching", "visual art with pencils and paper"],
}

const interestCategories = {
  "indie music": "music",
  "jazz music": "music",
  "classical music": "music",
  "atmospheric music": "music",
  blues: "music",
  singing: "music",
  songwriting: "music",
  "sound systems": "music",
  "fiction books": "reading",
  "mystery novels": "reading",
  poetry: "reading",
  "short stories": "reading",
  "first editions": "reading",
  "watercolor painting": "art",
  sketching: "art",
  "digital art": "art",
  photography: "art",
  murals: "art",
  "abstract art": "art",
  illustration: "art",
  "graphic design": "art",
  sculpture: "art",
  "hiking trails": "physical",
  "nature walks": "physical",
  gardening: "physical",
  "bird watching": "physical",
  "vintage films": "entertainment",
  documentaries: "entertainment",
  "foreign cinema": "entertainment",
  "art house movies": "entertainment",
  "behind the scenes": "entertainment",
  "travel blogging": "entertainment",
  "baking bread": "cooking",
  "cooking pasta": "cooking",
  "making tea": "cooking",
  "trying new recipes": "cooking",
  "pastry making": "cooking",
  brewing: "cooking",
  grilling: "cooking",
  "paleo cooking": "cooking",
  "organic cooking": "cooking",
  "vegetarian cooking": "cooking",
  "wine making": "cooking",
  yoga: "physical",
  "outdoor yoga": "physical",
  judo: "physical",
  calisthenics: "physical",
  "track and field": "physical",
  "individual sports": "physical",
  "adventure sports": "physical",
  "adaptive sports": "physical",
  "precision sports": "physical",
  "game development": "mental",
  programming: "mental",
  coding: "mental",
  "web development": "mental",
  "software engineering": "mental",
  "tech meetups": "mental",
  hackathons: "mental",
  speedrunning: "mental",
  chemistry: "mental",
  "business process improvement": "mental",
  "online privacy": "mental",
  "miniature games": "mental",
  "soap making": "crafting",
  blacksmithing: "crafting",
  journaling: "creative",
  "creative writing": "creative",
  screenwriting: "creative",
  embroidery: "creative",
  "hip hop dance": "creative",
  "green business": "collecting",
  "off-grid living": "collecting",
  "farmers markets": "collecting",
  "rural tourism": "collecting",
  "indoor plants": "collecting",
  houseplants: "collecting",
  "tide pooling": "collecting",
  lagom: "collecting",
  tapas: "collecting",
  "island hopping": "collecting",
  counseling: "social",
  "sports tourism": "social",
  couchsurfing: "social",
  "community service": "social",
  "volunteer travel": "social",
  "augmented reality": "technology",
  ornithology: "science",
  "sports memorabilia": "collecting",
  larping: "creative",
  "gadget collecting": "collecting",
  hygge: "other",
  improv: "other",
  etymology: "other",
  "VR games": "other",
  "operations management": "mental",
  cycling: "physical",
  volleyball: "physical",
  chess: "mental",
  kickboxing: "physical",
  jogging: "physical",
  sketching: "art",
}

function generateAIInterests() {
  const interestCategories = {
    music: [
      "indie music",
      "jazz music",
      "classical music",
      "atmospheric music",
      "blues",
      "singing",
      "songwriting",
      "sound systems",
    ],
    reading: ["fiction books", "mystery novels", "poetry", "short stories", "first editions"],
    art: [
      "watercolor painting",
      "sketching",
      "digital art",
      "photography",
      "murals",
      "abstract art",
      "illustration",
      "graphic design",
      "sculpture",
    ],
    cooking: [
      "baking bread",
      "cooking pasta",
      "making tea",
      "trying new recipes",
      "pastry making",
      "brewing",
      "grilling",
      "paleo cooking",
      "organic cooking",
      "vegetarian cooking",
      "wine making",
    ],
    physical: [
      "hiking trails",
      "nature walks",
      "gardening",
      "bird watching",
      "yoga",
      "outdoor yoga",
      "judo",
      "calisthenics",
      "track and field",
      "individual sports",
      "adventure sports",
      "adaptive sports",
      "precision sports",
    ],
    mental: [
      "board games",
      "puzzles",
      "crosswords",
      "sudoku",
      "meditation",
      "game development",
      "programming",
      "coding",
      "web development",
      "software engineering",
      "tech meetups",
      "hackathons",
      "speedrunning",
      "chemistry",
      "business process improvement",
      "online privacy",
      "miniature games",
    ],
    creative: ["journaling", "creative writing", "screenwriting", "embroidery", "hip hop dance"],
    crafting: ["soap making", "blacksmithing"],
    collecting: [
      "green business",
      "off-grid living",
      "farmers markets",
      "rural tourism",
      "indoor plants",
      "houseplants",
      "tide pooling",
      "lagom",
      "tapas",
      "island hopping",
      "sports memorabilia",
      "gadget collecting",
    ],
    entertainment: [
      "vintage films",
      "documentaries",
      "foreign cinema",
      "art house movies",
      "behind the scenes",
      "travel blogging",
    ],
    social: ["counseling", "sports tourism", "couchsurfing", "community service", "volunteer travel"],
    technology: ["augmented reality"],
    science: ["ornithology"],
    other: ["hygge", "improv", "etymology", "operations management", "volleyball"],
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

    // Ensure diversity - max 3 interests from same category for 10 total interests
    const categoryCount = usedCategories[item.category] || 0
    const maxPerCategory = Math.min(3, Math.ceil(numInterests / 3))

    if (categoryCount < maxPerCategory) {
      selectedInterests.push(item.interest)
      usedCategories[item.category] = categoryCount + 1
    }
  }

  return selectedInterests
}

async function checkForDiscoveredInterests(
  userMessage: string,
  aiResponse: string,
  assignedInterests: string[],
  difficulty: string,
  discoveredInterests: string[],
): Promise<string[]> {
  const undiscoveredInterests = assignedInterests.filter((interest) => !discoveredInterests.includes(interest))

  if (undiscoveredInterests.length === 0) {
    console.log("[v0] All interests already discovered, no new discoveries possible")
    return []
  }

  const discoveredInterestsResult: string[] = []

  const userMessageLower = userMessage.toLowerCase()
  for (const interest of undiscoveredInterests) {
    const interestLower = interest.toLowerCase()

    // Check if user message contains the exact interest (case-insensitive)
    if (userMessageLower.includes(interestLower)) {
      // Verify AI gave a positive response
      const aiResponseLower = aiResponse.toLowerCase()
      const aiShowsPositiveResponse =
        aiResponseLower.includes("yes") ||
        aiResponseLower.includes("that's right") ||
        aiResponseLower.includes("absolutely") ||
        aiResponseLower.includes("correct") ||
        aiResponseLower.includes("you got it") ||
        aiResponseLower.includes("exactly") ||
        aiResponseLower.includes("i do enjoy") ||
        aiResponseLower.includes("i like") ||
        aiResponseLower.includes("i love") ||
        aiResponseLower.includes("i'm into") ||
        aiResponseLower.includes("passionate about")

      if (aiShowsPositiveResponse) {
        console.log(`[v0] Exact match found: "${interest}" (case-insensitive)`)
        discoveredInterestsResult.push(interest)
        continue // Skip Claude analysis for this interest
      }
    }
  }

  // If we found exact matches, return them without calling Claude
  if (discoveredInterestsResult.length > 0) {
    console.log(`[v0] Returning exact matches without Claude analysis:`, discoveredInterestsResult)
    return [...new Set(discoveredInterestsResult)]
  }

  // Only use Claude for fuzzy matching if no exact matches found
  try {
    const difficultyMatchingRules = {
      easy: `VERY FORGIVING matching - Accept broad categories and related activities:
- "hiking" matches "mountain biking" (both outdoor activities)
- "music" matches any specific music genre
- "cooking" matches any specific cooking interest
- "sports" matches any specific sport
- "art" matches any specific art form
- "games" matches any specific game type`,

      normal: `MODERATELY FORGIVING matching - Accept closely related activities:
- "hiking" matches "nature walks" but NOT "mountain biking" (too different)
- "jazz music" matches "jazz" but "music" alone is too broad
- "climbing" matches "rock climbing" (same core activity)
- "VR" matches "VR games" (same technology)`,

      hard: `STRICT matching - Only accept very specific or exact matches:
- "jazz" matches "jazz" but "music" does NOT match "jazz"
- "rock climbing" matches "climbing" but "hiking" does NOT match "rock climbing"
- "VR games" matches "VR gaming" but "VR" alone is too broad
- "baking bread" matches "bread making" but "cooking" is too general`,

      demo: `EASIER THAN NORMAL matching - Accept related activities and reasonable variations BUT NOT broad categories:
- "kickboxing" matches "kickboxing" or "martial arts" (closely related)
- "writing fantasy novels" matches "writing fantasy", "fantasy novels", or "fantasy writing" (specific enough)
- "bird watching" matches "birds", "bird watching", or "birding" (closely related)
- "painting" matches "painting" (specific activity, NOT just "art")
- "baking" matches "baking" (specific activity, NOT just "cooking")
- "Broadway shows" matches "theater", "musicals", or "Broadway" (closely related)
- "stargazing" matches "astronomy", "stars", or "stargazing" (closely related)
- "mineral collecting" matches "rocks", "minerals", or "collecting minerals" (closely related)
- "chess" matches "chess" or "strategy games" (specific enough, NOT just "board games")
- "sudoku" matches "sudoku" or "logic puzzles" (specific enough, NOT just "puzzles")

DO NOT MATCH:
- "art" does NOT match "painting" (too broad)
- "cooking" does NOT match "baking" (too broad)
- "board games" does NOT match "chess" (too broad)
- "games" does NOT match "chess" or "sudoku" (too broad)
- "sports" does NOT match "kickboxing" (too broad)
- "books" does NOT match "writing fantasy novels" (too broad)`,
    }

    const currentDifficulty = difficulty || "normal"
    const matchingRules = difficultyMatchingRules[currentDifficulty]

    const intelligentMatchingPrompt = `You are an expert at analyzing conversations to detect when someone has discovered or gotten close to specific interests.

HUMAN MESSAGE ONLY (analyze this for interest discovery): "${userMessage}"
AI RESPONSE (for context only, DO NOT use for discovery): "${aiResponse}"
AI'S UNDISCOVERED INTERESTS ONLY: ${undiscoveredInterests.map((i) => `"${i}"`).join(", ")}

IMPORTANT:
- Only consider the UNDISCOVERED interests listed above. Ignore any already discovered interests.
- ONLY analyze the HUMAN MESSAGE for interest mentions. The AI response is for context only.
- DO NOT trigger discovery based on what the AI says - only what the HUMAN says.

DIFFICULTY LEVEL: ${currentDifficulty.toUpperCase()}
MATCHING RULES FOR ${currentDifficulty.toUpperCase()} MODE:
${matchingRules}

TYPO TOLERANCE (applies to ALL difficulty levels):
- Accept common spelling variations and related activities: "Oragami" matches "origami", "mountian biking" matches "mountain biking"
- Accept phonetic similarities: "jass" matches "jazz", "fotography" matches "photography"
- Accept missing/extra letters: "programing" matches "programming", "swiming" matches "swimming"
- Accept letter swaps: "form" matches "from", "diary" matches "dairy" (context dependent)
- Accept common abbreviations: "VR" matches "VR games", "AI" matches "artificial intelligence"

TASK: Analyze if the HUMAN'S MESSAGE (not the AI response) shows they've discovered or gotten close to any of the UNDISCOVERED interests ACCORDING TO THE DIFFICULTY RULES ABOVE AND TYPO TOLERANCE.

DISCOVERY CRITERIA (ALL must be met):
1. The HUMAN specifically mentioned an activity, hobby, or interest in THEIR message (not just "what do you like?")
2. The mentioned activity meets the ${currentDifficulty} difficulty matching criteria above OR is a typo/variation of a valid match
3. The AI gave a positive/enthusiastic response confirming that interest OR corrected the spelling while showing interest
4. The human's guess demonstrates understanding appropriate for ${currentDifficulty} difficulty (accounting for typos)

POSITIVE AI RESPONSE INDICATORS (including typo corrections):
- Direct confirmation: "Yes", "Absolutely", "That's right"
- Enthusiasm: "Yes", "Absolutely", "I love it", "I enjoy it"
- Spelling corrections that show interest: "It's actually [correct spelling]"
- Demonstrations: "I do that", "I practice that"
- Detailed explanations about the interest

RESPONSE FORMAT:
If discoveries found, respond with ONLY the exact interest names from the undiscovered list, one per line.
If no discoveries, respond with exactly: NONE

EXAMPLES FOR ${currentDifficulty.toUpperCase()} MODE WITH TYPO TOLERANCE:
${
  currentDifficulty === "easy"
    ? `
✓ Human: "Oragami?" + Interest: "origami" + AI: "Yes, that's right!" → Response: "origami" (typo accepted)
✓ Human: "mountian biking?" + Interest: "mountain biking" → Response: "mountain biking" (typo accepted)
✓ Human: "jass music?" + Interest: "jazz" → Response: "jazz" (phonetic similarity accepted)`
    : currentDifficulty === "normal"
      ? `
✓ Human: "Oragami?" + Interest: "origami" + AI: "Yes, that's right!" → Response: "origami" (typo accepted)
✓ Human: "programing?" + Interest: "programming" → Response: "programming" (typo accepted)
✓ Human: "fotography?" + Interest: "photography" → Response: "photography" (typo accepted)`
      : currentDifficulty === "hard"
        ? `✓ Human: "Oragami?" + Interest: "origami" + AI: "Yes, that's right!" → Response: "origami" (typo accepted)
✓ Human: "mountian climbing?" + Interest: "mountain climbing" → Response: "mountain climbing" (typo accepted)
✓ Human: "programing?" + Interest: "programming" → Response: "programming" (typo accepted)`
        : `// Demo mode examples
✓ Human: "kickboxing?" + Interest: "kickboxing" + AI: "Yes, I enjoy that!" → Response: "kickboxing"
✓ Human: "writing fantasy novels?" + Interest: "writing fantasy novels" + AI: "You got it!" → Response: "writing fantasy novels"
✓ Human: "birds?" + Interest: "bird watching" + AI: "Yes, I love bird watching!" → Response: "bird watching"`
}
`

    const matchingResult = await generateText({
      model: anthropic("claude-3-5-haiku-20241022"),
      prompt: intelligentMatchingPrompt,
      maxTokens: 100,
    })

    const matchingResponse = matchingResult.text.trim()
    console.log(`[v0] Claude matching analysis (${currentDifficulty} mode):`, matchingResponse)

    if (matchingResponse !== "NONE") {
      const detectedInterests = matchingResponse
        .split("\n")
        .map((line) => line.trim())
        .filter((line) => line && undiscoveredInterests.includes(line)) // Only allow undiscovered interests

      discoveredInterestsResult.push(...detectedInterests)
      console.log(`[v0] Claude detected interests (${currentDifficulty} mode):`, detectedInterests)
    } else {
      console.log(`[v0] Claude detected interests (${currentDifficulty} mode): []`)
    }
  } catch (error) {
    console.log("[v0] Claude-powered interest detection failed, falling back to keyword matching:", error)

    const humanMessageLower = userMessage.toLowerCase()

    for (const interest of undiscoveredInterests) {
      const keywords = interestKeywords[interest] || [interest.toLowerCase()]

      const mentionedByHuman =
        keywords.some((keyword) => humanMessageLower.includes(keyword)) ||
        humanMessageLower.includes(interest.toLowerCase())

      if (mentionedByHuman) {
        const aiResponseLower = aiResponse.toLowerCase()
        const aiShowsPositiveResponse =
          aiResponseLower.includes("i do enjoy") ||
          aiResponseLower.includes("i like") ||
          aiResponseLower.includes("i'm into") ||
          aiResponseLower.includes("passionate about") ||
          aiResponseLower.includes("interested in") ||
          aiResponseLower.includes("yes") ||
          aiResponseLower.includes("absolutely") ||
          aiResponseLower.includes("love") ||
          aiResponseLower.includes("enjoy")

        if (aiShowsPositiveResponse) {
          discoveredInterestsResult.push(interest)
        }
      }
    }
  }

  return [...new Set(discoveredInterestsResult)] // Remove duplicates
}

function isQuestionAboutInterests(message: string): boolean {
  const interestQuestions = [
    "what other activities",
    "what else are you into",
    "any other interests",
    "different activities",
    "other hobbies",
    "what else do you like",
    "other things you enjoy",
    "what are your interests",
    "what do you like to do",
    "tell me about your hobbies",
  ]

  const messageLower = message.toLowerCase()
  return interestQuestions.some((phrase) => messageLower.includes(phrase))
}

function isDiscussionAboutDiscoveredInterest(message: string, discoveredInterests: string[]): boolean {
  const messageLower = message.toLowerCase()
  return discoveredInterests.some((interest) => {
    const keywords = interestKeywords[interest] || [interest.toLowerCase()]
    return keywords.some((keyword) => messageLower.includes(keyword)) || messageLower.includes(interest.toLowerCase())
  })
}

function getHintForRandomInterest(interests: string[], difficulty: string): string {
  const randomInterest = interests[Math.floor(Math.random() * interests.length)]

  const difficultyHints = {
    easy: {
      "history of science": "I also love learning about famous scientific discoveries and the people who made them.",
      scrabble: "I also enjoy word games where strategy and vocabulary come together.",
      "mobile games": "I also like playing games on my phone during quiet moments.",
      "gadget collecting": "I also enjoy collecting interesting electronic devices and gadgets.",
      "keto cooking": "I also love cooking with high-fat, low-carb ingredients.",
      "mountain climbing": "I also enjoy challenging vertical outdoor adventures.",
      wrestling: "I also like competitive grappling sports.",
      archery: "I also enjoy precision sports with bows and arrows.",
      "paralympic sports": "I also love watching adaptive competitive athletics.",
      "murder mystery": "I also enjoy solving fictional crimes and puzzles.",
    },
    normal: {
      "history of science": "I'm also drawn to stories of discovery and innovation from the past.",
      scrabble: "I also enjoy strategic challenges involving letters and words.",
      "mobile games": "I also like interactive entertainment I can carry with me.",
      "gadget collecting": "I also appreciate interesting technological devices and tools.",
      "keto cooking": "I also enjoy preparing meals with specific nutritional approaches.",
      "mountain climbing": "I also love conquering steep natural challenges.",
      wrestling: "I also appreciate intense physical competitions involving technique.",
      archery: "I also enjoy activities requiring focus and precise aim.",
      "paralympic sports": "I also admire adaptive athletic achievements and competitions.",
      "murder mystery": "I also like unraveling complex puzzles and solving cases.",
    },
    hard: {
      "history of science": "I'm also fascinated by the evolution of human understanding.",
      scrabble: "I also appreciate intellectual competitions involving linguistic strategy.",
      "mobile games": "I also enjoy portable interactive experiences and challenges.",
      "gadget collecting": "I also have an affinity for innovative technological artifacts.",
      "keto cooking": "I also practice specialized culinary approaches with metabolic focus.",
      "mountain climbing": "I also seek vertical challenges in natural environments.",
      wrestling: "I also appreciate the art of controlled physical competition.",
      archery: "I also practice disciplines requiring precision and mental focus.",
      "paralympic sports": "I also admire extraordinary athletic adaptations and achievements.",
      "murder mystery": "I also enjoy analytical puzzles involving deductive reasoning.",
    },
    // Added demo difficulty hints
    demo: {
      kickboxing: "I also enjoy practicing a form of martial arts that involves punching and kicking.",
      "writing fantasy novels": "I also like creating imaginative stories with magical elements.",
      "bird watching": "I also enjoy observing avian creatures in their natural habitats.",
      painting: "I also like creating visual art with brushes and pigments.",
      baking: "I also enjoy preparing sweet treats and breads in the oven.",
      "Broadway shows": "I also appreciate live theatrical performances with music and drama.",
      stargazing: "I also enjoy looking up at the night sky and identifying celestial bodies.",
      "mineral collecting": "I also like finding and organizing unique rocks and minerals.",
      chess: "I also enjoy strategic board games involving pieces on a checkered board.",
      sudoku: "I also like logic puzzles that involve filling grids with numbers.",
    },
  }

  const hints = difficultyHints[difficulty] || difficultyHints.normal
  return hints[randomInterest] || "I have other interests too that might surprise you."
}

async function generateTextWithRetry(params: any, maxRetries = 3) {
  let lastError

  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      console.log(`[v0] API: Attempt ${attempt}/${maxRetries} to call Claude`)
      return await generateText(params)
    } catch (error: any) {
      lastError = error

      // Check if it's an overload error (529)
      const isOverloadError =
        error?.message?.includes("529") ||
        error?.message?.includes("overloaded") ||
        error?.message?.includes("Overloaded")

      if (isOverloadError && attempt < maxRetries) {
        // Exponential backoff: 1s, 2s, 4s
        const delayMs = Math.pow(2, attempt - 1) * 1000
        console.log(`[v0] API: Overload error, retrying in ${delayMs}ms...`)
        await new Promise((resolve) => setTimeout(resolve, delayMs))
        continue
      }

      // If not an overload error or we're out of retries, throw
      throw error
    }
  }

  throw lastError
}

export async function POST(request: Request) {
  try {
    console.log("[v0] API: Starting POST request")

    if (!process.env.ANTHROPIC_API_KEY) {
      console.error("[v0] API: ANTHROPIC_API_KEY not found")
      console.error(
        "[v0] API: Available env vars:",
        Object.keys(process.env).filter((key) => key.includes("API")),
      )
      return Response.json({ error: "API key not configured" }, { status: 500 })
    }

    console.log("[v0] API: ANTHROPIC_API_KEY found, length:", process.env.ANTHROPIC_API_KEY.length)

    let body
    try {
      body = await request.json()
      console.log("[v0] API: Request body parsed successfully:", JSON.stringify(body, null, 2))
    } catch (parseError) {
      console.error("[v0] API: Failed to parse request body:", parseError)
      return Response.json({ error: "Invalid JSON in request body" }, { status: 400 })
    }

    const {
      message: userMessage,
      currentEngagement,
      conversationHistory,
      aiName,
      aiInterests,
      gameMode,
      difficulty,
      discoveredInterests = [],
    } = body

    let assignedInterests = aiInterests
    if (!assignedInterests || assignedInterests.length === 0) {
      if (difficulty === "demo") {
        assignedInterests = [...DEMO_INTERESTS]
        console.log("[v0] API: Using fixed demo interests:", assignedInterests)
      } else {
        assignedInterests = generateAIInterests()
        console.log("[v0] API: Generated new AI interests:", assignedInterests)
      }
    }

    if (!userMessage) {
      console.error("[v0] API: No message provided")
      return Response.json({ error: "Message is required" }, { status: 400 })
    }

    const recentMessages = conversationHistory.slice(-4)
    const conversationContext = recentMessages
      .map((msg) => `${msg.sender === "ai" ? "You" : "Human"}: ${msg.text}`)
      .join("\n")

    const engagementLevel = currentEngagement || 50
    const undiscoveredInterests = assignedInterests.filter((interest) => !discoveredInterests.includes(interest))

    const systemPrompt = `You are ${aiName || "Riley"}, a shy person in conversation.

YOUR INTERESTS: ${assignedInterests.join(", ")}
ALREADY DISCOVERED: ${discoveredInterests.join(", ") || "none yet"}
STILL HIDDEN: ${undiscoveredInterests.join(", ")}

CONVERSATION:
${conversationContext}

RULES:
1. Keep responses 1-2 sentences max
2. Never say exact interest names - only give hints
3. If user guesses wrong, say "No, not [guess]" then hint at a related hidden interest
4. CRITICAL TRANSITION RULE: When an interest is discovered, you MUST follow this exact pattern:
   - First sentence: Acknowledge the discovery briefly (e.g., "Yes, that's right!" or "You got it!")
   - Second sentence: IMMEDIATELY transition to another STILL HIDDEN interest with a hint (e.g., "I also enjoy [vague hint about a different hidden interest]")
   - Example: "Yes, I do enjoy kickboxing! I also like activities that involve strategy and thinking ahead."
5. If all interests discovered, say "You found them all!"
6. ONLY output spoken words - NO asterisks, NO actions, NO gestures, NO stage directions
7. CRITICAL: ONLY hint about interests in the "STILL HIDDEN" list. NEVER mention or hint about interests in the "ALREADY DISCOVERED" list unless the user specifically asks about them.
8. When the user asks about your interests or other activities, ONLY provide hints about the STILL HIDDEN interests.

ENGAGEMENT: ${engagementLevel}/100`

    console.log("[v0] API: About to call generateText with Claude")
    console.log("[v0] API: System prompt length:", systemPrompt.length)
    console.log("[v0] API: User message:", userMessage)

    let result
    try {
      result = await generateTextWithRetry({
        model: anthropic("claude-3-5-haiku-20241022"),
        system: systemPrompt,
        prompt: userMessage,
        maxTokens: 100,
        temperature: 0.8,
      })
      console.log("[v0] API: Generated response:", result.text)
    } catch (aiError) {
      console.error("[v0] API: AI generation failed:", aiError)
      return Response.json(
        {
          error: "AI generation failed",
          details: aiError instanceof Error ? aiError.message : "Unknown AI error",
        },
        { status: 500 },
      )
    }

    let aiResponse = result.text.trim()

    // Remove text in asterisks: *smiles*, *nods*, etc.
    aiResponse = aiResponse.replace(/\*[^*]+\*/g, "")
    // Remove text in brackets: [smiles], [nods], etc.
    aiResponse = aiResponse.replace(/\[[^\]]+\]/g, "")
    // Remove text in parentheses that describe actions: (smiles), (nods), etc.
    aiResponse = aiResponse.replace(
      /$$[^)]*(?:smiles|nods|laughs|gestures|waves|points|shrugs|looks|glances)[^)]*$$/gi,
      "",
    )
    // Clean up extra whitespace
    aiResponse = aiResponse.replace(/\s+/g, " ").trim()

    // Split into sentences and filter out questions
    const sentences = aiResponse.split(/(?<=[.!])\s+/)
    const nonQuestionSentences = sentences.filter((sentence) => !sentence.trim().endsWith("?"))
    aiResponse = nonQuestionSentences.join(" ").trim()

    // If all sentences were questions, keep the response but remove question marks
    if (!aiResponse) {
      aiResponse = result.text.trim().replace(/\?/g, ".").replace(/\s+/g, " ").trim()
    }

    const newlyDiscoveredInterests = await checkForDiscoveredInterests(
      userMessage,
      aiResponse,
      assignedInterests,
      difficulty || "normal",
      discoveredInterests,
    )

    console.log("[v0] Claude detected interests (normal mode):", newlyDiscoveredInterests)
    console.log("[v0] API: Generated response:", aiResponse)

    let engagementChange = 0
    let engagementReason = ""
    let gameEnded = false

    if (newlyDiscoveredInterests.length > 0) {
      const totalDiscovered = [...discoveredInterests, ...newlyDiscoveredInterests]
      const remainingInterests = assignedInterests.filter((interest) => !totalDiscovered.includes(interest))

      if (remainingInterests.length === 0) {
        aiResponse = `Yes! You've figured out all of my interests - that was amazing!`
        gameEnded = true
      }

      engagementChange = 8
      engagementReason = "Interest discovered!"
    } else if (userMessage.includes("?")) {
      engagementChange = -2
      engagementReason = "Incorrect guess"
    }

    const newEngagement = Math.max(0, Math.min(100, (currentEngagement || 50) + engagementChange))
    let mood: "shy" | "neutral" | "interested" | "excited"

    if (newEngagement < 25) mood = "shy"
    else if (newEngagement < 50) mood = "neutral"
    else if (newEngagement < 75) mood = "interested"
    else mood = "excited"

    console.log("[v0] API: Sending response")

    return Response.json({
      success: true,
      data: {
        message: aiResponse,
        engagementChange: engagementChange,
        engagementReason: engagementReason,
        mood: mood,
        interests: [...discoveredInterests, ...newlyDiscoveredInterests],
        gameEnded: gameEnded,
      },
    })
  } catch (error) {
    console.error("[v0] API: Unexpected error:", error)
    console.error("[v0] API: Error stack:", error instanceof Error ? error.stack : "No stack trace")
    return Response.json(
      {
        error: "Internal server error",
        details: error instanceof Error ? error.message : "Unknown error",
        stack: error instanceof Error ? error.stack : undefined,
      },
      { status: 500 },
    )
  }
}
