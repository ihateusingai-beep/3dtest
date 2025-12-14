import React, { useState } from 'react';
import { ShapeType } from '../types';
import { HexColorPicker } from 'react-colorful';
import { generateCustomShape } from '../services/geminiService';
import { Loader2, Mic, Sparkles } from 'lucide-react';

interface InterfaceProps {
  currentShape: ShapeType;
  setShape: (s: ShapeType) => void;
  color: string;
  setColor: (c: string) => void;
  onCustomShapeGenerated: (points: any[]) => void;
}

const SHAPES = [
  { id: ShapeType.HEART, label: '❤️ Hearts' },
  { id: ShapeType.FLOWER, label: '🌸 Flowers' },
  { id: ShapeType.SATURN, label: '🪐 Saturn' },
  { id: ShapeType.BUDDHA, label: '🧘 Buddha' },
  { id: ShapeType.FIREWORKS, label: '🎆 Fireworks' },
  { id: ShapeType.WATER, label: '💧 Water' },
  { id: ShapeType.CLOUD, label: '☁️ Clouds' },
  { id: ShapeType.STEAM, label: '💨 Steam' },
  { id: ShapeType.TREE, label: '🎄 Tree' },
];

export const Interface: React.FC<InterfaceProps> = ({ 
    currentShape, setShape, color, setColor, onCustomShapeGenerated 
}) => {
  const [showColorPicker, setShowColorPicker] = useState(false);
  const [customInput, setCustomInput] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);

  const handleCustomSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customInput.trim()) return;
    
    setIsGenerating(true);
    try {
        const points = await generateCustomShape(customInput);
        if (points && points.length > 0) {
            onCustomShapeGenerated(points);
        }
    } catch (err) {
        console.error("Failed to generate", err);
    } finally {
        setIsGenerating(false);
        setCustomInput('');
    }
  };

  return (
    <div className="absolute inset-0 pointer-events-none flex flex-col justify-between p-6">
      {/* Header */}
      <div className="flex justify-between items-start pointer-events-auto">
        <div>
           <h1 className="text-white text-3xl font-bold tracking-tighter drop-shadow-md">ZenParticles</h1>
           <p className="text-white/60 text-sm">Control with your hands. Expand to scale, Clench to tense.</p>
        </div>
        
        {/* Color Button */}
        <div className="relative">
            <button 
                onClick={() => setShowColorPicker(!showColorPicker)}
                className="w-10 h-10 rounded-full border-2 border-white shadow-lg transition-transform hover:scale-110"
                style={{ backgroundColor: color }}
            />
            {showColorPicker && (
                <div className="absolute right-0 top-12 p-2 bg-slate-900 rounded-xl shadow-xl border border-white/10 z-50">
                    <HexColorPicker color={color} onChange={setColor} />
                </div>
            )}
        </div>
      </div>

      {/* Main Controls - Right Side Panel */}
      <div className="absolute right-6 top-1/2 -translate-y-1/2 pointer-events-auto bg-black/40 backdrop-blur-md p-4 rounded-2xl border border-white/10 max-h-[70vh] overflow-y-auto w-48">
          <h3 className="text-white/80 text-xs font-bold uppercase mb-3 tracking-wider">Templates</h3>
          <div className="space-y-2">
            {SHAPES.map((shape) => (
                <button
                    key={shape.id}
                    onClick={() => setShape(shape.id)}
                    className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-all duration-200 
                        ${currentShape === shape.id 
                            ? 'bg-white/20 text-white font-bold translate-x-1' 
                            : 'text-white/60 hover:bg-white/10 hover:text-white'
                        }`}
                >
                    {shape.label}
                </button>
            ))}
          </div>
      </div>

      {/* Footer / AI Input */}
      <div className="pointer-events-auto w-full max-w-lg mx-auto mb-4">
        <form onSubmit={handleCustomSubmit} className="relative group">
            <div className="absolute inset-0 bg-gradient-to-r from-blue-500 to-purple-600 rounded-xl blur opacity-25 group-hover:opacity-50 transition duration-500"></div>
            <div className="relative flex items-center bg-black/60 backdrop-blur-lg border border-white/10 rounded-xl overflow-hidden p-1">
                <input 
                    type="text"
                    value={customInput}
                    onChange={(e) => setCustomInput(e.target.value)}
                    placeholder="Ask Gemini to shape particles (e.g., 'A dragon', 'A pyramid')..."
                    className="flex-1 bg-transparent border-none outline-none text-white px-4 py-2 placeholder-white/40"
                    disabled={isGenerating}
                />
                <button 
                    type="submit"
                    disabled={isGenerating}
                    className="bg-white/10 hover:bg-white/20 text-white p-2 rounded-lg transition-colors flex items-center gap-2"
                >
                    {isGenerating ? <Loader2 className="w-5 h-5 animate-spin" /> : <Sparkles className="w-5 h-5 text-yellow-300" />}
                    <span className="text-xs font-medium hidden sm:block">Generate</span>
                </button>
            </div>
            {isGenerating && <p className="text-xs text-center text-blue-300 mt-2 animate-pulse">Gemini is dreaming up your shape...</p>}
        </form>
      </div>
    </div>
  );
};