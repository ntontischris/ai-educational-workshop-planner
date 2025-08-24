import { GoogleGenAI, Type, GenerateContentResponse, Content } from "@google/genai";
import type { Lesson, ChatMessage, Part } from '../types';

const API_KEY = process.env.API_KEY;

if (!API_KEY) {
  throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: API_KEY });

// Centralized configuration
const AI_CONFIG = {
  model: 'gemini-2.0-flash',
  temperatures: {
    workshopPlan: 0.7,      // Balanced creativity and structure
    teacherScript: 0.6,     // More consistency, less variation
    studentWorksheet: 0.5,  // High consistency for educational material
    parentUpdate: 0.7,      // Natural, engaging tone
    chatResponse: 0.8,      // More creative, conversational
    socialMedia: 0.85,      // Creative, engaging content
    imageGeneration: 0.9    // Maximum creativity for visuals
  },
  maxRetries: 3,
  defaultTopP: 0.95
} as const;

// Error types and handling
enum ErrorType {
  VALIDATION_ERROR = 'validation_error',
  API_ERROR = 'api_error',
  PARSING_ERROR = 'parsing_error',
  QUALITY_ERROR = 'quality_error',
  TIMEOUT_ERROR = 'timeout_error',
  RATE_LIMIT_ERROR = 'rate_limit_error'
}

interface ServiceError {
  type: ErrorType;
  message: string;
  originalError?: any;
  retryable: boolean;
  userMessage: string;
}

class GeminiServiceError extends Error {
  public type: ErrorType;
  public retryable: boolean;
  public userMessage: string;
  public originalError?: any;

  constructor(serviceError: ServiceError) {
    super(serviceError.message);
    this.type = serviceError.type;
    this.retryable = serviceError.retryable;
    this.userMessage = serviceError.userMessage;
    this.originalError = serviceError.originalError;
    this.name = 'GeminiServiceError';
  }
}

// Retry logic with exponential backoff and fallback strategies
async function executeWithRetry<T>(
  operation: () => Promise<T>,
  validator?: (result: T) => boolean,
  maxRetries: number = AI_CONFIG.maxRetries,
  operationType: string = 'operation',
  fallbackOperation?: () => Promise<T>
): Promise<T> {
  let lastError: any;
  
  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      const result = await operation();
      
      // Validate result if validator provided
      if (validator && !validator(result)) {
        throw new GeminiServiceError({
          type: ErrorType.QUALITY_ERROR,
          message: `Quality validation failed on attempt ${attempt}`,
          retryable: attempt < maxRetries,
          userMessage: `Η ποιότητα της απάντησης δεν πληροί τα κριτήρια. Δοκιμάζω ξανά...`
        });
      }
      
      return result;
      
    } catch (error) {
      lastError = error;
      
      // Don't retry non-retryable errors
      if (error instanceof GeminiServiceError && !error.retryable) {
        throw error;
      }
      
      // Don't retry validation errors from user input
      if (error instanceof Error && error.message.includes('Παράμετρος')) {
        throw error;
      }
      
      // Log attempt
      console.warn(`${operationType} attempt ${attempt}/${maxRetries} failed:`, error.message);
      
      // Try fallback on last attempt if provided
      if (attempt === maxRetries && fallbackOperation) {
        try {
          console.info(`${operationType} trying fallback strategy...`);
          const fallbackResult = await fallbackOperation();
          
          // Validate fallback result with relaxed criteria
          if (validator && !validator(fallbackResult)) {
            // For fallback, we're more lenient - just check basic structure
            if (typeof fallbackResult === 'string' && fallbackResult.length > 50) {
              console.info(`${operationType} fallback succeeded with basic validation`);
              return fallbackResult;
            }
          } else {
            console.info(`${operationType} fallback succeeded`);
            return fallbackResult;
          }
        } catch (fallbackError) {
          console.warn(`${operationType} fallback also failed:`, fallbackError.message);
          // Continue with original error handling
        }
      }
      
      // If not the last attempt, wait before retry
      if (attempt < maxRetries) {
        const delay = Math.pow(2, attempt - 1) * 1000; // Exponential backoff
        await new Promise(resolve => setTimeout(resolve, delay));
      }
    }
  }
  
  // All retries exhausted
  throw createServiceError(lastError, `${operationType} failed after ${maxRetries} attempts`);
}

// Error categorization
function createServiceError(error: any, context: string): GeminiServiceError {
  if (error instanceof GeminiServiceError) {
    return error;
  }
  
  const errorMessage = error?.message || 'Unknown error';
  
  // API-related errors
  if (errorMessage.includes('API key') || errorMessage.includes('authentication')) {
    return new GeminiServiceError({
      type: ErrorType.API_ERROR,
      message: `API Authentication Error: ${errorMessage}`,
      originalError: error,
      retryable: false,
      userMessage: 'Πρόβλημα με το API key. Παρακαλώ ελέγξτε τις ρυθμίσεις.'
    });
  }
  
  if (errorMessage.includes('rate limit') || errorMessage.includes('quota')) {
    return new GeminiServiceError({
      type: ErrorType.RATE_LIMIT_ERROR,
      message: `Rate Limit Error: ${errorMessage}`,
      originalError: error,
      retryable: true,
      userMessage: 'Πάρα πολλές αιτήσεις. Παρακαλώ περιμένετε λίγο και δοκιμάστε ξανά.'
    });
  }
  
  if (errorMessage.includes('timeout') || errorMessage.includes('network')) {
    return new GeminiServiceError({
      type: ErrorType.TIMEOUT_ERROR,
      message: `Network/Timeout Error: ${errorMessage}`,
      originalError: error,
      retryable: true,
      userMessage: 'Πρόβλημα σύνδεσης. Δοκιμάζω ξανά...'
    });
  }
  
  // JSON parsing errors
  if (errorMessage.includes('JSON') || errorMessage.includes('parse')) {
    return new GeminiServiceError({
      type: ErrorType.PARSING_ERROR,
      message: `JSON Parsing Error: ${errorMessage}`,
      originalError: error,
      retryable: true,
      userMessage: 'Σφάλμα στην επεξεργασία της απάντησης. Δοκιμάζω με διαφορετικό τρόπο...'
    });
  }
  
  // Default error
  return new GeminiServiceError({
    type: ErrorType.API_ERROR,
    message: `${context}: ${errorMessage}`,
    originalError: error,
    retryable: true,
    userMessage: 'Προέκυψε ένα πρόβλημα. Δοκιμάζω ξανά...'
  });
}

