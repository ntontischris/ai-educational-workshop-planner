import React, { useState, useCallback, useEffect } from 'react';
import type { Lesson } from '../types';
import { generateTeacherScript, generateStudentWorksheet } from '../services/geminiService';
import { IconTarget, IconTools, IconTeacher, IconBookOpen, IconShuffle, IconClipboardCheck, IconRocket, IconSparkles, IconPrinter, IconClock, IconChevronDown, IconDocumentText } from './Icons';

interface LessonPlanCardProps {
  lesson: Lesson;
  ageGroup: string;
  index: number;
  isPrinting: boolean;
  onPrint: () => void;
}

type Tab = 'overview' | 'teaching' | 'evaluation' | 'script' | 'worksheet';

const TextContent: React.FC<{ text: string }> = ({ text }) => {
    const renderWithMarkdown = (content: string) => {
        // 1. Escape HTML to prevent injection of malicious or malformed tags.
        let html = content.replace(/</g, "&lt;").replace(/>/g, "&gt;");

        // 2. Now, safely convert markdown to HTML
        html = html
            .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
            .replace(/\*(.*?)\*/g, '<em>$1</em>');

        // Process each line for list items
        html = html.split('\n').map(line => {
            if (line.trim().startsWith('* ')) { return `<li>${line.trim().substring(2)}</li>`; }
            if (line.trim().startsWith('- ')) { return `<li>${line.trim().substring(2)}</li>`; }
            return line;
        }).join('\n');
        
        // Wrap consecutive list items in <ul> tags
        html = html.replace(/((<li>(.*?)<\/li>\n*)+)/g, '<ul>$1</ul>');
        
        // Convert remaining newlines to <br>
        html = html.replace(/\n/g, '<br />');

        // Clean up <br> tags around the list wrapper
        html = html.replace(/<br \/><ul>/g, '<ul>');
        html = html.replace(/<\/ul><br \/>/g, '</ul>');

        // Worksheet answer lines
        html = html.replace(/(____+)/g, '<span class="inline-block border-b border-gray-500 w-32 h-4"></span>');
        
        return { __html: html };
    };

    return (
        <div className="prose prose-invert prose-slate max-w-none text-gray-300 leading-relaxed prose-strong:text-white" dangerouslySetInnerHTML={renderWithMarkdown(text)}></div>
    );
};

