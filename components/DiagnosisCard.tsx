import React, { useState } from 'react';
import { DiagnosisHypothesis } from '../types';
import { 
  ChevronDown, 
  ChevronUp, 
  AlertCircle, 
  CheckCircle2, 
  FileText, 
  ImageIcon, 
  Video 
} from 'lucide-react';

interface Props {
  hypothesis: DiagnosisHypothesis;
  rank: number;
  onViewSource: (type: 'text' | 'image' | 'video') => void;
}

const DiagnosisCard: React.FC<Props> = ({ hypothesis, rank, onViewSource }) => {
  const [expanded, setExpanded] = useState(rank === 1);

  // Helper to detect source type from string content to show icon
  const getSourceIcon = (text: string) => {
    const lower = text.toLowerCase();
    if (lower.includes('image') || lower.includes('scan') || lower.includes('x-ray')) return <ImageIcon size={14} className="text-blue-500 mr-1" />;
    if (lower.includes('video') || lower.includes('audio') || lower.includes('speech')) return <Video size={14} className="text-purple-500 mr-1" />;
    return <FileText size={14} className="text-slate-500 mr-1" />;
  };

  // Helper to click source
  const handleEvidenceClick = (text: string) => {
    const lower = text.toLowerCase();
    if (lower.includes('image') || lower.includes('scan')) onViewSource('image');
    else if (lower.includes('video')) onViewSource('video');
    else onViewSource('text');
  };

  return (
    <div className={`mb-4 border rounded-xl overflow-hidden transition-all duration-300 ${
      rank === 1 ? 'border-medical-500 shadow-lg shadow-medical-100' : 'border-slate-200'
    } bg-white`}>
      
      {/* Header */}
      <div 
        className={`p-4 cursor-pointer flex items-center justify-between ${
          rank === 1 ? 'bg-medical-50' : 'bg-white'
        }`}
        onClick={() => setExpanded(!expanded)}
      >
        <div className="flex items-center gap-3 flex-1">
          <div className={`flex items-center justify-center w-8 h-8 rounded-full font-bold text-sm ${
            rank === 1 ? 'bg-medical-600 text-white' : 'bg-slate-200 text-slate-600'
          }`}>
            {rank}
          </div>
          <div className="flex-1">
            <h3 className="font-bold text-lg text-slate-800">{hypothesis.diagnosis}</h3>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="flex flex-col items-end">
            <span className="text-xs text-slate-500 font-semibold uppercase tracking-wider">Confidence</span>
            <span className={`font-bold text-lg ${
              hypothesis.confidence > 80 ? 'text-green-600' : 
              hypothesis.confidence > 50 ? 'text-yellow-600' : 'text-slate-600'
            }`}>
              {hypothesis.confidence}%
            </span>
          </div>
          {expanded ? <ChevronUp className="text-slate-400" /> : <ChevronDown className="text-slate-400" />}
        </div>
      </div>

      {/* Expanded Content */}
      {expanded && (
        <div className="p-4 border-t border-slate-100">
          
          {/* Confidence Bar */}
          <div className="w-full bg-slate-100 rounded-full h-2 mb-6">
            <div 
              className={`h-2 rounded-full transition-all duration-1000 ${
                hypothesis.confidence > 80 ? 'bg-green-500' : 'bg-yellow-500'
              }`}
              style={{ width: `${hypothesis.confidence}%` }}
            ></div>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            {/* Supporting Evidence */}
            <div>
              <h4 className="flex items-center text-sm font-semibold text-slate-700 mb-3 uppercase tracking-wide">
                <CheckCircle2 size={16} className="text-green-500 mr-2" />
                Supporting Evidence
              </h4>
              <ul className="space-y-2">
                {hypothesis.supportingEvidence.map((ev, idx) => (
                  <li 
                    key={idx} 
                    className="flex items-start text-sm text-slate-600 p-2 rounded hover:bg-slate-50 cursor-pointer group transition-colors"
                    onClick={() => handleEvidenceClick(ev)}
                    title="Click to view source"
                  >
                    <span className="mt-0.5 shrink-0">{getSourceIcon(ev)}</span>
                    <span className="group-hover:text-medical-600 transition-colors">{ev}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Contradictory Evidence */}
            <div>
              <h4 className="flex items-center text-sm font-semibold text-slate-700 mb-3 uppercase tracking-wide">
                <AlertCircle size={16} className="text-alert-orange mr-2" />
                Contradictory Findings
              </h4>
              {hypothesis.contradictoryEvidence.length > 0 ? (
                <ul className="space-y-2">
                  {hypothesis.contradictoryEvidence.map((ev, idx) => (
                    <li key={idx} className="flex items-start text-sm text-slate-600 p-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-alert-orange mt-1.5 mr-2 shrink-0"></span>
                      {ev}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-slate-400 italic pl-2">None detected.</p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DiagnosisCard;