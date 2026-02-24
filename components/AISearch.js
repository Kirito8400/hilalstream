import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState, useEffect } from 'react';
import { X, Search, Sparkles, Loader2, ArrowRight } from 'lucide-react';
import { getSmartRecommendations } from '../services/geminiService';
const AISearch = ({ isOpen, onClose, catalog, onSeriesClick }) => {
    const [query, setQuery] = useState('');
    const [results, setResults] = useState([]);
    const [loading, setLoading] = useState(false);
    const [hasSearched, setHasSearched] = useState(false);
    useEffect(() => {
        if (!isOpen) {
            setQuery('');
            setResults([]);
            setHasSearched(false);
        }
    }, [isOpen]);
    const handleSearch = async (e) => {
        e.preventDefault();
        if (!query.trim())
            return;
        setLoading(true);
        setHasSearched(true);
        const aiResults = await getSmartRecommendations(query, catalog);
        setResults(aiResults);
        setLoading(false);
    };
    const getSeriesById = (id) => catalog.find(s => s.id === id);
    if (!isOpen)
        return null;
    return (_jsxs("div", { className: "fixed inset-0 z-50 bg-[#020617]/95 backdrop-blur-md flex flex-col items-center pt-20 px-4 animate-in fade-in duration-200", children: [_jsx("button", { onClick: onClose, className: "absolute top-6 right-6 text-gray-400 hover:text-white transition", children: _jsx(X, { size: 32 }) }), _jsxs("div", { className: "w-full max-w-3xl space-y-8", children: [_jsxs("div", { className: "text-center space-y-4", children: [_jsxs("h2", { className: "text-3xl md:text-4xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-amber-200 to-amber-600 flex items-center justify-center gap-3", children: [_jsx(Sparkles, { className: "text-amber-500" }), "Hilal AI Search"] }), _jsx("p", { className: "text-gray-400", children: "Describe what you're in the mood for (e.g., \"A historical drama with sword fights\")" })] }), _jsxs("form", { onSubmit: handleSearch, className: "relative w-full", children: [_jsx("input", { type: "text", value: query, onChange: (e) => setQuery(e.target.value), placeholder: "Ask Hilal AI...", className: "w-full bg-slate-800/50 border border-slate-700 text-white text-lg rounded-full py-4 pl-14 pr-14 focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500 transition-all placeholder:text-slate-500", autoFocus: true }), _jsx(Search, { className: "absolute left-5 top-1/2 -translate-y-1/2 text-slate-400", size: 24 }), _jsx("button", { type: "submit", disabled: loading || !query.trim(), className: "absolute right-3 top-1/2 -translate-y-1/2 bg-amber-600 hover:bg-amber-500 text-white p-2 rounded-full disabled:opacity-50 transition-colors", children: loading ? _jsx(Loader2, { className: "animate-spin", size: 20 }) : _jsx(ArrowRight, { size: 20 }) })] }), _jsxs("div", { className: "min-h-[300px]", children: [loading && (_jsxs("div", { className: "flex flex-col items-center justify-center h-40 space-y-4", children: [_jsx(Loader2, { className: "animate-spin text-amber-500", size: 40 }), _jsx("p", { className: "text-gray-400 animate-pulse", children: "Analyzing thousands of stories..." })] })), !loading && hasSearched && results.length === 0 && (_jsx("div", { className: "text-center text-gray-500 mt-12", children: "No matches found. Try a different description." })), !loading && results.length > 0 && (_jsxs("div", { className: "space-y-6", children: [_jsx("h3", { className: "text-xl text-white font-semibold", children: "Recommended for you" }), _jsx("div", { className: "grid grid-cols-1 md:grid-cols-2 gap-4", children: results.map((res) => {
                                            const series = getSeriesById(res.seriesId);
                                            if (!series)
                                                return null;
                                            return (_jsxs("div", { className: "flex gap-4 bg-slate-800/40 p-3 rounded-lg border border-slate-700 hover:border-amber-500/50 transition cursor-pointer group", onClick: () => onSeriesClick(series), children: [_jsx("div", { className: "w-24 h-14 flex-shrink-0 rounded overflow-hidden", children: _jsx("img", { src: series.thumbnail, alt: series.title, className: "w-full h-full object-cover" }) }), _jsxs("div", { className: "flex-1 min-w-0", children: [_jsx("h4", { className: "text-white font-bold truncate group-hover:text-amber-400 transition", children: series.title }), _jsxs("p", { className: "text-xs text-amber-200/80 italic line-clamp-2 mt-1", children: ["\"", res.reason, "\""] })] })] }, res.seriesId));
                                        }) })] }))] })] })] }));
};
export default AISearch;