const LessonPlanCard: React.FC<LessonPlanCardProps> = ({ lesson, ageGroup, index, isPrinting, onPrint }) => {
  const [isOpen, setIsOpen] = useState(index === 0);
  const [activeTab, setActiveTab] = useState<Tab>('overview');
  
  const [teacherScript, setTeacherScript] = useState<string | null>(null);
  const [isScriptLoading, setIsScriptLoading] = useState(false);
  const [scriptError, setScriptError] = useState<string | null>(null);

  const [studentWorksheet, setStudentWorksheet] = useState<string | null>(null);
  const [isWorksheetLoading, setIsWorksheetLoading] = useState(false);
  const [worksheetError, setWorksheetError] = useState<string | null>(null);

  useEffect(() => {
    if (isPrinting) {
      setIsOpen(true);
    }
  }, [isPrinting]);

  const handleGenerateScript = useCallback(async () => {
    if (teacherScript) return; 
    setIsScriptLoading(true);
    setScriptError(null);
    try {
      const script = await generateTeacherScript(lesson);
      setTeacherScript(script);
    } catch (err) {
      setScriptError('Παρουσιάστηκε σφάλμα κατά τη δημιουργία του κειμένου. Παρακαλώ δοκιμάστε ξανά.');
      console.error(err);
    } finally {
      setIsScriptLoading(false);
    }
  }, [lesson, teacherScript]);

  const handleGenerateWorksheet = useCallback(async () => {
    if (studentWorksheet) return;
    setIsWorksheetLoading(true);
    setWorksheetError(null);
    try {
        const worksheet = await generateStudentWorksheet(lesson, ageGroup);
        setStudentWorksheet(worksheet);
    } catch (err) {
        setWorksheetError('Παρουσιάστηκε σφάλμα κατά τη δημιουργία του φύλλου εργασίας. Παρακαλώ δοκιμάστε ξανά.');
        console.error(err);
    } finally {
        setIsWorksheetLoading(false);
    }
  }, [lesson, ageGroup, studentWorksheet]);

  const TabButton: React.FC<{tab: Tab, label: string}> = ({ tab, label }) => (
    <button
      onClick={() => setActiveTab(tab)}
      className={`px-3 sm:px-4 py-2 text-xs sm:text-sm font-semibold rounded-full transition-all duration-300 whitespace-nowrap ${
        activeTab === tab 
          ? 'bg-gradient-to-r from-[#ff7e5f] to-[#feb47b] text-white shadow-md' 
          : 'text-gray-300 hover:bg-white/10 hover:text-white'
      }`}
      role="tab"
      aria-selected={activeTab === tab}
    >
      {label}
    </button>
  );

  return (
    <div id={`lesson-card-${index}`} className={`lesson-card bg-slate-900/50 backdrop-blur-2xl rounded-3xl shadow-2xl overflow-hidden transition-all duration-500 ease-in-out border border-white/10 hover:border-white/20 ${isPrinting ? 'is-printing' : ''}`}>
      <div className="flex justify-between items-center p-6 bg-slate-900/60 hover:bg-slate-900/80 transition-colors duration-300" >
        <button
            onClick={() => setIsOpen(!isOpen)}
            className="flex-grow flex items-center gap-5 text-left focus:outline-none group"
            aria-expanded={isOpen}
            aria-controls={`lesson-content-${index}`}
        >
            <span className="bg-gradient-to-br from-[#ff7e5f] to-[#feb47b] text-white rounded-2xl h-12 w-12 flex items-center justify-center font-bold flex-shrink-0 shadow-lg group-hover:scale-110 transition-transform duration-300">{lesson.arithmos_mathimatos}</span>
            <h3 className="font-heading text-xl text-white group-hover:text-transparent group-hover:bg-clip-text group-hover:bg-gradient-to-r group-hover:from-[#ff7e5f] group-hover:to-[#feb47b] transition-all duration-300">{lesson.titelos}</h3>
        </button>
        <div className="flex items-center gap-3 flex-shrink-0 ml-4">
            <span className="hidden sm:inline-flex items-center gap-1.5 text-sm text-gray-400">
                <IconClock className="h-4 w-4" />
                {lesson.diarkeia}
            </span>
            <button onClick={onPrint} className="p-2 rounded-full text-gray-400 hover:bg-white/10 hover:text-white transition-colors no-print" aria-label="Εκτύπωση μαθήματος">
                <IconPrinter className="h-5 w-5" />
            </button>
            <button onClick={() => setIsOpen(!isOpen)} className="p-2 rounded-full text-gray-400 hover:bg-white/10 hover:text-white transition-colors no-print" aria-label={isOpen ? 'Σύμπτυξη' : 'Ανάπτυξη'}>
                <IconChevronDown className={`w-6 h-6 transform transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} />
            </button>
        </div>
      </div>

      {(isOpen || isPrinting) && (
        <div id={`lesson-content-${index}`} className="lesson-content p-4 sm:p-6 md:p-8 border-t border-white/10">
            {/* Tabs Navigation */}
            <div className="border-b border-white/20 mb-6 no-print overflow-x-auto" role="tablist">
                <div className="flex items-center gap-1 sm:gap-2 -mb-px">
                    <TabButton tab="overview" label="Επισκόπηση" />
                    <TabButton tab="teaching" label="Διδασκαλία" />
                    <TabButton tab="evaluation" label="Αξιολόγηση" />
                    <TabButton tab="script" label="Κείμενο Εκπ/κού" />
                    <TabButton tab="worksheet" label="Υλικό Μαθητή" />
                </div>
            </div>

            {/* Tab Content */}
            <div className="space-y-8">
                {/* Overview Tab Content */}
                <div role="tabpanel" hidden={activeTab !== 'overview' && !isPrinting}>
                    <TextSection title="Περίληψη Μαθήματος" content={lesson.perilipsi} />
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mt-8">
                        <ListSection icon={<IconTarget className="h-6 w-6 text-[#ff7e5f]"/>} title="Μαθησιακοί Στόχοι" items={lesson.stoxoi} />
                        <ListSection icon={<IconTools className="h-6 w-6 text-[#feb47b]"/>} title="Υλικά & Μέσα" items={lesson.ylika} />
                    </div>
                </div>

                {/* Teaching Tab Content */}
                 <div role="tabpanel" hidden={activeTab !== 'teaching' && !isPrinting} className="space-y-8">
                    <TextSection icon={<IconTeacher className="h-6 w-6 text-[#ff7e5f]"/>} title="Προετοιμασία Εκπαιδευτικού" content={lesson.proetoimasia_ekpaideytikou} />
                    
                    <div>
                        <h4 className="font-heading flex items-center gap-3 text-xl md:text-2xl text-white mb-6">
                            <IconBookOpen className="h-6 w-6 text-[#6ed5d0]" />
                            <span>Διαδικασία Διδασκαλία</span>
                        </h4>
                        <div className="relative pl-8">
                            <div className="absolute left-3 top-3 bottom-3 w-0.5 bg-gradient-to-b from-[#ff7e5f] to-[#feb47b]"></div>
                            <TimelineStep title="1. Εισαγωγή" content={lesson.diadikasia_didaskalias.eisagogi} />
                            <TimelineStep title="2. Κύρια Δραστηριότητα" content={lesson.diadikasia_didaskalias.kyria_drastiriotita} />
                            <TimelineStep title="3. Σύνοψη & Συζήτηση" content={lesson.diadikasia_didaskalias.symperasma_kai_syzitisi} isLast />
                        </div>
                    </div>

                    <TextSection icon={<IconShuffle className="h-6 w-6 text-[#feb47b]"/>} title="Διαφοροποίηση" content={lesson.diaforopoiisi} />
                </div>

                {/* Evaluation Tab Content */}
                <div role="tabpanel" hidden={activeTab !== 'evaluation' && !isPrinting} className="space-y-8">
                    <TextSection icon={<IconClipboardCheck className="h-6 w-6 text-[#ff7e5f]"/>} title="Αξιολόγηση" content={lesson.axiologisi} />
                    {lesson.epektasi_drastiriotitas && (
                        <TextSection icon={<IconRocket className="h-6 w-6 text-[#feb47b]"/>} title="Δραστηριότητα Επέκτασης" content={lesson.epektasi_drastiriotitas} />
                    )}
                </div>

                {/* Script Tab Content */}
                <div role="tabpanel" hidden={activeTab !== 'script' && !isPrinting} className="space-y-6">
                    <h4 className="font-heading flex items-center gap-3 text-xl md:text-2xl text-white">
                        <IconSparkles className="h-6 w-6 text-[#feb47b]" />
                        <span>Κείμενο για τον Εκπαιδευτικό</span>
                    </h4>
                    
                    {!teacherScript && (
                        <div className="flex flex-col items-start gap-4 p-4 bg-slate-900/30 rounded-lg border border-white/20">
                            <p className="text-gray-300">Πατήστε το κουμπί για να δημιουργήσετε ένα πλήρες, αναλυτικό κείμενο με όλα όσα πρέπει να πει ο εκπαιδευτικός στην τάξη για να παραδώσει αυτό το μάθημα.</p>
                            <button
                              onClick={handleGenerateScript}
                              disabled={isScriptLoading}
                              className="inline-flex items-center gap-2 bg-gradient-to-r from-[#ff7e5f] to-[#feb47b] text-white font-semibold py-2 px-4 rounded-lg hover:opacity-90 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-slate-800 focus:ring-[#ff7e5f] transition-all duration-200 disabled:from-gray-500 disabled:to-gray-600 disabled:cursor-wait transform hover:scale-105"
                            >
                              {isScriptLoading ? (
                                <>
                                  <svg className="animate-spin -ml-1 mr-2 h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                  </svg>
                                  Δημιουργία...
                                </>
                              ) : (
                                <>
                                  <IconSparkles className="h-5 w-5" />
                                  Δημιουργία Πλήρους Κειμένου
                                </>
                              )}
                            </button>
                        </div>
                    )}

                    {scriptError && <div className="p-3 bg-red-900/50 text-red-200 border border-red-700 rounded-md">{scriptError}</div>}

                    {teacherScript && (
                        <div className="bg-slate-900/50 p-4 rounded-lg border border-white/20">
                            <TextContent text={teacherScript} />
                        </div>
                    )}
                </div>

                 {/* Worksheet Tab Content */}
                <div role="tabpanel" hidden={activeTab !== 'worksheet' && !isPrinting} className="space-y-6">
                    <h4 className="font-heading flex items-center gap-3 text-xl md:text-2xl text-white">
                        <IconDocumentText className="h-6 w-6 text-[#feb47b]"/>
                        <span>Φύλλο Εργασίας Μαθητή</span>
                    </h4>
                    
                    {!studentWorksheet && (
                        <div className="flex flex-col items-start gap-4 p-4 bg-slate-900/30 rounded-lg border border-white/20">
                            <p className="text-gray-300">Δημιουργήστε ένα έτοιμο προς εκτύπωση φύλλο εργασίας για τους μαθητές, βασισμένο στην κύρια δραστηριότητα και την αξιολόγηση αυτού του μαθήματος.</p>
                             <button
                              onClick={handleGenerateWorksheet}
                              disabled={isWorksheetLoading}
                              className="inline-flex items-center gap-2 bg-gradient-to-r from-[#ff7e5f] to-[#feb47b] text-white font-semibold py-2 px-4 rounded-lg hover:opacity-90 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-slate-800 focus:ring-[#ff7e5f] transition-all duration-200 disabled:from-gray-500 disabled:to-gray-600 disabled:cursor-wait transform hover:scale-105"
                            >
                              {isWorksheetLoading ? (
                                <>
                                  <svg className="animate-spin -ml-1 mr-2 h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                  </svg>
                                  Δημιουργία...
                                </>
                              ) : (
                                <>
                                  <IconDocumentText className="h-5 w-5" />
                                  Δημιουργία Φύλλου Εργασίας
                                </>
                              )}
                            </button>
                        </div>
                    )}

                    {worksheetError && <div className="p-3 bg-red-900/50 text-red-200 border border-red-700 rounded-md">{worksheetError}</div>}

                    {studentWorksheet && (
                        <div className="bg-slate-900/50 p-4 rounded-lg border border-white/20">
                            <TextContent text={studentWorksheet} />
                        </div>
                    )}
                </div>

            </div>
        </div>
      )}
    </div>
  );
};

// Helper components
const TextSection: React.FC<{ icon?: React.ReactNode; title: string; content?: string; }> = ({ icon, title, content }) => {
    if (!content) return null;
    return (
        <div>
            <h4 className="font-heading flex items-center gap-3 text-xl md:text-2xl text-white mb-4">
                {icon}
                <span>{title}</span>
            </h4>
            <TextContent text={content} />
        </div>
    );
};

const ListSection: React.FC<{ icon: React.ReactNode; title: string; items: string[] }> = ({ icon, title, items }) => (
  <div>
    <h4 className="font-heading flex items-center gap-3 text-lg md:text-xl text-white mb-3">
        {icon}
        <span>{title}</span>
    </h4>
    <ul className="list-disc list-outside space-y-1.5 text-gray-300 pl-5 text-sm">
      {items.map((item, i) => <li key={i}>{item}</li>)}
    </ul>
  </div>
);

const TimelineStep: React.FC<{ title: string; content: string; isLast?: boolean }> = ({ title, content, isLast = false }) => (
    <div className={`relative ${isLast ? '' : 'pb-10'}`}>
        <div className="absolute left-[-2rem] top-2">
            <div className="h-4 w-4 bg-gradient-to-br from-[#ff7e5f] to-[#feb47b] rounded-full ring-4 ring-slate-800 shadow-lg"></div>
        </div>
        <h5 className="font-heading text-lg md:text-xl text-gray-100 mb-3">{title}</h5>
        <div className="font-body">
            <TextContent text={content} />
        </div>
    </div>
);


export default LessonPlanCard;