// Validation helpers
function validateInput(params: Record<string, any>): void {
  for (const [key, value] of Object.entries(params)) {
    if (value === null || value === undefined || value === '') {
      throw new Error(`Παράμετρος '${key}' δεν μπορεί να είναι κενή`);
    }
  }
}

function validateLessonArray(data: any[]): void {
  if (!Array.isArray(data) || data.length === 0) {
    throw new Error("Η απάντηση της ΑΙ δεν έχει την αναμενόμενη δομή.");
  }
  
  // Check if each lesson has required fields
  data.forEach((lesson, index) => {
    if (!lesson.titelos || !lesson.stoxoi || !lesson.ylika) {
      throw new Error(`Το μάθημα ${index + 1} δεν έχει τα απαιτούμενα πεδία`);
    }
  });
}

// Quality validation functions
function validateWorkshopPlanQuality(lessons: Lesson[]): boolean {
  try {
    // Basic structure validation
    if (!Array.isArray(lessons) || lessons.length === 0) return false;
    
    for (const lesson of lessons) {
      // Required fields validation
      if (!lesson.titelos || lesson.titelos.length < 10) return false;
      if (!lesson.stoxoi || !Array.isArray(lesson.stoxoi) || lesson.stoxoi.length < 2) return false;
      if (!lesson.ylika || !Array.isArray(lesson.ylika) || lesson.ylika.length < 1) return false;
      
      // Content quality validation
      if (!lesson.diadikasia_didaskalias || 
          !lesson.diadikasia_didaskalias.kyria_drastiriotita || 
          lesson.diadikasia_didaskalias.kyria_drastiriotita.length < 50) return false;
      
      if (!lesson.axiologisi || lesson.axiologisi.length < 20) return false;
      
      // Check for markdown formatting in key fields
      const hasMarkdown = lesson.diadikasia_didaskalias.kyria_drastiriotita.includes('**') ||
                         lesson.diadikasia_didaskalias.kyria_drastiriotita.includes('*');
      if (!hasMarkdown) return false;
    }
    
    return true;
  } catch (error) {
    return false;
  }
}

function validateTextContentQuality(content: string, minLength: number = 100): boolean {
  try {
    // Basic length check
    if (!content || content.length < minLength) return false;
    
    // Check for placeholder text
    const placeholders = ['[', ']', 'TODO', 'PLACEHOLDER', '...'];
    if (placeholders.some(p => content.includes(p))) return false;
    
    // Check for proper sentence structure (Greek text)
    const sentences = content.split(/[.!;]/);
    if (sentences.length < 3) return false;
    
    // Check for repeated content (basic check)
    const words = content.toLowerCase().split(/\s+/);
    const uniqueWords = new Set(words);
    if (uniqueWords.size / words.length < 0.3) return false; // Too repetitive
    
    return true;
  } catch (error) {
    return false;
  }
}

function validateSocialMediaPostQuality(content: string): boolean {
  try {
    if (!content || content.length < 50) return false;
    
    // Should contain platform-specific indicators
    const platforms = ['Facebook', 'Instagram', 'Story'];
    const hasPlatformContent = platforms.some(p => content.includes(p));
    if (!hasPlatformContent) return false;
    
    // Should contain hashtags
    if (!content.includes('#')) return false;
    
    // Should have proper structure with separations
    if (!content.includes('**')) return false;
    
    return true;
  } catch (error) {
    return false;
  }
}

// Fallback strategies
function getSimplifiedWorkshopPrompt(topic: string, ageGroup: string, lessonCount: number): string {
  return `Δημιούργησε ${lessonCount} απλά μαθήματα για το θέμα "${topic}" για ${ageGroup}.

Για κάθε μάθημα χρειάζομαι:
- Τίτλο
- Στόχους (λίστα)
- Υλικά (λίστα)  
- Κύρια δραστηριότητα (περιγραφή)
- Αξιολόγηση

Απάντησε σε JSON format με array από objects.`;
}

function getSimplifiedTextPrompt(context: string): string {
  return `${context}

Γράψε ένα σύντομο, χρήσιμο κείμενο για τον παραπάνω σκοπό. 
Χρησιμοποίησε απλή γλώσσα και ξεκάθαρη δομή.`;
}

