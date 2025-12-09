
import React, { useState, useRef, useEffect } from 'react';
import { AppState } from './types';
import { analyzePatientData } from './services/geminiService';
import DiagnosisCard from './components/DiagnosisCard';
import { 
  Activity, 
  Upload, 
  FileText, 
  Image as ImageIcon, 
  Video, 
  AlertCircle,
  ArrowRight,
  ShieldCheck,
  Loader2,
  X,
  Stethoscope,
  ChevronLeft,
  Info,
  Check
} from 'lucide-react';

const DemoText = `Patient History: 58-year-old male. Chronic smoker (30 pack-years).
Presenting Complaint: Persistent cough for 3 months, recently productive with hints of hemoptysis. 
Weight loss of 5kg in last 4 weeks. 
Fatigue and mild dyspnea on exertion. 
No known allergies.
Current Meds: Antihypertensives.`;

// Toast Component
const Toast = ({ message, type, onClose }: { message: string, type: 'error' | 'success' | 'info', onClose: () => void }) => {
  useEffect(() => {
    const timer = setTimeout(onClose, 3000);
    return () => clearTimeout(timer);
  }, [onClose]);

  const bgColors = {
    error: 'bg-status-error/10 border-status-error/20 text-status-error',
    success: 'bg-status-success/10 border-status-success/20 text-status-success',
    info: 'bg-primary-500/10 border-primary-500/20 text-primary-400',
  };

  return (
    <div className={`fixed bottom-6 left-1/2 -translate-x-1/2 z-[100] animate-toast-in flex items-center gap-3 px-6 py-3 rounded-full border backdrop-blur-md shadow-lg ${bgColors[type]}`}>
      {type === 'error' && <AlertCircle size={18} />}
      {type === 'success' && <Check size={18} />}
      {type === 'info' && <Info size={18} />}
      <span className="text-sm font-medium">{message}</span>
    </div>
  );
};

