import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { MapContainer, TileLayer, Marker, Popup, useMap, Circle } from 'react-leaflet';
import { ArrowLeft, MapPin, Briefcase, Phone, Store, User, Loader2 } from 'lucide-react';
import Chatbot from '../components/Chatbot';
import 'leaflet/dist/leaflet.css';

import L from 'leaflet';
import icon from 'leaflet/dist/images/marker-icon.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';

let DefaultIcon = L.icon({
    iconUrl: icon,
    shadowUrl: iconShadow,
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34],
    tooltipAnchor: [16, -28],
    shadowSize: [41, 41]
});
L.Marker.prototype.options.icon = DefaultIcon;

function MapCenter({ coords }) {
    const map = useMap();
    useEffect(() => {
        if (coords && coords.lat && coords.lng) {
            map.setView([coords.lat, coords.lng], map.getZoom(), { animate: true });
        }
    }, [coords, map]);
    return null;
}

export default function Results() {
    const location = useLocation();
    const navigate = useNavigate();
    const searchState = location.state || {};

    const [problem, setProblem] = useState(searchState.problem || "");
    const [loc, setLoc] = useState(searchState.location || "");
    const [radius, setRadius] = useState(searchState.radius || 5);

    const [isLoading, setIsLoading] = useState(true);
    const [results, setResults] = useState([]);
    const [coordinates, setCoordinates] = useState(null);

    const fetchResults = async (currentRadius = radius, currentProblem = problem) => {
        if (!loc) return;
        setIsLoading(true);
        try {
            const response = await fetch('http://127.0.0.1:5000/api/search', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ location: loc, problem: currentProblem, radius: currentRadius })
            });
            const data = await response.json();
            setCoordinates(data.coordinates);
            setResults(data.results);
        } catch (e) {
            console.error("Error fetching results", e);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        if (!loc) navigate('/');
        fetchResults();
    }, []);

    const handleDisplayRadiusChange = (e) => setRadius(Number(e.target.value));

    const handleActiveRadiusChange = (e) => {
        const finalRadius = Number(e.target.value);
        setRadius(finalRadius);
        fetchResults(finalRadius, problem);
    };

    const handleSearchRefined = (newProblem) => {
        const safeProblem = typeof newProblem === 'string' ? newProblem : JSON.stringify(newProblem);
        setProblem(safeProblem);
        fetchResults(radius, safeProblem);
    };

    if (!loc) return null;

    return (
        <div className="flex h-[calc(100vh-64px)] flex-col md:flex-row bg-slate-50">

            {/* Sidebar List */}
            <div className="w-full md:w-[400px] lg:w-[450px] shrink-0 h-[50vh] md:h-full flex flex-col border-r border-slate-200 bg-white">

                {/* Header Controls */}
                <div className="p-4 border-b border-slate-200 bg-white shadow-sm z-10">
                    <button
                        onClick={() => navigate('/')}
                        className="flex items-center gap-2 text-sm text-slate-500 hover:text-blue-600 mb-4 transition-colors font-medium"
                    >
                        <ArrowLeft size={16} /> Back to Search
                    </button>

                    <h2 className="text-xl font-bold text-slate-900 mb-1">Local Solutions</h2>
                    <p className="text-sm text-slate-500 mb-4 leading-relaxed line-clamp-2">
                        Matches for: <span className="text-blue-600">"{typeof problem === 'string' ? problem : ''}"</span> near <span className="text-blue-600">{loc}</span>
                    </p>

                    <div className="space-y-2 relative">
                        <div className="flex justify-between text-sm font-semibold">
                            <span className="text-slate-700">Search Radius</span>
                            <span className="text-blue-600 bg-blue-50 px-2 py-0.5 rounded-md">{radius} miles</span>
                        </div>
                        <input
                            type="range"
                            min="1"
                            max="50"
                            value={radius}
                            onChange={handleDisplayRadiusChange}
                            onMouseUp={handleActiveRadiusChange}
                            onTouchEnd={handleActiveRadiusChange}
                            className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
                        />
                    </div>
                </div>

                {/* Results Stream */}
                <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50/50">
                    {isLoading ? (
                        <div className="flex flex-col items-center justify-center h-full text-slate-400 gap-3">
                            <Loader2 className="animate-spin text-blue-500" size={32} />
                            <p>Scanning community for the best matches...</p>
                        </div>
                    ) : results.length === 0 ? (
                        <div className="flex flex-col items-center justify-center p-8 text-center text-slate-500">
                            <Store size={48} className="text-slate-300 mb-4" />
                            <p className="font-semibold text-slate-700 mb-1">No matches found.</p>
                            <p className="text-sm">Try expanding your radius or refining your problem description.</p>
                        </div>
                    ) : (
                        results.map((item, idx) => (
                            <div
                                key={idx}
                                className="bg-white border text-left border-slate-200 p-4 rounded-xl shadow-sm hover:shadow-md hover:border-blue-200 transition-all cursor-pointer group"
                            >
                                <div className="flex items-start justify-between mb-2">
                                    <div className="flex items-center gap-2">
                                        {item.type === "business" ? <Store size={18} className="text-blue-500" /> : <Briefcase size={18} className="text-purple-500" />}
                                        <h3 className="font-bold text-slate-900 group-hover:text-blue-600 transition-colors">{item.name}</h3>
                                    </div>
                                </div>
                                {item.company && <p className="text-xs font-semibold text-purple-600 mb-2 uppercase tracking-wide">{item.company}</p>}

                                <p className="text-sm text-slate-600 mb-4 leading-relaxed line-clamp-3">
                                    {typeof item.description === 'string' ? item.description : ''}
                                </p>

                                <div className="flex flex-wrap gap-2">
                                    {Array.isArray(item.tags) && item.tags.map((t, i) => (
                                        <span key={i} className="px-2 py-1 bg-slate-100 text-slate-600 text-[10px] font-bold uppercase rounded-md">
                                            {typeof t === 'string' ? t : ''}
                                        </span>
                                    ))}
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </div>

            {/* Map View */}
            <div className="flex-1 relative h-[50vh] md:h-full bg-slate-200 z-0">
                {!coordinates ? (
                    <div className="w-full h-full flex items-center justify-center backdrop-blur-sm bg-white/20">
                        <Loader2 className="animate-spin text-blue-600" size={40} />
                    </div>
                ) : (
                    <MapContainer
                        center={[coordinates.lat, coordinates.lng]}
                        zoom={12}
                        scrollWheelZoom={true}
                        className="w-full h-full"
                        zoomControl={false}
                    >
                        <TileLayer
                            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                            className="map-tiles"
                        />
                        <MapCenter coords={coordinates} />

                        {/* Draw Radius Circle - converting miles to meters roughly */}
                        <Circle
                            center={[coordinates.lat, coordinates.lng]}
                            radius={radius * 1609.34}
                            pathOptions={{ color: '#2563eb', fillColor: '#3b82f6', fillOpacity: 0.1, weight: 1 }}
                        />

                        {results.map((item, idx) => (
                            <Marker key={idx} position={[item.lat, item.lng]}>
                                <Popup className="rounded-xl shadow-lg border-0">
                                    <div className="p-1 min-w-[200px]">
                                        <div className="flex items-center gap-2 mb-2 font-bold text-slate-900">
                                            {item.type === "business" ? <Store size={16} className="text-blue-600" /> : <Briefcase size={16} className="text-purple-600" />}
                                            {item.name}
                                        </div>
                                        {item.company && <div className="text-xs font-semibold text-slate-500 mb-2">{item.company}</div>}
                                        <p className="text-xs text-slate-600 mb-3">{item.description}</p>
                                        <button className="w-full py-2 bg-slate-900 text-white rounded-lg text-xs font-bold hover:bg-blue-600 transition-colors">
                                            Contact Services
                                        </button>
                                    </div>
                                </Popup>
                            </Marker>
                        ))}
                    </MapContainer>
                )}
            </div>

            {/* Render the contextual Chatbot */}
            <Chatbot onSearchRefined={handleSearchRefined} />

        </div>
    );
}
