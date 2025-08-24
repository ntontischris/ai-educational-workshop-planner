import React, { useState, useCallback } from 'react';
import type { Lesson } from '../types';
import { generateWorkshopPlan, generateParentUpdate, generateSocialMediaPosts, generateWorkshopImage } from '../services/geminiService';
import LessonPlanCard from './LessonPlanCard';
import LessonTimeline from './LessonTimeline';
import Loader from './Loader';
import { IconUsers, IconClipboard, IconShare, IconPhoto } from './Icons';

const TextContent: React.FC<{ text: string }> = ({ text }) => {
    const renderWithMarkdown = (content: string) => {
        let html = content.replace(/</g, "&lt;").replace(/>/g, "&gt;");
        html = html
            .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
            .replace(/\*(.*?)\*/g, '<em>$1</em>');
        html = html.split('\n').map(line => {
            if (line.trim().startsWith('* ')) { return `<li>${line.trim().substring(2)}</li>`; }
            if (line.trim().startsWith('- ')) { return `<li>${line.trim().substring(2)}</li>`; }
            return line;
        }).join('\n');
        html = html.replace(/((<li>(.*?)<\/li>\n*)+)/g, '<ul>$1</ul>');
        html = html.replace(/\n/g, '<br />');
        html = html.replace(/<br \/><ul>/g, '<ul>');
        html = html.replace(/<\/ul><br \/>/g, '</ul>');
        return { __html: html };
    };
    return (
        <div className="prose prose-invert prose-slate max-w-none text-gray-300 leading-relaxed prose-strong:text-white" dangerouslySetInnerHTML={renderWithMarkdown(text)}></div>
    );
};

