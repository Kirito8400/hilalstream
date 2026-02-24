import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState } from 'react';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import ContentRow from './components/ContentRow';
import SeriesModal from './components/SeriesModal';
import VideoPlayer from './components/VideoPlayer';
import AISearch from './components/AISearch';
import { MOCK_CATALOG } from './constants';
const App = () => {
    const [selectedSeries, setSelectedSeries] = useState(null);
    const [isPlaying, setIsPlaying] = useState(false);
    const [isSearchOpen, setIsSearchOpen] = useState(false);
    // Featured Content (First item in mock)
    const heroContent = MOCK_CATALOG[0];
    // Categorized Data
    const trendingSeries = MOCK_CATALOG.filter(s => s.trending);
    const historySeries = MOCK_CATALOG.filter(s => s.tags.includes('History'));
    const actionSeries = MOCK_CATALOG.filter(s => s.tags.includes('Action'));
    const dramaSeries = MOCK_CATALOG.filter(s => s.tags.includes('Drama'));
    const handleSeriesClick = (series) => {
        setSelectedSeries(series);
    };
    const closeVideo = () => {
        setIsPlaying(false);
    };
    return (_jsxs("div", { className: "min-h-screen bg-[#020617] text-white selection:bg-amber-500/30", children: [_jsx(Navbar, { onSearchClick: () => setIsSearchOpen(true) }), _jsx(Hero, { series: heroContent, onMoreInfo: handleSeriesClick, onPlay: () => { setSelectedSeries(heroContent); setIsPlaying(true); } }), _jsxs("div", { className: "pb-20 -mt-20 relative z-10 space-y-4 md:space-y-8", children: [_jsx(ContentRow, { title: "Trending Now", series: trendingSeries, onSeriesClick: handleSeriesClick }), _jsx(ContentRow, { title: "Epic Historical Dramas", series: historySeries, onSeriesClick: handleSeriesClick, isPortrait: true }), _jsx(ContentRow, { title: "Action Packed", series: actionSeries, onSeriesClick: handleSeriesClick }), _jsx(ContentRow, { title: "Critically Acclaimed Dramas", series: dramaSeries, onSeriesClick: handleSeriesClick })] }), _jsxs("footer", { className: "bg-black/50 py-12 px-4 md:px-12 text-center md:text-left border-t border-slate-900", children: [_jsxs("div", { className: "max-w-6xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-8 mb-8", children: [_jsxs("div", { children: [_jsx("h4", { className: "font-bold text-gray-400 mb-4", children: "Navigation" }), _jsxs("ul", { className: "space-y-2 text-sm text-gray-500", children: [_jsx("li", { className: "hover:underline cursor-pointer", children: "Home" }), _jsx("li", { className: "hover:underline cursor-pointer", children: "Series" }), _jsx("li", { className: "hover:underline cursor-pointer", children: "Movies" }), _jsx("li", { className: "hover:underline cursor-pointer", children: "New Releases" })] })] }), _jsxs("div", { children: [_jsx("h4", { className: "font-bold text-gray-400 mb-4", children: "Support" }), _jsxs("ul", { className: "space-y-2 text-sm text-gray-500", children: [_jsx("li", { className: "hover:underline cursor-pointer", children: "Help Center" }), _jsx("li", { className: "hover:underline cursor-pointer", children: "Terms of Service" }), _jsx("li", { className: "hover:underline cursor-pointer", children: "Privacy Policy" }), _jsx("li", { className: "hover:underline cursor-pointer", children: "Contact Us" })] })] }), _jsxs("div", { children: [_jsx("h4", { className: "font-bold text-gray-400 mb-4", children: "Connect" }), _jsxs("ul", { className: "space-y-2 text-sm text-gray-500", children: [_jsx("li", { className: "hover:underline cursor-pointer", children: "Facebook" }), _jsx("li", { className: "hover:underline cursor-pointer", children: "Instagram" }), _jsx("li", { className: "hover:underline cursor-pointer", children: "Twitter" }), _jsx("li", { className: "hover:underline cursor-pointer", children: "YouTube" })] })] }), _jsxs("div", { children: [_jsx("h4", { className: "font-bold text-gray-400 mb-4", children: "HilalStream" }), _jsx("p", { className: "text-sm text-gray-600", children: "The best in Arabic and Turkish drama streaming, bringing stories of heritage and heroism to your screen." })] })] }), _jsxs("div", { className: "text-gray-600 text-sm flex flex-col md:flex-row justify-between items-center border-t border-slate-900 pt-8", children: [_jsx("p", { children: "\u00A9 2024 HilalStream. All rights reserved." }), _jsx("p", { children: "Designed with React & Gemini AI" })] })] }), selectedSeries && !isPlaying && (_jsx(SeriesModal, { series: selectedSeries, onClose: () => setSelectedSeries(null), onPlay: () => setIsPlaying(true) })), isPlaying && selectedSeries && (_jsx(VideoPlayer, { title: selectedSeries.title, onClose: closeVideo })), _jsx(AISearch, { isOpen: isSearchOpen, onClose: () => setIsSearchOpen(false), catalog: MOCK_CATALOG, onSeriesClick: (s) => {
                    setIsSearchOpen(false);
                    setSelectedSeries(s);
                } })] }));
};
export default App;
