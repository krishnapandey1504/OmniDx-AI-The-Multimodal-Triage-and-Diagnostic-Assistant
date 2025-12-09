import React, { useState, useRef } from 'react';
import { AppState, AnalysisResult } from './types';
import { analyzePatientData } from './services/geminiService';
import DiagnosisCard from './components/DiagnosisCard';
import { 
  Activity, 
  UploadCloud, 
  FileText, 
  Image as ImageIcon, 
  Video, 
  AlertTriangle,
  ArrowRight,
  ShieldAlert,
  Loader2,
  X
} from 'lucide-react';

const DemoText = `Patient History: 58-year-old male. Chronic smoker (30 pack-years).
Presenting Complaint: Persistent cough for 3 months, recently productive with hints of hemoptysis. 
Weight loss of 5kg in last 4 weeks. 
Fatigue and mild dyspnea on exertion. 
No known allergies.
Current Meds: Antihypertensives.`;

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

  const [activeTab, setActiveTab] = useState<'inputs' | 'results'>('inputs');
  const [modalSource, setModalSource] = useState<'text' | 'image' | 'video' | null>(null);

  // Refs for file inputs
  const imageInputRef = useRef<HTMLInputElement>(null);
  const videoInputRef = useRef<HTMLInputElement>(null);

  const handleTextChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setState(prev => ({ ...prev, textInput: e.target.value }));
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const url = URL.createObjectURL(file);
      setState(prev => ({ ...prev, imageFile: file, imagePreviewUrl: url }));
    }
  };

  const handleVideoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 20 * 1024 * 1024) {
        alert("For this demo, please use video files smaller than 20MB.");
        return;
      }
      const url = URL.createObjectURL(file);
      setState(prev => ({ ...prev, videoFile: file, videoPreviewUrl: url }));
    }
  };

  const loadDemoData = async () => {
    setState(prev => ({ ...prev, isAnalyzing: true }));
    
    // Load text
    const newText = DemoText;
    
    // Load placeholder image (simulating X-Ray)
    // We fetch a real image to turn it into a File object for the service
    const imgRes = await fetch('https://picsum.photos/seed/xray123/800/800?grayscale');
    const imgBlob = await imgRes.blob();
    const imgFile = new File([imgBlob], "demo_xray.jpg", { type: "image/jpeg" });
    const imgUrl = URL.createObjectURL(imgFile);

    // No actual video file for demo automated load due to complexity, but we set the preview
    // In a real scenario we'd fetch a small mp4. 
    // We will just skip the video file object for the "Auto Load" but set the text
    // The user can still upload a video manually if they want, or we proceed without it.
    
    setState(prev => ({
      ...prev,
      textInput: newText,
      imageFile: imgFile,
      imagePreviewUrl: imgUrl,
      isAnalyzing: false
    }));
  };

  const handleAnalyze = async () => {
    if (!state.textInput && !state.imageFile && !state.videoFile) {
      setState(prev => ({ ...prev, error: "Please provide at least one input." }));
      return;
    }

    setState(prev => ({ ...prev, isAnalyzing: true, error: null, result: null }));

    try {
      const result = await analyzePatientData(state.textInput, state.imageFile, state.videoFile);
      setState(prev => ({ ...prev, result, isAnalyzing: false }));
      setActiveTab('results');
    } catch (err: any) {
      setState(prev => ({ ...prev, error: err.message, isAnalyzing: false }));
    }
  };

  const resetAnalysis = () => {
    setActiveTab('inputs');
    setState(prev => ({ ...prev, result: null }));
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 pb-20">
      
      {/* Navigation / Header */}
      <nav className="sticky top-0 z-50 bg-white border-b border-slate-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center gap-2">
              <div className="bg-medical-600 p-2 rounded-lg">
                <Activity className="text-white h-6 w-6" />
              </div>
              <span className="font-bold text-xl tracking-tight text-slate-800">OmniDx<span className="text-medical-500">-AI</span></span>
            </div>
            <div className="flex items-center gap-4">
               {activeTab === 'results' && (
                 <button 
                   onClick={resetAnalysis}
                   className="text-sm font-medium text-slate-600 hover:text-medical-600 transition-colors"
                 >
                   New Analysis
                 </button>
               )}
            </div>
          </div>
        </div>
      </nav>

      {/* Safety Banner */}
      <div className="bg-medical-50 border-b border-medical-100">
        <div className="max-w-7xl mx-auto px-4 py-3 sm:px-6 lg:px-8 flex items-start sm:items-center gap-3">
          <ShieldAlert className="h-5 w-5 text-medical-600 shrink-0 mt-0.5 sm:mt-0" />
          <p className="text-sm text-medical-900">
            <strong>Disclaimer:</strong> OmniDx-AI provides a preliminary, AI-generated hypothesis for Triage purposes only. 
            It is not a substitute for professional human medical diagnosis. Always verify results with a qualified physician.
          </p>
        </div>
      </div>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {state.error && (
          <div className="mb-6 bg-red-50 border border-red-200 rounded-lg p-4 flex items-center gap-3">
            <AlertTriangle className="text-red-500 h-5 w-5" />
            <p className="text-red-700 font-medium">{state.error}</p>
          </div>
        )}

        {/* LOADING STATE */}
        {state.isAnalyzing && (
          <div className="fixed inset-0 bg-white/80 backdrop-blur-sm z-50 flex flex-col items-center justify-center">
            <div className="relative">
              <div className="absolute inset-0 bg-medical-500 blur-xl opacity-20 rounded-full animate-pulse"></div>
              <Loader2 className="h-16 w-16 text-medical-600 animate-spin relative z-10" />
            </div>
            <h2 className="mt-6 text-2xl font-bold text-slate-800">Synthesizing Multimodal Data</h2>
            <p className="text-slate-500 mt-2">Correlating EHR, Imaging, and Video inputs...</p>
          </div>
        )}

        {/* INPUTS VIEW */}
        {activeTab === 'inputs' && !state.isAnalyzing && (
          <div className="animate-fade-in">
            <div className="flex justify-between items-end mb-6">
              <div>
                <h1 className="text-3xl font-bold text-slate-900">Triage Input Console</h1>
                <p className="text-slate-500 mt-1">Upload patient data across multiple modalities for comprehensive synthesis.</p>
              </div>
              <button 
                onClick={loadDemoData}
                className="text-sm text-medical-600 hover:bg-medical-50 px-3 py-1.5 rounded-md transition-colors font-medium border border-medical-200"
              >
                Load Demo Case
              </button>
            </div>

            <div className="grid lg:grid-cols-3 gap-6">
              
              {/* Text Input */}
              <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 flex flex-col h-full">
                <div className="flex items-center gap-2 mb-4 text-slate-700">
                  <FileText className="h-5 w-5" />
                  <h3 className="font-semibold">Clinical Notes / EHR</h3>
                </div>
                <textarea
                  className="flex-1 w-full bg-slate-50 border border-slate-200 rounded-lg p-4 text-sm focus:ring-2 focus:ring-medical-500 focus:outline-none resize-none"
                  placeholder="Paste patient history, symptoms, vitals, or lab notes here..."
                  value={state.textInput}
                  onChange={handleTextChange}
                  rows={10}
                />
              </div>

              {/* Image Input */}
              <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 flex flex-col h-full">
                 <div className="flex items-center gap-2 mb-4 text-slate-700">
                  <ImageIcon className="h-5 w-5" />
                  <h3 className="font-semibold">Medical Imaging</h3>
                </div>
                <div 
                  className={`flex-1 border-2 border-dashed rounded-lg flex flex-col items-center justify-center p-4 transition-colors relative overflow-hidden ${
                    state.imagePreviewUrl ? 'border-medical-500 bg-slate-900' : 'border-slate-300 hover:bg-slate-50'
                  }`}
                  onClick={() => imageInputRef.current?.click()}
                >
                  {state.imagePreviewUrl ? (
                    <>
                      <img src={state.imagePreviewUrl} alt="Preview" className="absolute inset-0 w-full h-full object-contain" />
                      <div className="absolute inset-0 bg-black/40 hover:bg-black/20 transition-colors flex items-center justify-center opacity-0 hover:opacity-100 cursor-pointer">
                        <span className="text-white font-medium bg-black/50 px-3 py-1 rounded-full">Change Image</span>
                      </div>
                    </>
                  ) : (
                    <div className="text-center cursor-pointer">
                      <div className="w-12 h-12 bg-blue-50 text-blue-500 rounded-full flex items-center justify-center mx-auto mb-3">
                        <UploadCloud size={24} />
                      </div>
                      <p className="text-sm font-medium text-slate-700">Click to upload X-ray/MRI</p>
                      <p className="text-xs text-slate-400 mt-1">JPEG, PNG supported</p>
                    </div>
                  )}
                  <input 
                    type="file" 
                    ref={imageInputRef} 
                    className="hidden" 
                    accept="image/*"
                    onChange={handleImageUpload} 
                  />
                </div>
              </div>

              {/* Video Input */}
              <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 flex flex-col h-full">
                 <div className="flex items-center gap-2 mb-4 text-slate-700">
                  <Video className="h-5 w-5" />
                  <h3 className="font-semibold">Patient Video/Audio</h3>
                </div>
                <div 
                  className={`flex-1 border-2 border-dashed rounded-lg flex flex-col items-center justify-center p-4 transition-colors relative overflow-hidden ${
                    state.videoPreviewUrl ? 'border-medical-500 bg-slate-900' : 'border-slate-300 hover:bg-slate-50'
                  }`}
                  onClick={() => videoInputRef.current?.click()}
                >
                  {state.videoPreviewUrl ? (
                    <video 
                      src={state.videoPreviewUrl} 
                      className="absolute inset-0 w-full h-full object-cover" 
                      controls={false}
                    />
                  ) : (
                    <div className="text-center cursor-pointer">
                      <div className="w-12 h-12 bg-purple-50 text-purple-500 rounded-full flex items-center justify-center mx-auto mb-3">
                        <UploadCloud size={24} />
                      </div>
                      <p className="text-sm font-medium text-slate-700">Upload Patient Observation</p>
                      <p className="text-xs text-slate-400 mt-1">MP4, WebM (Max 20MB)</p>
                    </div>
                  )}
                  <input 
                    type="file" 
                    ref={videoInputRef} 
                    className="hidden" 
                    accept="video/*"
                    onChange={handleVideoUpload} 
                  />
                </div>
              </div>
            </div>

            <div className="mt-8 flex justify-center">
              <button
                onClick={handleAnalyze}
                disabled={!state.textInput && !state.imageFile && !state.videoFile}
                className="bg-medical-600 hover:bg-medical-700 text-white font-bold py-4 px-12 rounded-full shadow-lg hover:shadow-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-3 text-lg"
              >
                Initialize OmniDx Analysis
                <ArrowRight size={20} />
              </button>
            </div>
          </div>
        )}

        {/* RESULTS VIEW */}
        {activeTab === 'results' && state.result && (
          <div className="animate-fade-in space-y-8">
            
            {/* 1. Multimodal Synthesis Summary */}
            <section className="bg-white rounded-xl p-6 shadow-sm border border-slate-200">
              <h2 className="text-sm font-bold text-medical-600 uppercase tracking-wide mb-3">Multimodal Synthesis Summary</h2>
              <p className="text-slate-800 text-lg leading-relaxed">
                {state.result.synthesisSummary}
              </p>
            </section>

            {/* 2. Top Hypotheses */}
            <section>
              <h2 className="text-2xl font-bold text-slate-900 mb-4 flex items-center gap-2">
                <Activity className="text-medical-600" />
                Diagnostic Hypotheses
              </h2>
              <div className="space-y-4">
                {state.result.hypotheses.map((h, idx) => (
                  <DiagnosisCard 
                    key={idx} 
                    hypothesis={h} 
                    rank={idx + 1} 
                    onViewSource={(type) => setModalSource(type)}
                  />
                ))}
              </div>
            </section>

            {/* 3. Actionable Recommendations */}
            <section className="bg-slate-800 text-white rounded-xl p-8 shadow-lg">
               <h2 className="text-xl font-bold mb-6 border-b border-slate-600 pb-4">Recommended Clinical Actions</h2>
               <div className="grid md:grid-cols-3 gap-6">
                 {state.result.nextSteps.map((step, idx) => (
                   <div key={idx} className="bg-slate-700/50 p-4 rounded-lg border border-slate-600">
                     <div className="text-medical-400 font-bold text-4xl opacity-20 mb-2">0{idx + 1}</div>
                     <p className="font-medium text-lg">{step}</p>
                   </div>
                 ))}
               </div>
            </section>

          </div>
        )}
      </main>

      {/* MODAL FOR EVIDENCE VIEWING */}
      {modalSource && (
        <div className="fixed inset-0 z-[100] bg-black/90 flex flex-col p-4 animate-fade-in">
          <div className="flex justify-end mb-4">
            <button onClick={() => setModalSource(null)} className="text-white hover:text-slate-300 p-2">
              <X size={32} />
            </button>
          </div>
          <div className="flex-1 flex items-center justify-center overflow-hidden">
            {modalSource === 'image' && state.imagePreviewUrl ? (
              <img src={state.imagePreviewUrl} alt="Evidence" className="max-h-full max-w-full object-contain rounded-lg" />
            ) : modalSource === 'image' ? (
              <div className="text-white text-xl">No image loaded</div>
            ) : null}

            {modalSource === 'video' && state.videoPreviewUrl ? (
              <video src={state.videoPreviewUrl} controls autoPlay className="max-h-full max-w-full rounded-lg" />
            ) : modalSource === 'video' ? (
              <div className="text-white text-xl">No video loaded</div>
            ) : null}

            {modalSource === 'text' && (
              <div className="bg-white rounded-lg p-8 max-w-2xl w-full max-h-full overflow-y-auto">
                <h3 className="font-bold text-xl mb-4 text-slate-900 border-b pb-2">Source Text</h3>
                <pre className="whitespace-pre-wrap font-sans text-slate-700">{state.textInput || "No text provided."}</pre>
              </div>
            )}
          </div>
        </div>
      )}

    </div>
  );
}

export default App;