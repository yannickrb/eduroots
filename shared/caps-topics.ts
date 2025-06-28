// CAPS Curriculum Topics for South African Education System
// Based on official CAPS documents for English and Mathematics

export interface CapsTopic {
  id: string;
  name: string;
  description?: string;
}

export interface CapsData {
  [grade: string]: {
    [subject: string]: CapsTopic[];
  };
}

export const CAPS_TOPICS: CapsData = {
  "R": {
    "English": [
      { id: "listening-speaking", name: "Listening and Speaking", description: "Oral communication skills" },
      { id: "phonics", name: "Phonics", description: "Letter sounds and recognition" },
      { id: "reading", name: "Reading", description: "Early reading skills" },
      { id: "writing", name: "Writing", description: "Letter formation and basic writing" },
      { id: "vocabulary", name: "Vocabulary Development", description: "Building basic vocabulary" }
    ],
    "Mathematics": [
      { id: "numbers-operations", name: "Numbers and Operations", description: "Counting and basic number concepts" },
      { id: "patterns", name: "Patterns", description: "Simple patterns and sequences" },
      { id: "shapes", name: "Shapes and Space", description: "Basic geometric shapes" },
      { id: "measurement", name: "Measurement", description: "Basic concepts of size and measurement" },
      { id: "data-handling", name: "Data Handling", description: "Simple sorting and classification" }
    ]
  },
  "1": {
    "English": [
      { id: "listening-speaking", name: "Listening and Speaking", description: "Basic oral communication" },
      { id: "phonics", name: "Phonics", description: "Letter-sound relationships" },
      { id: "reading", name: "Reading and Phonics", description: "Basic reading skills" },
      { id: "writing", name: "Writing and Handwriting", description: "Letter formation and simple words" },
      { id: "language-structure", name: "Language Structure and Conventions", description: "Basic grammar" }
    ],
    "Mathematics": [
      { id: "numbers-operations", name: "Numbers, Operations and Relationships", description: "Numbers 1-50, addition and subtraction" },
      { id: "patterns", name: "Patterns, Functions and Algebra", description: "Number patterns and sequences" },
      { id: "space-shape", name: "Space and Shape (Geometry)", description: "2D and 3D shapes" },
      { id: "measurement", name: "Measurement", description: "Length, mass, capacity, time" },
      { id: "data-handling", name: "Data Handling", description: "Collecting and organizing data" }
    ]
  },
  "2": {
    "English": [
      { id: "listening-speaking", name: "Listening and Speaking", description: "Extended oral communication" },
      { id: "phonics", name: "Phonics and Word Recognition", description: "Word building and recognition" },
      { id: "reading-comprehension", name: "Reading and Comprehension", description: "Reading for meaning" },
      { id: "writing", name: "Writing and Handwriting", description: "Sentence construction" },
      { id: "language-structure", name: "Language Structure and Conventions", description: "Grammar and punctuation" }
    ],
    "Mathematics": [
      { id: "numbers-operations", name: "Numbers, Operations and Relationships", description: "Numbers 1-100, multiplication tables" },
      { id: "patterns", name: "Patterns, Functions and Algebra", description: "Number patterns and relationships" },
      { id: "space-shape", name: "Space and Shape (Geometry)", description: "Properties of shapes" },
      { id: "measurement", name: "Measurement", description: "Standard units of measurement" },
      { id: "data-handling", name: "Data Handling", description: "Graphs and charts" }
    ]
  },
  "3": {
    "English": [
      { id: "listening-speaking", name: "Listening and Speaking", description: "Detailed oral presentations" },
      { id: "reading-comprehension", name: "Reading and Comprehension", description: "Reading various text types" },
      { id: "writing", name: "Writing and Handwriting", description: "Paragraph writing" },
      { id: "language-structure", name: "Language Structure and Conventions", description: "Parts of speech" },
      { id: "vocabulary", name: "Vocabulary in Context", description: "Word meanings and usage" }
    ],
    "Mathematics": [
      { id: "numbers-operations", name: "Numbers, Operations and Relationships", description: "Numbers to 1000, four operations" },
      { id: "patterns", name: "Patterns, Functions and Algebra", description: "Input/output rules" },
      { id: "space-shape", name: "Space and Shape (Geometry)", description: "Symmetry and transformations" },
      { id: "measurement", name: "Measurement", description: "Perimeter and area" },
      { id: "data-handling", name: "Data Handling", description: "Probability concepts" }
    ]
  },
  "4": {
    "English": [
      { id: "listening-speaking", name: "Listening and Speaking", description: "Group discussions and presentations" },
      { id: "reading-comprehension", name: "Reading and Comprehension", description: "Literature and informational texts" },
      { id: "writing", name: "Writing and Handwriting", description: "Creative and factual writing" },
      { id: "language-structure", name: "Language Structure and Conventions", description: "Sentence types and tenses" },
      { id: "vocabulary", name: "Vocabulary in Context", description: "Contextual word meanings" }
    ],
    "Mathematics": [
      { id: "numbers-operations", name: "Numbers, Operations and Relationships", description: "Numbers to 10000, fractions" },
      { id: "patterns", name: "Patterns, Functions and Algebra", description: "Number sequences and rules" },
      { id: "space-shape", name: "Space and Shape (Geometry)", description: "Angles and parallel lines" },
      { id: "measurement", name: "Measurement", description: "Time, mass, and volume" },
      { id: "data-handling", name: "Data Handling", description: "Bar graphs and pictographs" }
    ]
  },
  "5": {
    "English": [
      { id: "listening-speaking", name: "Listening and Speaking", description: "Formal presentations and debates" },
      { id: "reading-comprehension", name: "Reading and Comprehension", description: "Critical reading skills" },
      { id: "writing", name: "Writing and Handwriting", description: "Process writing approach" },
      { id: "language-structure", name: "Language Structure and Conventions", description: "Complex sentence structures" },
      { id: "vocabulary", name: "Vocabulary in Context", description: "Academic vocabulary" }
    ],
    "Mathematics": [
      { id: "numbers-operations", name: "Numbers, Operations and Relationships", description: "Decimal fractions and percentages" },
      { id: "patterns", name: "Patterns, Functions and Algebra", description: "Algebraic expressions" },
      { id: "space-shape", name: "Space and Shape (Geometry)", description: "Properties of 2D shapes" },
      { id: "measurement", name: "Measurement", description: "Area and perimeter calculations" },
      { id: "data-handling", name: "Data Handling", description: "Line graphs and stem-and-leaf plots" }
    ]
  },
  "6": {
    "English": [
      { id: "listening-speaking", name: "Listening and Speaking", description: "Advanced oral communication" },
      { id: "reading-comprehension", name: "Reading and Comprehension", description: "Inferential reading" },
      { id: "writing", name: "Writing and Handwriting", description: "Various text types" },
      { id: "language-structure", name: "Language Structure and Conventions", description: "Advanced grammar concepts" },
      { id: "vocabulary", name: "Vocabulary in Context", description: "Figurative language" }
    ],
    "Mathematics": [
      { id: "numbers-operations", name: "Numbers, Operations and Relationships", description: "Ratio and proportion" },
      { id: "patterns", name: "Patterns, Functions and Algebra", description: "Flow diagrams and formulae" },
      { id: "space-shape", name: "Space and Shape (Geometry)", description: "Properties of 3D objects" },
      { id: "measurement", name: "Measurement", description: "Surface area and volume" },
      { id: "data-handling", name: "Data Handling", description: "Probability and statistics" }
    ]
  },
  "7": {
    "English": [
      { id: "listening-speaking", name: "Listening and Speaking", description: "Critical listening and speaking" },
      { id: "reading-comprehension", name: "Reading and Comprehension", description: "Literary analysis" },
      { id: "writing", name: "Writing and Handwriting", description: "Persuasive and descriptive writing" },
      { id: "language-structure", name: "Language Structure and Conventions", description: "Text cohesion and style" },
      { id: "vocabulary", name: "Vocabulary in Context", description: "Etymology and word formation" }
    ],
    "Mathematics": [
      { id: "numbers-operations", name: "Numbers, Operations and Relationships", description: "Integers and rational numbers" },
      { id: "patterns", name: "Patterns, Functions and Algebra", description: "Algebraic equations" },
      { id: "space-shape", name: "Space and Shape (Geometry)", description: "Geometric constructions" },
      { id: "measurement", name: "Measurement", description: "Scale and map work" },
      { id: "data-handling", name: "Data Handling", description: "Statistical analysis" }
    ]
  }
};

// Helper function to get topics for a specific grade and subject
export function getTopicsForGradeAndSubject(grade: string, subject: string): CapsTopic[] {
  return CAPS_TOPICS[grade]?.[subject] || [];
}

// Helper function to get all topic names for auto-complete
export function getTopicNames(grade: string, subject: string): string[] {
  const topics = getTopicsForGradeAndSubject(grade, subject);
  return topics.map(topic => topic.name);
}