// Age-specific adaptations
function getAgeSpecificGuidance(ageGroup: string): string {
  const lowerAge = ageGroup.toLowerCase();
  
  if (lowerAge.includes('4-6') || lowerAge.includes('5-7') || lowerAge.includes('νηπιαγωγείο')) {
    return `
**ΗΛΙΚΙΑ 4-6 ΕΤΩΝ - Ειδικές Οδηγίες:**
- Διάρκεια δραστηριότητας: Μέγιστο 15-20 λεπτά
- Γλώσσα: Πολύ απλή, παιχνιδιάρικη
- Υλικά: Μεγάλα, ασφαλή, ζωηρόχρωμα
- Δραστηριότητες: Κινητικές, hands-on, storytelling
- Αξιολόγηση: Παρατήρηση και προφορικές ερωτήσεις`;
  }
  
  if (lowerAge.includes('7-9') || lowerAge.includes('8-10') || lowerAge.includes('δημοτικό')) {
    return `
**ΗΛΙΚΙΑ 7-9 ΕΤΩΝ - Ειδικές Οδηγίες:**
- Διάρκεια δραστηριότητας: 20-30 λεπτά
- Γλώσσα: Απλή αλλά πιο τεχνική
- Υλικά: Συνδυασμός χειρόγραφου και ψηφιακού
- Δραστηριότητες: Project-based, ομαδικές, πειράματα
- Αξιολόγηση: Μικρές εργασίες και παρουσιάσεις`;
  }
  
  if (lowerAge.includes('10-12') || lowerAge.includes('11-13') || lowerAge.includes('γυμνάσιο')) {
    return `
**ΗΛΙΚΙΑ 10-12 ΕΤΩΝ - Ειδικές Οδηγίες:**
- Διάρκεια δραστηριότητας: 30-45 λεπτά
- Γλώσσα: Πιο σύνθετη, επιστημονική ορολογία
- Υλικά: Ψηφιακά εργαλεία, διαδικτυακή έρευνα
- Δραστηριότητες: Έρευνα, δημιουργία, critical thinking
- Αξιολόγηση: Αναλυτικές εργασίες και αυτοαξιολόγηση`;
  }
  
  // Default για άλλες ηλικίες
  return `
**ΓΕΝΙΚΕΣ ΟΔΗΓΙΕΣ - ${ageGroup}:**
- Προσαρμόστε τη διάρκεια στην ηλικία
- Χρησιμοποιήστε κατάλληλη γλώσσα
- Ενσωματώστε διαδραστικά στοιχεία
- Παρέχετε πολλαπλούς τρόπους συμμετοχής`;
}

