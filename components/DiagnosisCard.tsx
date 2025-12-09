
import React, { useState } from 'react';
import { DiagnosisHypothesis } from '../types';
import { 
  ChevronDown, 
  AlertCircle, 
  CheckCircle2, 
  FileText, 
  ImageIcon, 
  Video,
  ExternalLink 
} from 'lucide-react';

interface Props {
  hypothesis: DiagnosisHypothesis;
  rank: number;
  onViewSource: (type: 'text' | 'image' | 'video') => void;
}

const DiagnosisCard: React.FC<Props> = ({ hypothesis, rank, onViewSource }) => {
  const [expanded, setExpanded] = useState(rank === 1);
  const isTop = rank === 1;

  const getSourceIcon = (text: string) => {
    const lower = text.toLowerCase();
    if (lower.includes('image') || lower.includes('scan') || lower.includes('x-ray')) return <ImageIcon size={14} className="text-primary-400" />;
    if (lower.includes('video') || lower.includes('audio') || lower.includes('speech')) return <Video size={14} className="text-accent-indigo" />;
    return <FileText size={14} className="text-slate-400" />;
  };

  const handleEvidenceClick = (e: React.MouseEvent, text: string) => {
    e.stopPropagation();
    const lower = text.toLowerCase();
    if (lower.includes('image') || lower.includes('scan')) onViewSource('image');
    else if (lower.includes('video')) onViewSource('video');
    else onViewSource('text');
  };

  // Determine Confidence Color
  const getConfidenceColor = (score: number) => {
    if (score >= 80) return 'text-status-success bg-status-success/10 border-status-success/20';
    if (score >= 50) return 'text-status-warning bg-status-warning/10 border-status-warning/20';
    return 'text-slate-400 bg-slate-400/10 border-slate-400/20';
  };

  const confidenceStyle = getConfidenceColor(hypothesis.confidence);

  return (
    <div 
      className={`rounded-2xl border transition-all duration-300 overflow-hidden ${
        expanded 
          ? 'bg-surface border-primary-500/20 shadow-soft' 
          : 'bg-surface border-white/5 hover:border-white/10'
      }`}
    >
      {/* Header Row */}
      <div 
        className="p-5 flex items-center gap-4 cursor-pointer"
        onClick={() => setExpanded(!expanded)}
      >
        {/* Rank Indicator */}
        <div className={`flex items-center justify-center w-8 h-8 rounded-full font-bold text-sm ${
           isTop ? 'bg-primary-500 text-white' : 'bg-white/5 text-slate-500'
        }`}>
          {rank}
        </div>

        {/* Diagnosis Title */}
        <div className="flex-1">
          <div className="flex items-center gap-3">
             <h3 className={`text-lg font-semibold ${isTop ? 'text-white' : 'text-slate-300'}`}>
               {hypothesis.diagnosis}
             </h3>
             {isTop && <span className="text-[10px] font-bold uppercase tracking-wider text-primary-400 bg-primary-500/10 px-2 py-0.5 rounded-full">Primary</span>}
          </div>
        </div>

        {/* Confidence Badge */}
        <div className={`px-3 py-1 rounded-full border flex items-center gap-2 ${confidenceStyle}`}>
          <div className="w-1.5 h-1.5 rounded-full bg-current"></div>
          <span className="text-sm font-bold">{hypothesis.confidence}%</span>
        </div>

        {/* Expand Icon */}
        <ChevronDown 
          size={20} 
          className={`text-slate-500 transition-transform duration-300 ${expanded ? 'rotate-180' : ''}`} 
        />
      </div>

      {/* Expanded Details */}
      <div 
        className={`overflow-hidden transition-all duration-300 ease-in-out ${
          expanded ? 'max-h-[800px] opacity-100' : 'max-h-0 opacity-0'
        }`}
      >
        <div className="px-6 pb-6 pt-0">
          <div className="h-px w-full bg-white/5 mb-6"></div>
          
          <div className="grid md:grid-cols-2 gap-8">
            
            {/* Supporting Evidence */}
            <div>
              <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3 flex items-center gap-2">
                <CheckCircle2 size={14} className="text-status-success" /> Supporting Evidence
              </h4>
              <ul className="space-y-2">
                {hypothesis.supportingEvidence.map((ev, i) => (
                  <li 
                    key={i}
                    onClick={(e) => handleEvidenceClick(e, ev)}
                    className="flex items-start gap-3 p-3 rounded-xl bg-background border border-white/5 hover:border-primary-500/30 hover:bg-white/5 cursor-pointer transition-colors group"
                  >
                    <div className="mt-0.5">{getSourceIcon(ev)}</div>
                    <span className="text-sm text-slate-300 group-hover:text-white transition-colors">{ev}</span>
                    <ExternalLink size={12} className="ml-auto opacity-0 group-hover:opacity-50 text-slate-400" />
                  </li>
                ))}
              </ul>
            </div>

            {/* Contradictory Evidence */}
            <div>
              <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3 flex items-center gap-2">
                <AlertCircle size={14} className="text-status-error" /> Contradictions
              </h4>
              {hypothesis.contradictoryEvidence.length > 0 ? (
                <ul className="space-y-2">
                  {hypothesis.contradictoryEvidence.map((ev, i) => (
                    <li key={i} className="flex items-start gap-3 p-3 rounded-xl bg-status-error/5 border border-status-error/10">
                      <div className="mt-1.5 w-1.5 h-1.5 rounded-full bg-status-error shrink-0"></div>
                      <span className="text-sm text-slate-300">{ev}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                 <div className="p-4 rounded-xl border border-dashed border-white/10 text-center">
                   <span className="text-xs text-slate-500">No contradictions detected</span>
                 </div>
              )}
            </div>

          </div>
        </div>
      </div>
    </div>
  );
};

export default DiagnosisCard;
