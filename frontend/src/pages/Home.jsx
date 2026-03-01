import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, MapPin, Target } from 'lucide-react';

export default function Home() {
    const [problem, setProblem] = useState("");
    const [location, setLocation] = useState("");
    const [radius, setRadius] = useState(5);
    const navigate = useNavigate();

    const handleSearch = (e) => {
        e.preventDefault();
        if (!problem || !location) return;

        // Save to local storage or state management? 
        // In this simple app, we can just pass it via URL search params or navigate state
        navigate('/results', { state: { problem, location, radius } });
    };

    return (
        <div className="relative min-h-[calc(100vh-4rem)] flex items-center justify-center overflow-hidden bg-slate-50">
            {/* Decorative Background Elements */}
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-full overflow-hidden pointer-events-none">
                <div className="absolute top-[-10%] left-[-10%] w-[500px] h-[500px] rounded-full bg-blue-400/20 blur-[100px]" />
                <div className="absolute bottom-[-10%] right-[-5%] w-[600px] h-[600px] rounded-full bg-purple-400/20 blur-[120px]" />
            </div>

            <div className="relative z-10 w-full max-w-4xl px-4 sm:px-6 py-12 flex flex-col items-center">
                <h1 className="text-5xl md:text-7xl font-extrabold text-center tracking-tight text-slate-900 mb-6 drop-shadow-sm">
                    Skip the Corp. <br className="hidden sm:block" />
                    <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600">
                        Connect Locally.
                    </span>
                </h1>
                <p className="text-lg md:text-xl text-slate-600 text-center max-w-2xl mb-12">
                    Tell us what problem you're having, and we'll instantly connect you with verified small businesses in your community that can help.
                </p>

                {/* Search Card */}
                <div className="w-full bg-white/70 backdrop-blur-xl border border-slate-200/50 shadow-2xl shadow-blue-900/5 rounded-3xl p-6 md:p-8">
                    <form onSubmit={handleSearch} className="flex flex-col gap-6">

                        <div className="flex flex-col relative group">
                            <label className="text-sm font-semibold text-slate-700 mb-2 flex items-center gap-2">
                                <Search size={16} className="text-blue-600" />
                                What problem are you having trouble with?
                            </label>
                            <input
                                type="text"
                                placeholder="e.g. My sink is leaking and won't stop..."
                                value={problem}
                                onChange={(e) => setProblem(e.target.value)}
                                className="w-full px-4 py-4 rounded-xl border border-slate-200 bg-white/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-all text-slate-900 placeholder:text-slate-400"
                                required
                            />
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="flex flex-col">
                                <label className="text-sm font-semibold text-slate-700 mb-2 flex items-center gap-2">
                                    <MapPin size={16} className="text-blue-600" />
                                    Your Location
                                </label>
                                <input
                                    type="text"
                                    placeholder="e.g. Chicago, IL"
                                    value={location}
                                    onChange={(e) => setLocation(e.target.value)}
                                    className="w-full px-4 py-4 rounded-xl border border-slate-200 bg-white/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-all text-slate-900 placeholder:text-slate-400"
                                    required
                                />
                            </div>

                            <div className="flex flex-col justify-center">
                                <label className="text-sm font-semibold text-slate-700 mb-2 flex items-center justify-between">
                                    <span className="flex items-center gap-2"><Target size={16} className="text-blue-600" /> Search Radius</span>
                                    <span className="text-blue-600 font-bold bg-blue-50 px-2 py-0.5 rounded-md">{radius} miles</span>
                                </label>
                                <div className="h-[58px] flex items-center px-2">
                                    <input
                                        type="range"
                                        min="1"
                                        max="50"
                                        value={radius}
                                        onChange={(e) => setRadius(Number(e.target.value))}
                                        className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-blue-600 hover:accent-blue-700 transition-all"
                                    />
                                </div>
                            </div>
                        </div>

                        <button
                            type="submit"
                            className="mt-4 w-full md:w-auto md:ml-auto px-8 py-4 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-bold rounded-xl shadow-lg shadow-blue-600/20 hover:shadow-blue-600/40 hover:-translate-y-0.5 transition-all outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-600"
                        >
                            Find Local Solutions
                        </button>

                    </form>
                </div>
            </div>
        </div>
    );
}