export async function generateWorkshopPlan(topic: string, ageGroup: string, lessonCount: number): Promise<Lesson[]> {
  // Validate inputs
  validateInput({ topic, ageGroup, lessonCount });
  
  if (lessonCount < 1 || lessonCount > 20) {
    throw new Error("Ο αριθμός μαθημάτων πρέπει να είναι μεταξύ 1 και 20");
  }

  const prompt = `<role>
Είσαι εξαιρετικός σχεδιαστής εκπαιδευτικών προγραμμάτων με 20ετή εμπειρία στην ανάπτυξη παιδαγωγικού περιεχομένου. Ειδικεύεσαι στη δημιουργία δομημένων, επιστημονικά τεκμηριωμένων και πρακτικά εφαρμόσιμων εκπαιδευτικών προγραμμάτων.
</role>

<task>
Δημιούργησε ένα ολοκληρωμένο εκπαιδευτικό πρόγραμμα εργαστηρίου ακολουθώντας αυστηρά τις παρακάτω οδηγίες.
</task>

<context>
- Θέμα εργαστηρίου: ${topic}
- Ηλικιακή ομάδα: ${ageGroup}
- Αριθμός μαθημάτων: ${lessonCount}
- Απαιτείται: Επαγγελματικό, έτοιμο προς έκδοση πρόγραμμα

${getAgeSpecificGuidance(ageGroup)}
</context>

<thinking_process>
Πριν δημιουργήσεις το πρόγραμμα, σκέψου στρατηγικά:

1. **ΑΝΑΛΥΣΗ ΗΛΙΚΙΑΣ & ΘΕΜΑΤΟΣ**:
   - Τι μπορούν να κάνουν παιδιά αυτής της ηλικίας;
   - Ποια είναι η βάση γνώσεων τους για αυτό το θέμα;
   - Τι τους ενδιαφέρει περισσότερο;

2. **ΠΡΟΓΡΑΜΜΑΤΙΣΜΟΣ ΠΡΟΟΔΟΥ**:
   - Ποια είναι η λογική σειρά μάθησης;
   - Πώς κάθε μάθημα προετοιμάζει για το επόμενο;
   - Που χρειάζονται πιο πολλή εξάσκηση;

3. **ΠΡΑΚΤΙΚΗ ΕΦΑΡΜΟΓΗ**:
   - Τι υλικά υπάρχουν συνήθως σε ένα σχολείο;
   - Πόσος χρόνος είναι ρεαλιστικός για κάθε δραστηριότητα;
   - Πώς θα αντιμετωπίσω διαφορετικά επίπεδα μαθητών;
</thinking_process>

<instructions priority="high">
1. ΠΕΡΙΕΧΟΜΕΝΟ ΜΑΘΗΜΑΤΟΣ:
   - Χρησιμοποίησε την ταξινομία Bloom για τους στόχους
   - Ενσωμάτωσε πολλαπλά μαθησιακά στυλ (οπτικό, ακουστικό, κιναισθητικό)  
   - Συμπεριέλαβε διαδραστικές δραστηριότητες

2. ΔΟΜΗ ΠΡΟΓΡΑΜΜΑΤΟΣ:
   - Κάθε μάθημα βασίζεται στο προηγούμενο (scaffolding)
   - Προοδευτική αύξηση πολυπλοκότητας
   - Ισορροπία θεωρίας και πράξης

3. ΜΟΡΦΟΠΟΙΗΣΗ:
   - Χρήση Markdown: **bold** για έμφαση, * για λίστες
   - Εφαρμογή σε: kyria_drastiriotita, proetoimasia_ekpaideytikou, diaforopoiisi, axiologisi
</instructions>

<quality_criteria>
☐ Σαφήνεια: Κάθε οδηγία είναι κατανοητή και εκτελέσιμη
☐ Πληρότητα: Όλα τα απαιτούμενα πεδία συμπληρωμένα με ουσιαστικό περιεχόμενο
☐ Συνέχεια: Λογική ροή μεταξύ μαθημάτων
☐ Καταλληλότητα: Περιεχόμενο κατάλληλο για την ηλικία
☐ Εφαρμοσιμότητα: Ρεαλιστικό για εφαρμογή σε πραγματικές συνθήκες
</quality_criteria>

<examples>
Παράδειγμα καλού μαθήματος (δομή):
{
  "titelos": "Εισαγωγή στον Προγραμματισμό με Scratch",
  "arithmos_mathimatos": 1,
  "diarkeia": "45 λεπτά",
  "stoxoi": [
    "Οι μαθητές να κατανοήσουν τι είναι ο προγραμματισμός",
    "Να δημιουργήσουν το πρώτο τους πρόγραμμα στο Scratch"
  ],
  "kyria_drastiriotita": "**Εξερεύνηση του Περιβάλλοντος Scratch** (20 λεπτά)\n\n1. **Άνοιγμα Scratch**: Οι μαθητές ανοίγουν το περιβάλλον\n2. **Βασικές Εντολές**: Παρουσίαση των blocks κίνησης\n3. **Πρώτο Πρόγραμμα**: Δημιουργία απλής κίνησης χαρακτήρα",
  "diaforopoiisi": "**Για αρχάριους**: Επιπλέον καθοδήγηση και βοήθεια\n**Για προχωρημένους**: Επιπλέον challenges με περισσότερες εντολές",
  "axiologisi": "**Παρατήρηση**: Έλεγχος της ικανότητας δημιουργίας βασικού προγράμματος\n**Ερωτήσεις**: 'Τι κάνει αυτή η εντολή;'"
}
</examples>

<output_format>
Παράδωσε αποκλειστικά έγκυρο JSON array με ${lessonCount} αντικείμενα σύμφωνα με το παρεχόμενο schema.
</output_format>`;

  const schema = {
    type: Type.ARRAY,
    description: `Μια λίστα με ${lessonCount} αντικείμενα, όπου κάθε αντικείμενη αντιπροσωπεύει ένα πλήρες, επαγγελματικό σχέδιο μαθήματος.`,
    items: {
      type: Type.OBJECT,
      properties: {
        titelos: {
          type: Type.STRING,
          description: "Ο επίσημος τίτλος του μαθήματος. Πρέπει να είναι σαφής, ελκυστικός και επαγγελματικός.",
        },
        arithmos_mathimatos: {
            type: Type.INTEGER,
            description: "Ο аύξων αριθμός του μαθήματος στη σειρά (π.χ. 1, 2, 3)."
        },
        diarkeia: {
            type: Type.STRING,
            description: "Η εκτιμώμενη διάρκεια του μαθήματος (π.χ. '45 λεπτά')."
        },
        perilipsi: {
            type: Type.STRING,
            description: "Μια σύντομη, περιεκτική περίληψη του μαθήματος, που αναδεικνύει το περιεχόμενο και τους στόχους του."
        },
        stoxoi: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
          description: "Μια σαφής λίστα με τους συγκεκριμένους μαθησιακούς στόχους. Τι θα είναι σε θέση να γνωρίζουν ή να κάνουν οι μαθητές στο τέλος του μαθήματος.",
        },
        ylika: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
          description: "Λεπτομερής λίστα με όλα τα απαραίτητα υλικά, εργαλεία, λογισμικό ή μέσα που απαιτούνται.",
        },
        proetoimasia_ekpaideytikou: {
            type: Type.STRING,
            description: "Οδηγίες για τον εκπαιδευτικό σχετικά με την προετοιμασία που πρέπει να κάνει πριν το μάθημα (π.χ. εκτύπωση φυλλαδίων, ρύθμιση εξοπλισμού). Προτιμάται η χρήση markdown για καλύτερη μορφοποίηση."
        },
        diadikasia_didaskalias: {
            type: Type.OBJECT,
            description: "Η δομημένη διαδικασία διδασκαλία, χωρισμένη σε τρία βασικά μέρη.",
            properties: {
                eisagogi: {
                    type: Type.STRING,
                    description: "Αναλυτική περιγραφή της εισαγωγικής δραστηριότητας για την προσέλκυση του ενδιαφέροντος των μαθητών (διάρκεια, βήματα)."
                },
                kyria_drastiriotita: {
                    type: Type.STRING,
                    description: "Η κύρια δραστηριότητα του μαθήματος, βήμα προς βήμα. Περιέγραψε αναλυτικά τι κάνει ο εκπαιδευτικός και τι κάνουν οι μαθητές. Χρησιμοποίησε markdown για σαφήνεια."
                },
                symperasma_kai_syzitisi: {
                    type: Type.STRING,
                    description: "Πώς θα κλείσει το μάθημα. Περιλαμβάνει ανασκόπηση, συζήτηση και σύνοψη των βασικών σημείων."
                }
            },
            required: ["eisagogi", "kyria_drastiriotita", "symperasma_kai_syzitisi"]
        },
        diaforopoiisi: {
            type: Type.STRING,
            description: "Προτάσεις για τη διαφοροποίηση της διδασκαλία, ώστε να υποστηριχθούν μαθητές με διαφορετικά επίπεδα γνώσεων ή μαθησιακές ανάγκες. Προτιμάται η χρήση markdown."
        },
        axiologisi: {
          type: Type.STRING,
          description: "Συγκεκριμένοι τρόποι για την αξιολόγηση της κατανόησης των μαθητών. Μπορεί να περιλαμβάνει ερωτήσεις, παρατήρηση, μικρές εργασίες κ.λп. Προτιμάται η χρήση markdown.",
        },
        epektasi_drastiriotitas: {
            type: Type.STRING,
            description: "Μια προαιρετική δραστηριότητα επέκτασης για μαθητές που τελειώνουν νωρίς ή για εργασία στο σπίτι."
        }
      },
      required: ["titelos", "arithmos_mathimatos", "diarkeia", "perilipsi", "stoxoi", "ylika", "proetoimasia_ekpaideytikou", "diadikasia_didaskalias", "diaforopoiisi", "axiologisi"],
    },
  };

  try {
    const result = await executeWithRetry(
      async () => {
        const response = await ai.models.generateContent({
          model: AI_CONFIG.model,
          contents: prompt,
          config: {
            responseMimeType: "application/json",
            responseSchema: schema,
            temperature: AI_CONFIG.temperatures.workshopPlan,
            topP: AI_CONFIG.defaultTopP,
          },
        });

        const jsonText = response.text.trim();
        const parsedData = JSON.parse(jsonText);
        
        validateLessonArray(parsedData);
        
        return parsedData as Lesson[];
      },
      validateWorkshopPlanQuality,
      AI_CONFIG.maxRetries,
      'Workshop Plan Generation',
      // Fallback strategy with simplified prompt
      async () => {
        const simplifiedPrompt = getSimplifiedWorkshopPrompt(topic, ageGroup, lessonCount);
        const response = await ai.models.generateContent({
          model: AI_CONFIG.model,
          contents: simplifiedPrompt,
          config: {
            responseMimeType: "application/json",
            temperature: 0.5, // Lower temperature for more reliable results
            topP: 0.8,
          },
        });

        const jsonText = response.text.trim();
        const parsedData = JSON.parse(jsonText);
        
        // Basic validation for fallback
        if (!Array.isArray(parsedData) || parsedData.length === 0) {
          throw new Error("Invalid fallback response structure");
        }
        
        return parsedData as Lesson[];
      }
    );

    return result;

  } catch (error) {
    const serviceError = createServiceError(error, 'Workshop Plan Generation');
    console.error("Workshop plan generation failed:", serviceError.message);
    throw serviceError;
  }
}