function App() {
  const [state, setState] = useState<AppState>({
    textInput: '',
    imageFile: null,
    videoFile: null,
    imagePreviewUrl: null,
    videoPreviewUrl: null,
    isAnalyzing: false,
    result: null,
    error: null,
  });

  const [toast, setToast] = useState<{ message: string, type: 'error' | 'success' | 'info' } | null>(null);
  const [activeTab, setActiveTab] = useState<'inputs' | 'results'>('inputs');
  const [modalSource, setModalSource] = useState<'text' | 'image' | 'video' | null>(null);

  const imageInputRef = useRef<HTMLInputElement>(null);
  const videoInputRef = useRef<HTMLInputElement>(null);

  const showToast = (message: string, type: 'error' | 'success' | 'info' = 'info') => {
    setToast({ message, type });
  };

  const handleTextChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setState(prev => ({ ...prev, textInput: e.target.value }));
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const url = URL.createObjectURL(file);
      setState(prev => ({ ...prev, imageFile: file, imagePreviewUrl: url }));
      showToast("Image attached successfully", "success");
    }
  };

  const handleVideoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 20 * 1024 * 1024) {
        showToast("Video must be under 20MB", "error");
        return;
      }
      const url = URL.createObjectURL(file);
      setState(prev => ({ ...prev, videoFile: file, videoPreviewUrl: url }));
      showToast("Video attached successfully", "success");
    }
  };

  const removeAttachment = (type: 'image' | 'video') => {
    if (type === 'image') {
      setState(prev => ({ ...prev, imageFile: null, imagePreviewUrl: null }));
    } else {
      setState(prev => ({ ...prev, videoFile: null, videoPreviewUrl: null }));
    }
  };

  const loadDemoData = async () => {
    setState(prev => ({ ...prev, isAnalyzing: true }));
    const newText = DemoText;
    const imgRes = await fetch('https://picsum.photos/seed/lungxray/800/800?grayscale');
    const imgBlob = await imgRes.blob();
    const imgFile = new File([imgBlob], "demo_xray.jpg", { type: "image/jpeg" });
    const imgUrl = URL.createObjectURL(imgFile);
    
    setState(prev => ({
      ...prev,
      textInput: newText,
      imageFile: imgFile,
      imagePreviewUrl: imgUrl,
      isAnalyzing: false
    }));
    showToast("Demo case loaded", "info");
  };

  const handleAnalyze = async () => {
    // MANDATORY FIELD VALIDATION
    if (!state.textInput.trim()) {
      showToast("Clinical history is mandatory", "error");
      // Focus effect or shake animation could be added here
      return;
    }

    setState(prev => ({ ...prev, isAnalyzing: true, error: null, result: null }));

    try {
      const result = await analyzePatientData(state.textInput, state.imageFile, state.videoFile);
      setState(prev => ({ ...prev, result, isAnalyzing: false }));
      setActiveTab('results');
    } catch (err: any) {
      setState(prev => ({ ...prev, error: err.message, isAnalyzing: false }));
      showToast(err.message || "Analysis failed", "error");
    }
  };

  const resetAnalysis = () => {
    setActiveTab('inputs');
    setState(prev => ({ ...prev, result: null }));
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      
      {/* Toast Notification */}
      {toast && (
        <Toast 
          message={toast.message} 
          type={toast.type} 
          onClose={() => setToast(null)} 
        />
      )}

      {/* Header */}
      <header className="sticky top-0 z-40 bg-background/80 backdrop-blur-md border-b border-white/5">
        <div className="max-w-5xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
             <div className="bg-primary-500/10 p-2 rounded-xl text-primary-500">
               <Activity size={20} />
             </div>
             <span className="text-lg font-display font-semibold tracking-tight text-white">
               OmniDx
             </span>
          </div>
          {activeTab === 'results' && (
            <button 
              onClick={resetAnalysis}
              className="text-sm font-medium text-slate-400 hover:text-white transition-colors flex items-center gap-2"
            >
              <ChevronLeft size={16} /> Back to Inputs
            </button>
          )}
        </div>
      </header>

      {/* Disclaimer */}
      <div className="bg-surfaceHighlight/50 border-b border-white/5">
        <div className="max-w-5xl mx-auto px-4 py-2 flex items-center justify-center gap-2 text-xs text-slate-400">
          <ShieldCheck className="h-3 w-3 text-primary-500" />
          <span>For investigational triage use only. Not a substitute for professional diagnosis.</span>
        </div>
      </div>

      <main className="flex-1 w-full max-w-5xl mx-auto px-4 py-8">
        
        {/* LOADING STATE */}
        {state.isAnalyzing && (
          <div className="fixed inset-0 bg-background/90 z-50 flex flex-col items-center justify-center backdrop-blur-sm animate-fade-in">
             <div className="relative">
               <div className="absolute inset-0 bg-primary-500/20 blur-xl rounded-full"></div>
               <Loader2 className="h-12 w-12 text-primary-500 animate-spin relative z-10" />
             </div>
             <h2 className="mt-6 text-xl font-medium text-white">Analyzing Patient Data</h2>
             <p className="text-slate-400 text-sm mt-2">Correlating text, imaging, and observation...</p>
          </div>
        )}

        {/* INPUTS VIEW */}
        {activeTab === 'inputs' && !state.isAnalyzing && (
          <div className="animate-slide-up space-y-8 pb-24">
            
            <div className="flex justify-between items-end">
              <div>
                <h1 className="text-3xl font-display font-semibold text-white mb-2">New Triage Case</h1>
                <p className="text-slate-400">Enter patient details and attach available media.</p>
              </div>
              <button 
                onClick={loadDemoData}
                className="text-xs font-medium text-primary-400 hover:text-primary-300 px-3 py-1.5 bg-primary-500/10 rounded-full transition-colors"
              >
                Autofill Demo Data
              </button>
            </div>

            <div className="grid md:grid-cols-12 gap-6">
              
              {/* Left Column: Text (Mandatory) */}
              <div className="md:col-span-7 space-y-6">
                <div className="bg-surface rounded-3xl p-6 shadow-soft border border-white/5">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-background rounded-lg text-slate-300">
                        <FileText size={20} />
                      </div>
                      <h3 className="font-medium text-white">Clinical History <span className="text-status-error">*</span></h3>
                    </div>
                    {state.textInput.trim().length > 0 && <Check size={16} className="text-status-success" />}
                  </div>
                  
                  <textarea
                    className="w-full h-80 bg-background border border-white/5 rounded-2xl p-4 text-base text-slate-200 placeholder:text-slate-600 focus:ring-2 focus:ring-primary-500/50 focus:border-transparent outline-none resize-none transition-all leading-relaxed"
                    placeholder="Enter patient symptoms, history, medication, and vitals..."
                    value={state.textInput}
                    onChange={handleTextChange}
                  />
                  <div className="flex justify-between mt-3 px-1">
                    <span className="text-xs text-slate-500">Required for analysis</span>
                    <span className="text-xs text-slate-500">{state.textInput.length} chars</span>
                  </div>
                </div>
              </div>

              {/* Right Column: Media (Optional) */}
              <div className="md:col-span-5 space-y-6">
                
                {/* Image Upload */}
                <div className="bg-surface rounded-3xl p-6 shadow-soft border border-white/5 h-[calc(50%-12px)] flex flex-col">
                  <div className="flex items-center justify-between mb-4">
                     <div className="flex items-center gap-3">
                        <div className="p-2 bg-background rounded-lg text-slate-300">
                          <ImageIcon size={20} />
                        </div>
                        <h3 className="font-medium text-white">Imaging</h3>
                     </div>
                     <span className="text-xs bg-white/5 px-2 py-1 rounded text-slate-400">Optional</span>
                  </div>

                  <div className="flex-1 relative">
                    {state.imagePreviewUrl ? (
                       <div className="relative h-full w-full rounded-2xl overflow-hidden group border border-white/10">
                         <img src={state.imagePreviewUrl} alt="Preview" className="w-full h-full object-cover" />
                         <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2 backdrop-blur-sm">
                            <button 
                              onClick={() => removeAttachment('image')}
                              className="p-2 bg-white/10 hover:bg-red-500/20 text-white rounded-full transition-colors"
                            >
                              <X size={20} />
                            </button>
                         </div>
                       </div>
                    ) : (
                      <div 
                        onClick={() => imageInputRef.current?.click()}
                        className="h-full border border-dashed border-white/10 rounded-2xl flex flex-col items-center justify-center cursor-pointer hover:bg-white/5 hover:border-primary-500/30 transition-all group"
                      >
                         <div className="w-12 h-12 rounded-full bg-background flex items-center justify-center text-slate-500 group-hover:text-primary-400 group-hover:scale-110 transition-all mb-3">
                           <Upload size={20} />
                         </div>
                         <p className="text-sm text-slate-400">Add X-Ray / Scan</p>
                      </div>
                    )}
                    <input type="file" ref={imageInputRef} className="hidden" accept="image/*" onChange={handleImageUpload} />
                  </div>
                </div>

                {/* Video Upload */}
                <div className="bg-surface rounded-3xl p-6 shadow-soft border border-white/5 h-[calc(50%-12px)] flex flex-col">
                  <div className="flex items-center justify-between mb-4">
                     <div className="flex items-center gap-3">
                        <div className="p-2 bg-background rounded-lg text-slate-300">
                          <Video size={20} />
                        </div>
                        <h3 className="font-medium text-white">Observation</h3>
                     </div>
                     <span className="text-xs bg-white/5 px-2 py-1 rounded text-slate-400">Optional</span>
                  </div>

                  <div className="flex-1 relative">
                    {state.videoPreviewUrl ? (
                       <div className="relative h-full w-full rounded-2xl overflow-hidden group border border-white/10">
                         <video src={state.videoPreviewUrl} className="w-full h-full object-cover" />
                         <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2 backdrop-blur-sm">
                            <button 
                              onClick={() => removeAttachment('video')}
                              className="p-2 bg-white/10 hover:bg-red-500/20 text-white rounded-full transition-colors"
                            >
                              <X size={20} />
                            </button>
                         </div>
                       </div>
                    ) : (
                      <div 
                        onClick={() => videoInputRef.current?.click()}
                        className="h-full border border-dashed border-white/10 rounded-2xl flex flex-col items-center justify-center cursor-pointer hover:bg-white/5 hover:border-accent-indigo/30 transition-all group"
                      >
                         <div className="w-12 h-12 rounded-full bg-background flex items-center justify-center text-slate-500 group-hover:text-accent-indigo group-hover:scale-110 transition-all mb-3">
                           <Upload size={20} />
                         </div>
                         <p className="text-sm text-slate-400">Add Clip</p>
                      </div>
                    )}
                    <input type="file" ref={videoInputRef} className="hidden" accept="video/*" onChange={handleVideoUpload} />
                  </div>
                </div>

              </div>
            </div>

            {/* Bottom Action Bar */}
            <div className="fixed bottom-0 left-0 right-0 p-6 bg-gradient-to-t from-background via-background to-transparent z-30">
               <div className="max-w-5xl mx-auto flex justify-end">
                  <button
                    onClick={handleAnalyze}
                    className="bg-primary-600 hover:bg-primary-500 text-white rounded-full px-8 py-4 font-semibold text-lg shadow-lg hover:shadow-primary-500/25 transition-all flex items-center gap-3 active:scale-95"
                  >
                    Generate Diagnosis
                    <ArrowRight size={20} />
                  </button>
               </div>
            </div>

          </div>
        )}

        {/* RESULTS VIEW */}
        {activeTab === 'results' && state.result && (
          <div className="animate-slide-up space-y-8 pb-20">
            
            {/* Header Result */}
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-full bg-primary-500/10 flex items-center justify-center text-primary-500">
                <Stethoscope size={24} />
              </div>
              <div>
                <h1 className="text-2xl font-display font-semibold text-white">Diagnostic Report</h1>
                <p className="text-slate-400 text-sm">Generated {new Date().toLocaleDateString()} • OmniDx AI</p>
              </div>
            </div>

            {/* Synthesis Card */}
            <div className="bg-surface p-8 rounded-3xl border border-white/5 relative overflow-hidden">
               <div className="absolute top-0 right-0 p-8 opacity-5 text-white pointer-events-none">
                 <Activity size={100} />
               </div>
               <h3 className="text-sm font-semibold text-primary-400 uppercase tracking-wider mb-3">Synthesis Summary</h3>
               <p className="text-lg text-slate-200 leading-relaxed font-light">
                 {state.result.synthesisSummary}
               </p>
            </div>

            <div className="grid lg:grid-cols-12 gap-8">
              
              {/* Main List - Hypotheses */}
              <div className="lg:col-span-8 space-y-5">
                <h3 className="text-lg font-semibold text-white">Top Hypotheses</h3>
                {state.result.hypotheses.map((h, idx) => (
                  <DiagnosisCard 
                    key={idx} 
                    hypothesis={h} 
                    rank={idx + 1} 
                    onViewSource={(type) => setModalSource(type)}
                  />
                ))}
              </div>

              {/* Sidebar - Recommendations */}
              <div className="lg:col-span-4">
                <div className="bg-surface rounded-3xl p-6 border border-white/5 sticky top-24">
                  <h3 className="font-semibold text-white mb-6 flex items-center gap-2">
                    <Activity size={18} className="text-accent-teal" />
                    Recommended Protocol
                  </h3>
                  
                  <div className="space-y-4">
                     {state.result.nextSteps.map((step, idx) => (
                       <div key={idx} className="flex gap-4">
                         <div className="flex-shrink-0 w-6 h-6 rounded-full bg-white/5 flex items-center justify-center text-xs font-mono text-slate-400 border border-white/10 mt-0.5">
                           {idx + 1}
                         </div>
                         <p className="text-sm text-slate-300 leading-relaxed">{step}</p>
                       </div>
                     ))}
                  </div>

                  <div className="mt-8 pt-6 border-t border-white/5">
                    <button className="w-full py-3 rounded-xl bg-white/5 hover:bg-white/10 text-sm font-medium text-white transition-colors border border-white/5">
                      Export Report (PDF)
                    </button>
                  </div>
                </div>
              </div>
            </div>

          </div>
        )}
      </main>

      {/* Media Modal */}
      {modalSource && (
        <div className="fixed inset-0 z-[100] bg-black/90 backdrop-blur-xl flex flex-col animate-fade-in p-4">
          <div className="w-full flex justify-end max-w-7xl mx-auto mb-4">
            <button 
              onClick={() => setModalSource(null)} 
              className="p-3 bg-white/10 rounded-full hover:bg-white/20 transition-colors text-white"
            >
              <X size={24} />
            </button>
          </div>
          <div className="flex-1 flex items-center justify-center overflow-auto">
             {modalSource === 'image' && state.imagePreviewUrl && (
               <img src={state.imagePreviewUrl} alt="Source" className="max-h-[85vh] max-w-full rounded-lg shadow-2xl" />
             )}
             {modalSource === 'video' && state.videoPreviewUrl && (
               <video src={state.videoPreviewUrl} controls autoPlay className="max-h-[85vh] max-w-full rounded-lg shadow-2xl" />
             )}
             {modalSource === 'text' && (
               <div className="bg-surface max-w-2xl w-full p-8 rounded-3xl border border-white/10 shadow-2xl">
                 <h3 className="text-xl font-bold text-white mb-4">Clinical Text Source</h3>
                 <div className="prose prose-invert prose-sm max-h-[60vh] overflow-y-auto pr-2">
                    <p className="whitespace-pre-wrap text-slate-300">{state.textInput}</p>
                 </div>
               </div>
             )}
          </div>
        </div>
      )}

    </div>
  );
}

export default App;
