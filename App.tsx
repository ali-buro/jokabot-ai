import React, { useState, useEffect, useCallback } from 'react';
import { Header } from './components/Header';
import { JokeCard } from './components/JokeCard';
import { SkeletonCard } from './components/SkeletonCard';
import { fetchTrendingJokes, generateJokeImage } from './services/gemini';
import { Joke, JokeResponseItem } from './types';
import { RefreshCw, PlusCircle, AlertCircle } from 'lucide-react';

function App() {
  const [jokes, setJokes] = useState<Joke[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [loadingMore, setLoadingMore] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  // Function to process a batch of raw joke data into full Joke objects with images
  const processJokes = async (rawJokes: JokeResponseItem[]) => {
    const newJokes: Joke[] = rawJokes.map((item) => ({
      id: Math.random().toString(36).substring(7),
      setup: item.setup,
      punchline: item.punchline,
      visualDescription: item.visualDescription,
      likes: Math.floor(Math.random() * 500) + 50, // Simulate existing likes from "the web"
      isLoadingImage: true,
      source: item.source
    }));

    // Add text-only jokes first to UI
    setJokes((prev) => [...prev, ...newJokes]);

    // Generate images for each joke in parallel
    // We update the state as images arrive
    newJokes.forEach(async (joke) => {
      const imageUrl = await generateJokeImage(joke.visualDescription);
      setJokes((prev) =>
        prev.map((j) =>
          j.id === joke.id
            ? { ...j, imageUrl: imageUrl || undefined, isLoadingImage: false }
            : j
        )
      );
    });
  };

  const loadJokes = useCallback(async (isInitial = false) => {
    if (isInitial) setLoading(true);
    else setLoadingMore(true);
    setError(null);

    try {
      const fetchedJokes = await fetchTrendingJokes();
      if (fetchedJokes.length === 0) {
        throw new Error("Aucune blague trouvée.");
      }
      await processJokes(fetchedJokes);
    } catch (err) {
      console.error(err);
      setError("Impossible de récupérer les blagues. Veuillez réessayer.");
    } finally {
      if (isInitial) setLoading(false);
      else setLoadingMore(false);
    }
  }, []);

  // Initial load
  useEffect(() => {
    loadJokes(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleLike = (id: string) => {
    setJokes((prev) =>
      prev.map((joke) =>
        joke.id === id ? { ...joke, likes: joke.likes + 1 } : joke
      )
    );
  };

  return (
    <div className="min-h-screen bg-slate-950 font-sans text-slate-100 selection:bg-indigo-500/30">
      <Header />

      <main className="max-w-2xl mx-auto px-4 py-8">
        
        {/* Intro Banner */}
        <div className="mb-10 text-center space-y-3">
          <h2 className="text-3xl md:text-4xl font-bold text-white tracking-tight">
            Les meilleures blagues du web
          </h2>
          <p className="text-slate-400 max-w-lg mx-auto">
            Notre IA scrute internet pour trouver les blagues les plus populaires et génère des illustrations uniques pour chacune d'elles.
          </p>
        </div>

        {/* Error State */}
        {error && (
          <div className="mb-8 p-4 bg-red-500/10 border border-red-500/20 rounded-xl flex items-center gap-3 text-red-400">
            <AlertCircle className="w-5 h-5 flex-shrink-0" />
            <p>{error}</p>
            <button 
              onClick={() => loadJokes(true)}
              className="ml-auto text-sm underline hover:text-red-300"
            >
              Réessayer
            </button>
          </div>
        )}

        {/* Joke List */}
        <div className="space-y-6">
          {jokes.map((joke) => (
            <JokeCard key={joke.id} joke={joke} onLike={handleLike} />
          ))}
        </div>

        {/* Loading Skeletons */}
        {(loading || loadingMore) && (
          <div className="mt-6 space-y-6">
            <SkeletonCard />
            <SkeletonCard />
          </div>
        )}

        {/* Load More Button */}
        {!loading && !error && (
          <div className="mt-12 flex justify-center">
            <button
              onClick={() => loadJokes(false)}
              disabled={loadingMore}
              className="group relative flex items-center gap-3 px-8 py-4 bg-slate-800 hover:bg-slate-700 text-white rounded-full font-semibold transition-all duration-300 hover:shadow-lg hover:shadow-indigo-500/25 border border-slate-700 hover:border-indigo-500/50 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loadingMore ? (
                <>
                  <RefreshCw className="w-5 h-5 animate-spin" />
                  <span>Recherche en cours...</span>
                </>
              ) : (
                <>
                  <PlusCircle className="w-5 h-5 text-indigo-400 group-hover:text-white transition-colors" />
                  <span>Trouver plus de blagues</span>
                </>
              )}
            </button>
          </div>
        )}
        
        <div className="mt-16 text-center text-slate-600 text-sm">
          <p>Contenu généré par IA (Gemini 3 Flash & 2.5 Image).</p>
          <p>L'humour peut varier selon les algorithmes.</p>
        </div>
      </main>
    </div>
  );
}

export default App;