function WorkshopPlanner() {
  const [topic, setTopic] = useState('');
  const [ageGroup, setAgeGroup] = useState('');
  const [lessonCount, setLessonCount] = useState('5');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lessons, setLessons] = useState<Lesson[] | null>(null);
  const [printingIndex, setPrintingIndex] = useState<number | null>(null);

  const [parentUpdate, setParentUpdate] = useState<string | null>(null);
  const [isParentUpdateLoading, setIsParentUpdateLoading] = useState(false);
  const [showParentUpdate, setShowParentUpdate] = useState(false);
  const [copySuccess, setCopySuccess] = useState(false);

  const [socialMediaPosts, setSocialMediaPosts] = useState<string | null>(null);
  const [isSocialMediaPostsLoading, setIsSocialMediaPostsLoading] = useState(false);
  const [showSocialMediaPosts, setShowSocialMediaPosts] = useState(false);
  const [copySocialMediaSuccess, setCopySocialMediaSuccess] = useState(false);

  const [workshopImage, setWorkshopImage] = useState<string | null>(null);
  const [isImageLoading, setIsImageLoading] = useState(false);
  const [showWorkshopImage, setShowWorkshopImage] = useState(false);

  const handleReset = () => {
    setTopic('');
    setAgeGroup('');
    setLessonCount('5');
    setLessons(null);
    setError(null);
    setIsLoading(false);
    setParentUpdate(null);
    setShowParentUpdate(false);
    setIsParentUpdateLoading(false);
    setSocialMediaPosts(null);
    setShowSocialMediaPosts(false);
    setIsSocialMediaPostsLoading(false);
    setWorkshopImage(null);
    setShowWorkshopImage(false);
    setIsImageLoading(false);
  };
  
  const handlePrint = useCallback((index: number) => {
    setPrintingIndex(index);
    setTimeout(() => {
      window.print();
      setPrintingIndex(null);
    }, 300);
  }, []);

  const handleSubmit = useCallback(async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!topic || !ageGroup || !lessonCount) {
      setError('Παρακαλώ συμπληρώστε όλα τα πεδία.');
      return;
    }
    setIsLoading(true);
    setError(null);
    setLessons(null);
    setParentUpdate(null);
    setShowParentUpdate(false);
    setSocialMediaPosts(null);
    setShowSocialMediaPosts(false);
    setWorkshopImage(null);
    setShowWorkshopImage(false);

    try {
      const numLessons = parseInt(lessonCount, 10);
      const generatedLessons = await generateWorkshopPlan(topic, ageGroup, numLessons);
      setLessons(generatedLessons);
    } catch (err) {
      console.error(err);
      setError('Παρουσιάστηκε σφάλμα κατά τη δημιουργία του προγράμματος. Παρακαλώ δοκιμάστε ξανά.');
    } finally {
      setIsLoading(false);
    }
  }, [topic, ageGroup, lessonCount]);

  const handleGenerateParentUpdate = useCallback(async () => {
    if (!lessons) return;
    setIsParentUpdateLoading(true);
    setShowParentUpdate(true);
    try {
        const updateText = await generateParentUpdate(lessons, topic, ageGroup);
        setParentUpdate(updateText);
    } catch (err) {
        console.error(err);
        setParentUpdate("Αποτυχία δημιουργίας ενημέρωσης. Παρακαλώ δοκιμάστε ξανά.");
    } finally {
        setIsParentUpdateLoading(false);
    }
  }, [lessons, topic, ageGroup]);

  const handleCopyToClipboard = () => {
    if (!parentUpdate) return;
    navigator.clipboard.writeText(parentUpdate);
    setCopySuccess(true);
    setTimeout(() => setCopySuccess(false), 2000);
  };

  const handleGenerateSocialMediaPosts = useCallback(async () => {
    if (!lessons) return;
    setIsSocialMediaPostsLoading(true);
    setShowSocialMediaPosts(true);
    setSocialMediaPosts(null);
    try {
        const postsText = await generateSocialMediaPosts(lessons, topic, ageGroup);
        setSocialMediaPosts(postsText);
    } catch (err) {
        console.error(err);
        setSocialMediaPosts("Αποτυχία δημιουργίας αναρτήσεων. Παρακαλώ δοκιμάστε ξανά.");
    } finally {
        setIsSocialMediaPostsLoading(false);
    }
  }, [lessons, topic, ageGroup]);

  const handleCopySocialMediaToClipboard = () => {
    if (!socialMediaPosts) return;
    navigator.clipboard.writeText(socialMediaPosts);
    setCopySocialMediaSuccess(true);
    setTimeout(() => setCopySocialMediaSuccess(false), 2000);
  };

  const handleGenerateImage = useCallback(async () => {
    if (!lessons) return;
    setIsImageLoading(true);
    setShowWorkshopImage(true);
    setWorkshopImage(null);
    try {
        const imageB64 = await generateWorkshopImage(topic, ageGroup);
        setWorkshopImage(imageB64);
    } catch (err) {
        console.error(err);
        setWorkshopImage("ERROR");
    } finally {
        setIsImageLoading(false);
    }
  }, [lessons, topic, ageGroup]);

  return (
    <div className="flex flex-col px-4 sm:px-6 lg:px-8 py-8 md:py-12">
      {!lessons && !isLoading && (
        <section id="generator" className="max-w-3xl w-full mx-auto">
          <div className="text-center mb-12">
            <h1 className="font-display text-4xl md:text-6xl lg:text-7xl text-white mb-4 drop-shadow-lg leading-[0.9]">
              Δημιουργός Εργαστηρίων
            </h1>
            <p className="font-body max-w-3xl mx-auto text-lg text-gray-300 font-medium drop-shadow-sm leading-relaxed">
              Εισάγετε το θέμα, την ηλικιακή ομάδα και τον αριθμό των μαθημάτων, και η AI θα υφάνει ένα πλήρες πρόγραμμα διδασκαλίας.
            </p>
          </div>
          <div className="relative bg-slate-900/40 p-8 sm:p-10 rounded-3xl shadow-2xl backdrop-blur-2xl border border-white/10 no-print overflow-hidden">
            {/* Background pattern */}
            <div className="absolute inset-0 opacity-5 bg-[radial-gradient(circle_at_50%_50%,rgba(255,255,255,0.1)_1px,transparent_1px)] bg-[size:24px_24px]"></div>
            
            <form onSubmit={handleSubmit} className="relative space-y-8">
              <div className="space-y-2">
                <label htmlFor="topic" className="font-body block text-sm font-semibold text-gray-200 mb-3">Θέμα Εργαστηρίου</label>
                <input type="text" id="topic" value={topic} onChange={(e) => setTopic(e.target.value)} placeholder="π.χ. Εισαγωγή στη Ρομποτική, Μυθολογία του Κόσμου" className="font-body w-full px-5 py-4 bg-white/5 border border-white/20 rounded-xl focus:ring-2 focus:ring-[#ff7e5f] focus:border-[#ff7e5f] transition-all duration-300 text-white placeholder-gray-400 hover:bg-white/10 focus:bg-white/10" required />
              </div>
              <div className="space-y-2">
                <label htmlFor="ageGroup" className="font-body block text-sm font-semibold text-gray-200 mb-3">Ηλικιακή Ομάδα</label>
                <input type="text" id="ageGroup" value={ageGroup} onChange={(e) => setAgeGroup(e.target.value)} placeholder="π.χ. 6-8 ετών, 12 ετών, 'Γ Λυκείου" className="font-body w-full px-5 py-4 bg-white/5 border border-white/20 rounded-xl focus:ring-2 focus:ring-[#ff7e5f] focus:border-[#ff7e5f] transition-all duration-300 text-white placeholder-gray-400 hover:bg-white/10 focus:bg-white/10" required />
              </div>
              <div className="space-y-2">
                <label htmlFor="lessonCount" className="font-body block text-sm font-semibold text-gray-200 mb-3">Αριθμός Μαθημάτων</label>
                <input type="number" id="lessonCount" value={lessonCount} onChange={(e) => setLessonCount(e.target.value)} min="1" max="20" className="font-body w-full px-5 py-4 bg-white/5 border border-white/20 rounded-xl focus:ring-2 focus:ring-[#ff7e5f] focus:border-[#ff7e5f] transition-all duration-300 text-white placeholder-gray-400 hover:bg-white/10 focus:bg-white/10" required />
              </div>
              <button type="submit" disabled={isLoading} className="w-full bg-gradient-to-r from-[#ff7e5f] to-[#feb47b] text-white font-bold py-4 px-8 rounded-xl hover:opacity-90 focus:outline-none focus:ring-4 focus:ring-[#ff7e5f]/50 transition-all duration-300 ease-in-out disabled:from-gray-500 disabled:to-gray-600 disabled:cursor-not-allowed flex items-center justify-center gap-3 transform hover:scale-105 shadow-[0_0_30px_rgba(255,126,95,0.3)]">
                <span className="font-heading">Δημιουργία Προγράμματος</span>
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-8.707l-3-3a1 1 0 00-1.414 1.414L10.586 9H7a1 1 0 100 2h3.586l-1.293 1.293a1 1 0 101.414 1.414l3-3a1 1 0 000-1.414z" clipRule="evenodd" /></svg>
              </button>
            </form>
          </div>
        </section>
      )}

      <section id="results" className={`mt-12 ${printingIndex !== null ? 'printing-active' : ''}`}>
        {isLoading && <Loader />}
        {error && <div className="max-w-3xl w-full mx-auto text-center p-4 bg-red-900/50 text-red-200 border border-red-700 rounded-lg no-print">{error}</div>}
        
        {lessons && (
          <div className="max-w-4xl w-full mx-auto space-y-8">
             <div className="text-center no-print">
                <h2 className="font-display text-3xl md:text-5xl text-white mb-4">Το Πρόγραμμα του Εργαστηρίου σας</h2>
                <p className="font-body text-gray-300 mb-8 text-lg">Δείτε παρακάτω την αναλυτική δομή των μαθημάτων για το θέμα: <strong className="text-transparent bg-clip-text bg-gradient-to-r from-[#ff7e5f] to-[#feb47b]">{topic}</strong></p>
                <div className="bg-slate-900/40 p-8 rounded-3xl shadow-2xl backdrop-blur-2xl border border-white/10">
                  <LessonTimeline lessons={lessons} />
                </div>
             </div>

            <div className="bg-slate-900/40 p-8 rounded-3xl shadow-2xl backdrop-blur-2xl border border-white/10 no-print">
                <h3 className="font-heading text-2xl md:text-3xl text-white mb-3 text-center">Εργαλειοθήκη Προώθησης</h3>
                <p className="font-body text-gray-400 text-center mb-8 text-lg">Δημιουργήστε υλικό για να μοιραστείτε το εργαστήριό σας με τον κόσμο.</p>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                    <button onClick={handleGenerateParentUpdate} disabled={isParentUpdateLoading} className="toolkit-button bg-teal-500/80 hover:bg-teal-500 focus:ring-teal-500 disabled:bg-gray-600">
                        <IconUsers className="h-6 w-6" />
                        <span>{isParentUpdateLoading ? 'Δημιουργία...' : 'Ενημέρωση Γονέων'}</span>
                    </button>
                    <button onClick={handleGenerateSocialMediaPosts} disabled={isSocialMediaPostsLoading} className="toolkit-button bg-indigo-500/80 hover:bg-indigo-500 focus:ring-indigo-500 disabled:bg-gray-600">
                        <IconShare className="h-6 w-6" />
                        <span>{isSocialMediaPostsLoading ? 'Δημιουργία...' : 'Posts για Social'}</span>
                    </button>
                    <button onClick={handleGenerateImage} disabled={isImageLoading} className="toolkit-button bg-purple-500/80 hover:bg-purple-500 focus:ring-purple-500 disabled:bg-gray-600">
                        <IconPhoto className="h-6 w-6" />
                        <span>{isImageLoading ? 'Δημιουργία...' : 'Δημιουργία Εικόνας'}</span>
                    </button>
                </div>
                
                {showParentUpdate && (
                    <div className="mt-4">
                        <h3 className="font-heading text-xl md:text-2xl text-white mb-4">Πρότυπο Ενημέρωσης για Γονείς</h3>
                        {isParentUpdateLoading ? <p className="text-center py-4">Παρακαλώ περιμένετε...</p> : 
                        parentUpdate && (
                            <>
                                <div className="bg-slate-900/50 p-4 rounded-lg border border-white/20 max-h-60 overflow-y-auto mb-4">
                                    <TextContent text={parentUpdate} />
                                </div>
                                <div className='flex items-center gap-4'>
                                    <button onClick={handleCopyToClipboard} className="inline-flex items-center gap-2 bg-teal-200/20 text-teal-200 font-semibold py-2 px-3 rounded-lg hover:bg-teal-200/30 transition-colors">
                                        <IconClipboard className="h-5 w-5" />
                                        {copySuccess ? 'Αντιγράφηκε!' : 'Αντιγραφή Κειμένου'}
                                    </button>
                                </div>
                            </>
                        )}
                    </div>
                )}
                
                {showSocialMediaPosts && (
                     <div className="mt-4">
                        <h3 className="font-heading text-xl md:text-2xl text-white mb-4">Πρότυπα Αναρτήσεων για Social Media</h3>
                        {isSocialMediaPostsLoading ? <p className="text-center py-4">Παρακαλώ περιμένετε...</p> : 
                        socialMediaPosts && (
                            <>
                                <div className="bg-slate-900/50 p-4 rounded-lg border border-white/20 max-h-72 overflow-y-auto mb-4">
                                    <TextContent text={socialMediaPosts} />
                                </div>
                                <div className='flex items-center gap-4'>
                                    <button onClick={handleCopySocialMediaToClipboard} className="inline-flex items-center gap-2 bg-indigo-200/20 text-indigo-200 font-semibold py-2 px-3 rounded-lg hover:bg-indigo-200/30 transition-colors">
                                        <IconClipboard className="h-5 w-5" />
                                        {copySocialMediaSuccess ? 'Αντιγράφηκε!' : 'Αντιγραφή Κειμένου'}
                                    </button>
                                </div>
                            </>
                        )}
                    </div>
                )}

                {showWorkshopImage && (
                    <div className="mt-4">
                        <h3 className="font-heading text-xl md:text-2xl text-white mb-4">Εικόνα για το Εργαστήριο</h3>
                        {isImageLoading ? <p className="text-center py-4">Η AI ζωγραφίζει... Αυτό μπορεί να πάρει λίγο χρόνο.</p> : 
                        workshopImage && (
                            <div>
                                {workshopImage === "ERROR" ? (
                                    <p className="text-red-400 text-center">Αποτυχία δημιουργίας της εικόνας. Παρακαλώ δοκιμάστε ξανά.</p>
                                ) : (
                                    <img src={`data:image/jpeg;base64,${workshopImage}`} alt={`AI generated for ${topic}`} className="rounded-lg border border-white/20 shadow-lg w-full h-auto" />
                                )}
                            </div>
                        )}
                    </div>
                )}
            </div>

            {lessons.map((lesson, index) => (
              <LessonPlanCard key={index} lesson={lesson} ageGroup={ageGroup} index={index} isPrinting={printingIndex === index} onPrint={() => handlePrint(index)} />
            ))}
            
            <div className="text-center mt-8 no-print">
                <button onClick={handleReset} className="bg-gray-700/50 text-white font-semibold py-2 px-6 rounded-lg hover:bg-gray-600/50 transition-colors">
                    Δημιουργία Νέου Εργαστηρίου
                </button>
            </div>
          </div>
        )}
      </section>
      <style>{`
        .toolkit-button {
            display: inline-flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            gap: 0.5rem;
            color: white;
            font-weight: 600;
            padding: 1.25rem 1rem;
            border-radius: 0.75rem;
            transition: all 0.2s;
            transform: scale(1);
            border: 1px solid rgba(255, 255, 255, 0.1);
            text-align: center;
        }
        .toolkit-button:hover {
            transform: scale(1.05);
            box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.2), 0 4px 6px -2px rgba(0, 0, 0, 0.1);
        }
        .toolkit-button:focus {
            outline: none;
            ring: 2px;
            ring-offset: 2px;
            ring-offset-color: #0d1a26;
        }
        .toolkit-button:disabled {
            cursor: wait;
            transform: scale(1);
            opacity: 0.7;
        }
      `}</style>
    </div>
  );
}

export default WorkshopPlanner;