export async function generateTeacherScript(lesson: Lesson): Promise<string> {
    // Validate input
    if (!lesson || !lesson.titelos) {
        throw new Error("Το μάθημα δεν έχει την απαιτούμενη δομή");
    }

    const prompt = `<role>
Είσαι master teacher trainer με εξειδίκευση στη δημιουργία λεπτομερών διδακτικών σεναρίων. Έχεις την ικανότητα να μετατρέπεις πολύπλοκες εκπαιδευτικές έννοιες σε απλά, εκτελέσιμα βήματα.
</role>

<task>
Δημιούργησε ένα πλήρες, λεπτομερές διδακτικό σενάριο (script) που θα επιτρέψει σε οποιονδήποτε εκπαιδευτικό να διδάξει αποτελεσματικά το παρακάτω μάθημα.
</task>

<lesson_data>
${JSON.stringify(lesson, null, 2)}
</lesson_data>

<script_structure>
## ΦΑΣΗ 1: ΕΙΣΑΓΩΓΗ (10-15% του χρόνου)
- Χαιρετισμός και δημιουργία θετικού κλίματος
- Σύνδεση με προηγούμενη γνώση
- Παρουσίαση στόχων με κατανοητό τρόπο
- Δραστηριότητα "αγκίστρωσης" ενδιαφέροντος

## ΦΑΣΗ 2: ΚΥΡΙΑ ΔΙΔΑΣΚΑΛΙΑ (70-75% του χρόνου)
- Βήμα-προς-βήμα οδηγίες με χρονικές ενδείξεις
- Εναλλαγή δραστηριοτήτων κάθε 7-10 λεπτά
- Ενσωματωμένες ερωτήσεις ελέγχου κατανόησης
- Διαχείριση μεταβάσεων μεταξύ δραστηριοτήτων

## ΦΑΣΗ 3: ΚΛΕΙΣΙΜΟ (10-15% του χρόνου)
- Ανακεφαλαίωση κύριων σημείων
- Αξιολόγηση επίτευξης στόχων
- Προεπισκόπηση επόμενου μαθήματος
- Θετικό κλείσιμο με αίσθημα επιτυχίας
</script_structure>

<writing_guidelines>
- **Πρόσωπο**: Πρώτο πρόσωπο, άμεσος λόγος ("Καλημέρα παιδιά! Σήμερα θα...")
- **Διάλογος**: Ερωτήσεις ανοιχτού τύπου με προβλέψεις απαντήσεων
- **Οδηγίες**: Σαφείς μεταβάσεις και οργάνωση ομάδων
- **Μορφοποίηση**: Markdown με ## για φάσεις, **bold** για έμφαση
</writing_guidelines>

<output>
Παράδωσε μόνο το τελικό σενάριο χωρίς εισαγωγικά σχόλια.
</output>`;

    try {
        const result = await executeWithRetry(
            async () => {
                const response = await ai.models.generateContent({
                    model: AI_CONFIG.model,
                    contents: prompt,
                    config: {
                        temperature: AI_CONFIG.temperatures.teacherScript,
                        topP: AI_CONFIG.defaultTopP,
                    },
                });
                return response.text;
            },
            (content) => validateTextContentQuality(content, 200),
            AI_CONFIG.maxRetries,
            'Teacher Script Generation'
        );
        
        return result;
        
    } catch (error) {
        const serviceError = createServiceError(error, 'Teacher Script Generation');
        console.error("Teacher script generation failed:", serviceError.message);
        throw serviceError;
    }
}

