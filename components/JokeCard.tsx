import React, { useState } from 'react';
import { Heart, Share2, Globe, Image as ImageIcon, Loader2, Check } from 'lucide-react';
import { Joke } from '../types';

interface JokeCardProps {
  joke: Joke;
  onLike: (id: string) => void;
}

export const JokeCard: React.FC<JokeCardProps> = ({ joke, onLike }) => {
  const [isCopied, setIsCopied] = useState(false);

  // Robust fallback method for copying text if the Clipboard API fails
  const fallbackCopyTextToClipboard = (text: string) => {
    const textArea = document.createElement("textarea");
    textArea.value = text;
    
    // Ensure element is part of DOM but not visible to user
    // Fixed position prevents page scrolling to bottom
    textArea.style.position = "fixed";
    textArea.style.left = "-9999px";
    textArea.style.top = "0";
    textArea.setAttribute('readonly', ''); // Prevent keyboard on mobile

    document.body.appendChild(textArea);
    
    // Select text
    textArea.focus();
    textArea.select();
    textArea.setSelectionRange(0, 99999); // For mobile devices

    try {
      const successful = document.execCommand('copy');
      if (successful) {
        setIsCopied(true);
        setTimeout(() => setIsCopied(false), 3000);
      } else {
        console.error('Fallback copy failed');
      }
    } catch (err) {
      console.error('Fallback: Oops, unable to copy', err);
    }

    document.body.removeChild(textArea);
  };

  const handleShare = async () => {
    const textToShare = `${joke.setup}\n\n${joke.punchline}\n\n(Généré par JokaBot AI)`;
    const urlToShare = window.location.href;

    // 1. Try Native Share (Works best on Mobile for Messenger/WhatsApp/etc)
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'Une blague de JokaBot AI',
          text: textToShare,
          url: urlToShare,
        });
        return; // Success
      } catch (error) {
        // Ignore user cancellation
        if ((error as Error).name === 'AbortError') return;
      }
    }

    // 2. Fallback: Desktop behavior
    // We try to copy the text (so user can paste it) and open the Facebook Share dialog
    try {
      // Try modern API first
      await navigator.clipboard.writeText(textToShare);
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 3000);
    } catch (err) {
      // If permission denied or not supported, use fallback
      console.warn('Clipboard API failed, using fallback', err);
      fallbackCopyTextToClipboard(textToShare);
    }

    // Open Facebook Share
    const fbSharerUrl = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(urlToShare)}&quote=${encodeURIComponent(textToShare)}`;
    window.open(fbSharerUrl, 'facebook-share-dialog', 'width=800,height=600');
  };

  return (
    <div className="bg-slate-800 rounded-2xl overflow-hidden border border-slate-700 shadow-xl transition-all duration-300 hover:border-slate-600 hover:shadow-2xl hover:shadow-indigo-500/10 mb-8">
      {/* Header */}
      <div className="p-4 flex items-center justify-between border-b border-slate-700/50">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-full bg-slate-700 flex items-center justify-center">
            <Globe className="w-4 h-4 text-slate-400" />
          </div>
          <div className="flex flex-col">
            <span className="text-xs font-medium text-slate-300">Source Internet</span>
            <span className="text-[10px] text-slate-500 uppercase tracking-wider truncate max-w-[150px]">
              {joke.source || 'Viral Web'}
            </span>
          </div>
        </div>
        <div className="text-xs text-slate-500 font-mono">
          #{joke.id.slice(0, 4)}
        </div>
      </div>

      {/* Content */}
      <div className="p-6">
        <h3 className="text-lg font-medium text-slate-200 mb-4 font-sans leading-relaxed">
          {joke.setup}
        </h3>
        <p className="text-xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-purple-400 font-comic mb-6">
          "{joke.punchline}"
        </p>

        {/* Image Section */}
        <div className="relative w-full aspect-square md:aspect-video rounded-xl overflow-hidden bg-slate-900 border border-slate-700 group">
          {joke.imageUrl ? (
            <>
              <img
                src={joke.imageUrl}
                alt={joke.setup}
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end p-4">
                <p className="text-white text-xs font-medium truncate w-full">
                  Généré par Gemini 2.5 Flash Image
                </p>
              </div>
            </>
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center text-slate-500 gap-3">
              {joke.isLoadingImage ? (
                <>
                  <Loader2 className="w-8 h-8 animate-spin text-indigo-500" />
                  <p className="text-sm animate-pulse">L'IA dessine la blague...</p>
                </>
              ) : (
                <div className="flex flex-col items-center gap-2">
                  <ImageIcon className="w-10 h-10 opacity-50" />
                  <p className="text-sm">Image non disponible</p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Footer / Actions */}
      <div className="px-6 py-4 bg-slate-800/50 border-t border-slate-700/50 flex items-center justify-between">
        <button
          onClick={() => onLike(joke.id)}
          className="flex items-center gap-2 text-slate-400 hover:text-pink-500 transition-colors group"
        >
          <div className="p-2 rounded-full group-hover:bg-pink-500/10 transition-colors">
            <Heart className={`w-5 h-5 ${joke.likes > 0 ? 'fill-pink-500 text-pink-500' : ''}`} />
          </div>
          <span className="font-medium text-sm">{joke.likes || 'J\'aime'}</span>
        </button>

        <button 
          onClick={handleShare}
          className="flex items-center gap-2 text-slate-400 hover:text-indigo-400 transition-colors group"
          title="Partager sur Messenger / Facebook"
        >
          <span className={`text-xs font-medium hidden sm:block ${isCopied ? 'text-green-400' : ''}`}>
            {isCopied ? 'Copié & Ouvert !' : 'Partager'}
          </span>
          <div className="p-2 rounded-full group-hover:bg-indigo-500/10 transition-colors">
            {isCopied ? (
              <Check className="w-5 h-5 text-green-400" />
            ) : (
              <Share2 className="w-5 h-5" />
            )}
          </div>
        </button>
      </div>
    </div>
  );
};