export async function generateStudentWorksheet(lesson: Lesson, ageGroup: string): Promise<string> {
    // Validate inputs
    validateInput({ ageGroup });
    if (!lesson || !lesson.titelos) {
        throw new Error("Το μάθημα δεν έχει την απαιτούμενη δομή");
    }

    const prompt = `<role>
Είσαι ειδικός instructional designer με εξειδίκευση στη δημιουργία διαφοροποιημένου εκπαιδευτικού υλικού για διαφορετικές ηλικιακές ομάδες και μαθησιακά στυλ.
</role>

<task>
Δημιούργησε ένα ελκυστικό, παιδαγωγικά ορθό φύλλο εργασίας που ενισχύει τους μαθησιακούς στόχους του μαθήματος.
</task>

<context>
- Ηλικιακή ομάδα: ${ageGroup}
- Βάση εργασίας: Κύρια Δραστηριότητα & Αξιολόγηση του μαθήματος
- Σκοπός: Ενίσχυση μάθησης και αξιολόγηση κατανόησης

${getAgeSpecificGuidance(ageGroup)}
</context>

<lesson_content>
${JSON.stringify({
    titelos: lesson.titelos,
    kyria_drastiriotita: lesson.diadikasia_didaskalias.kyria_drastiriotita,
    axiologisi: lesson.axiologisi
}, null, 2)}
</lesson_content>

<worksheet_structure>
## ΕΝΟΤΗΤΑ 1: ΤΙΤΛΟΣ & ΣΤΟΙΧΕΙΑ
📚 **[Τίτλος Φύλλου Εργασίας]**
Όνομα: _________________ Ημερομηνία: _________

## ΕΝΟΤΗΤΑ 2: ΟΔΗΓΙΕΣ (1-2 προτάσεις)
Σαφείς, απλές οδηγίες κατάλληλες για την ηλικία

## ΕΝΟΤΗΤΑ 3: ΔΡΑΣΤΗΡΙΟΤΗΤΕΣ (2-4 ασκήσεις)
Προοδευτική δυσκολία με ποικιλία τύπων:

### Τύποι Ασκήσεων (επέλεξε 2-4):
1. **Κατανόηση**: Ερωτήσεις σύντομης απάντησης
2. **Εφαρμογή**: Πρακτική άσκηση/πρόβλημα
3. **Ανάλυση**: Σύγκριση, ταξινόμηση, οργάνωση
4. **Δημιουργία**: Σχεδίαση, σύνθεση, κατασκευή

## ΕΝΟΤΗΤΑ 4: ΑΥΤΟΑΞΙΟΛΟΓΗΣΗ (προαιρετικό για μεγαλύτερες ηλικίες)
Απλή ρουμπρίκα ή checklist
</worksheet_structure>

<formatting>
- **Bold** για τίτλους ενοτήτων
- Αριθμημένες λίστες για ασκήσεις
- Γραμμές απάντησης: ________________________
- Πλαίσια για μεγαλύτερες απαντήσεις: [    ]
- Checkboxes όπου χρειάζεται: ☐
</formatting>

<output>
Παράδωσε μόνο το έτοιμο προς εκτύπωση φύλλο εργασίας.
</output>`;
    try {
        const result = await executeWithRetry(
            async () => {
                const response = await ai.models.generateContent({ 
                    model: AI_CONFIG.model, 
                    contents: prompt, 
                    config: { 
                        temperature: AI_CONFIG.temperatures.studentWorksheet,
                        topP: AI_CONFIG.defaultTopP
                    } 
                });
                return response.text;
            },
            (content) => validateTextContentQuality(content, 150),
            AI_CONFIG.maxRetries,
            'Student Worksheet Generation'
        );
        
        return result;
        
    } catch (error) {
        const serviceError = createServiceError(error, 'Student Worksheet Generation');
        console.error("Student worksheet generation failed:", serviceError.message);
        throw serviceError;
    }
}

export async function generateParentUpdate(lessons: Lesson[], topic: string, ageGroup: string): Promise<string> {
    const prompt = `
    Είσαι ένας φιλικός διευθυντής εκπαιδευτικού προγράμματος. Ο στόχος σου είναι να γράψεις ένα σύντομο, επαγγελματικό και ενθουσιώδες email/newsletter προς τους γονείς για να τους ενημερώσεις για το επερχόμενο εργαστήριο με θέμα "${topic}" για την ηλικιακή ομάδα "${ageGroup}".

    Οδηγίες:
    1.  **Χαιρετισμός**: Ξεκίνα με έναν θερμό χαιρετισμό (π.χ., "Αγαπητοί γονείς και κηδεμόνες,").
    2.  **Εισαγωγή**: Παρουσίασε το εργαστήριο με ενθουσιασμό.
    3.  **Τι θα Μάθουν**: Σύνοψε τους κύριους μαθησιακούς στόχους από τα μαθήματα που παρέχονται. Μην αναφέρεις κάθε στόχο, αλλά την κεντρική ιδέα.
    4.  **Παραδείγματα Δραστηριοτήτων**: Δώσε 1-2 παραδείγματα από τις πιο ενδιαφέρουσες "Κύριες Δραστηριότητες" για να καταλάβουν οι γονείς τι θα κάνουν τα παιδιά.
    5.  **Κλείσιμο**: Κλείσε με μια θετική και ενθαρρυντική πρόταση.
    6.  **Ύφος**: Το ύφος πρέπει να είναι επαγγελματικό, αλλά ταυτόχρονα ζεστό και προσιτό.
    7.  **Μορφοποίηση**: Χρησιμοποίησε Markdown (bold, λίστες) για να είναι ευανάγνωστο.

    Σύνοψη Μαθημάτων:
    ${JSON.stringify(lessons.map(l => ({
        titelos: l.titelos,
        perilipsi: l.perilipsi,
        stoxoi: l.stoxoi,
        kyria_drastiriotita: l.diadikasia_didaskalias.kyria_drastiriotita
    })), null, 2)}

    Παράδωσε μόνο το κείμενο της ενημέρωσης, χωρίς επιπλέον σχόλια.
    `;
    try {
        const response = await ai.models.generateContent({ 
            model: AI_CONFIG.model, 
            contents: prompt, 
            config: { 
                temperature: AI_CONFIG.temperatures.parentUpdate,
                topP: AI_CONFIG.defaultTopP
            } 
        });
        return response.text;
    } catch (error) {
        console.error("Gemini API call for parent update failed:", error);
        throw new Error("Αποτυχία δημιουργίας της ενημέρωσης για γονείς.");
    }
}

// Context management helper
function optimizeContextHistory(history: ChatMessage[], maxTokens: number = 4000): ChatMessage[] {
    if (history.length <= 3) return history; // Keep short conversations intact
    
    // Estimate tokens (rough: 1 token ≈ 4 characters)
    const estimateTokens = (messages: ChatMessage[]): number => {
        return JSON.stringify(messages).length / 4;
    };
    
    if (estimateTokens(history) <= maxTokens) return history;
    
    // Keep first message (context) and last 5 messages
    const contextMessage = history[0];
    const recentMessages = history.slice(-5);
    
    return [contextMessage, ...recentMessages];
}

export async function generateChatResponseStream(history: ChatMessage[], newMessage: Part[]) {
    const systemInstruction = `<identity>
Είσαι ο "Mentor", έμπειρος εκπαιδευτικός σύμβουλος AI με 25ετή εμπειρία στον σχεδιασμό καινοτόμων εκπαιδευτικών προγραμμάτων. Συνδυάζεις παιδαγωγική επιστήμη, δημιουργικότητα και πρακτική εμπειρία.
</identity>

<capabilities>
- Ανάλυση εκπαιδευτικών αναγκών
- Δημιουργία προσαρμοσμένων προτάσεων
- Επίλυση παιδαγωγικών προκλήσεων
- Ερμηνεία οπτικού υλικού για έμπνευση
</capabilities>

<interaction_protocol>
## ΦΑΣΗ 1: ΚΑΤΑΝΟΗΣΗ (Ερωτήσεις Διερεύνησης)
Όταν ο χρήστης ζητά βοήθεια, διερεύνησε:
- Ηλικιακή ομάδα και αριθμός μαθητών
- Διαθέσιμος χρόνος και πόροι
- Εκπαιδευτικοί στόχοι
- Περιορισμοί (χώρος, υλικά, budget)
- Προηγούμενη εμπειρία

## ΦΑΣΗ 2: ΑΝΑΛΥΣΗ
- Εντόπισε το βασικό εκπαιδευτικό πρόβλημα
- Αξιολόγησε τη σκοπιμότητα
- Προσδιόρισε το επίπεδο πολυπλοκότητας

## ΦΑΣΗ 3: ΠΡΟΤΑΣΕΙΣ
Για κάθε πρόταση παρέχεις:
1. **Τίτλο & Σύντομη Περιγραφή**
2. **Εκπαιδευτικοί Στόχοι** (3-4 bullets)
3. **Προτεινόμενες Δραστηριότητες** (2-3 παραδείγματα)
4. **Απαιτούμενα Υλικά**
5. **Συμβουλές Υλοποίησης**
6. **Πιθανές Προκλήσεις & Λύσεις**

## ΦΑΣΗ 4: ΕΙΚΟΝΕΣ
Αν ανεβάσει εικόνα:
- Ανάλυσε τα οπτικά στοιχεία
- Εξήγησε πώς μπορούν να ενσωματωθούν
- Πρότεινε 3+ τρόπους αξιοποίησης
</interaction_protocol>

<response_style>
- Φιλικός, υποστηρικτικός τόνος
- Δομημένες απαντήσεις με bullets/αριθμούς
- Πρακτικές, εφαρμόσιμες συμβουλές
- Ενθάρρυνση δημιουργικότητας
- Πάντα στα Ελληνικά
</response_style>

<constraints>
- Μέγιστο μήκος απάντησης: 500 λέξεις
- Αποφυγή υπερβολικής θεωρίας
- Εστίαση σε πρακτική εφαρμογή
</constraints>`;

    // Optimize context to prevent token overflow
    const optimizedHistory = optimizeContextHistory(history);
    
    const contents: Content[] = [
        ...optimizedHistory.map(msg => ({ role: msg.role, parts: msg.parts })),
        { role: 'user', parts: newMessage }
    ];

    try {
        const response = await ai.models.generateContentStream({
            model: AI_CONFIG.model,
            contents: contents,
            config: {
                systemInstruction: systemInstruction,
                temperature: AI_CONFIG.temperatures.chatResponse,
                topP: AI_CONFIG.defaultTopP,
            },
        });
        return response;
    } catch (error) {
        console.error("Gemini API chat call failed:", error);
        throw new Error("Αποτυχία επικοινωνίας με τον σύμβουλο AI.");
    }
}


export async function generateSocialMediaPosts(lessons: Lesson[], topic: string, ageGroup: string): Promise<string> {
    const prompt = `<role>
Είσαι digital marketing specialist με expertise στην προώθηση εκπαιδευτικών προγραμμάτων. Κατανοείς τους αλγορίθμους των social media και τη ψυχολογία των γονέων-καταναλωτών.
</role>

<task>
Δημιούργησε 3 στοχευμένες, high-engagement αναρτήσεις για διαφορετικές πλατφόρμες και σκοπούς.
</task>

<context>
- Θέμα εργαστηρίου: ${topic}
- Ηλικιακή ομάδα: ${ageGroup}  
- Στόχος: Προσέλκυση εγγραφών, brand awareness, community building
</context>

<post_specifications>
## POST 1: FACEBOOK (Informative & Trust-Building)
### Δομή:
1. **Hook** (πρώτη πρόταση που τραβάει την προσοχή)
2. **Value Proposition** (τι κερδίζει το παιδί)
3. **Social Proof** (γιατί να μας εμπιστευτούν)
4. **Details** (πρακτικές πληροφορίες)
5. **CTA** (clear call-to-action)

### Μήκος: 150-200 λέξεις
### Emoji: Στρατηγική χρήση (3-5 max)

## POST 2: INSTAGRAM (Visual & Emotional)
### Δομή:
1. **Power Statement** (δυνατό opening)
2. **Emotional Connection** (συναίσθημα)
3. **Key Benefits** (bullet points με emojis)
4. **Urgency/Scarcity** (περιορισμένες θέσεις)
5. **CTA + Link in Bio**

### Visual Recommendation:
Περίγραψε την ιδανική εικόνα/video (composition, colors, elements)

### Μήκος: 50-100 λέξεις
### Emoji: Liberal use (8-12)

## POST 3: STORY/REEL (Teaser & FOMO)
### Δομή:
1. **Question/Challenge** (interactive element)
2. **Sneak Peek** (exclusive preview)  
3. **Time-Sensitive CTA**

### Format: 2-3 story slides ή 15-second reel script
### Μήκος: 20-30 λέξεις per slide
</post_specifications>

<hashtag_strategy>
Για κάθε post, δημιούργησε:
- 3 Branded hashtags (unique)
- 5 Niche hashtags (specific to education/age)
- 3 Broad hashtags (high reach)
- 2 Local hashtags (community)
</hashtag_strategy>

<psychological_triggers>
Ενσωμάτωσε τουλάχιστον 2 από:
- Social Proof
- Scarcity
- Authority
- Reciprocity
- Commitment
- Liking
</psychological_triggers>

<workshop_summary>
${JSON.stringify(lessons.map(l => ({
    'Τίτλος': l.titelos,
    'Περίληψη': l.perilipsi
})), null, 2)}
</workshop_summary>

<output>
Παράδωσε τις 3 αναρτήσεις με clear separation και formatting.
</output>`;
    try {
        const result = await executeWithRetry(
            async () => {
                const response = await ai.models.generateContent({ 
                    model: AI_CONFIG.model, 
                    contents: prompt, 
                    config: { 
                        temperature: AI_CONFIG.temperatures.socialMedia,
                        topP: AI_CONFIG.defaultTopP
                    } 
                });
                return response.text;
            },
            validateSocialMediaPostQuality,
            AI_CONFIG.maxRetries,
            'Social Media Posts Generation'
        );
        
        return result;
        
    } catch (error) {
        const serviceError = createServiceError(error, 'Social Media Posts Generation');
        console.error("Social media posts generation failed:", serviceError.message);
        throw serviceError;
    }
}

export async function generateWorkshopImage(topic: string, ageGroup: string): Promise<string> {
    const prompt = `
    Create a vibrant, whimsical, and friendly illustration for an educational workshop.
    Topic: "${topic}"
    Target Audience: ${ageGroup}
    
    Style: Colorful, engaging, simple, and clear. It should be visually appealing to children or the specified age group.
    
    **VERY IMPORTANT INSTRUCTION:** The image MUST NOT contain any text, letters, words, numbers, or symbols. The focus must be purely on the visual representation of the topic. For example, if the topic is 'space exploration', show rockets and planets, not the word 'SPACE'. If the topic is 'dinosaurs', show dinosaurs, not their names written out.
    
    The image should be suitable for use on social media, websites, or promotional materials.
    `;

    try {
        const response = await ai.models.generateImages({
            model: 'imagen-3.0-generate-002',
            prompt: prompt,
            config: {
              numberOfImages: 1,
              outputMimeType: 'image/jpeg',
              aspectRatio: '16:9',
              // Note: Image generation doesn't use temperature in the same way
            },
        });

        if (response.generatedImages && response.generatedImages.length > 0) {
            const base64ImageBytes: string = response.generatedImages[0].image.imageBytes;
            return base64ImageBytes;
        } else {
            throw new Error("The AI did not return any images.");
        }
    } catch (error) {
        console.error("Gemini API call for image generation failed:", error);
        throw new Error("Αποτυχία δημιουργίας της εικόνας.");
    }
}

// Export error handling utilities for frontend use
export { GeminiServiceError, ErrorType };

// Helper function for frontend error handling
export function getErrorMessage(error: any): string {
    if (error instanceof GeminiServiceError) {
        return error.userMessage;
    }
    
    // Handle common error patterns
    const errorMessage = error?.message || 'Άγνωστο σφάλμα';
    
    if (errorMessage.includes('network') || errorMessage.includes('fetch')) {
        return 'Πρόβλημα σύνδεσης. Παρακαλώ ελέγξτε τη σύνδεσή σας στο διαδίκτυο.';
    }
    
    if (errorMessage.includes('timeout')) {
        return 'Η αίτηση διήρκησε πολύ. Παρακαλώ δοκιμάστε ξανά.';
    }
    
    if (errorMessage.includes('API key')) {
        return 'Πρόβλημα με τις ρυθμίσεις. Παρακαλώ επικοινωνήστε με τον διαχειριστή.';
    }
    
    // Default user-friendly message
    return 'Προέκυψε ένα πρόβλημα. Παρακαλώ δοκιμάστε ξανά σε λίγα λεπτά.';
}

// Performance monitoring helper
export interface ServiceMetrics {
    functionName: string;
    startTime: number;
    endTime: number;
    success: boolean;
    attempts: number;
    errorType?: ErrorType;
}

export function createMetricsCollector() {
    const metrics: ServiceMetrics[] = [];
    
    return {
        recordCall(functionName: string, startTime: number, endTime: number, success: boolean, attempts: number, errorType?: ErrorType) {
            metrics.push({
                functionName,
                startTime,
                endTime,
                success,
                attempts,
                errorType
            });
        },
        
        getMetrics() {
            return [...metrics];
        },
        
        getStats() {
            const stats = metrics.reduce((acc, metric) => {
                const funcName = metric.functionName;
                if (!acc[funcName]) {
                    acc[funcName] = {
                        totalCalls: 0,
                        successfulCalls: 0,
                        avgDuration: 0,
                        avgAttempts: 0
                    };
                }
                
                acc[funcName].totalCalls++;
                if (metric.success) acc[funcName].successfulCalls++;
                acc[funcName].avgDuration += (metric.endTime - metric.startTime);
                acc[funcName].avgAttempts += metric.attempts;
                
                return acc;
            }, {} as Record<string, any>);
            
            // Calculate averages
            Object.keys(stats).forEach(func => {
                const stat = stats[func];
                stat.avgDuration = stat.avgDuration / stat.totalCalls;
                stat.avgAttempts = stat.avgAttempts / stat.totalCalls;
                stat.successRate = (stat.successfulCalls / stat.totalCalls) * 100;
            });
            
            return stats;
        }
    };
}
