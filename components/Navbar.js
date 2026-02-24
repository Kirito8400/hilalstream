import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState, useEffect } from 'react';
import { Search, Bell, User, Sparkles } from 'lucide-react';
const Navbar = ({ onSearchClick }) => {
    const [isScrolled, setIsScrolled] = useState(false);
    useEffect(() => {
        const handleScroll = () => {
            if (window.scrollY > 50) {
                setIsScrolled(true);
            }
            else {
                setIsScrolled(false);
            }
        };
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);
    return (_jsxs("nav", { className: `fixed top-0 left-0 right-0 z-40 transition-all duration-500 px-4 md:px-12 py-4 flex items-center justify-between ${isScrolled ? 'bg-[#020617]/90 backdrop-blur-md shadow-lg' : 'bg-gradient-to-b from-black/80 to-transparent'}`, children: [_jsxs("div", { className: "flex items-center gap-8", children: [_jsxs("div", { className: "flex items-center gap-1 cursor-pointer group", children: [_jsx("div", { className: "w-8 h-8 rounded-full border-2 border-amber-500 flex items-center justify-center", children: _jsx("div", { className: "w-3 h-3 bg-amber-500 rotate-45 group-hover:rotate-90 transition-transform duration-500" }) }), _jsxs("span", { className: "text-2xl font-bold tracking-tighter text-white", children: ["Hilal", _jsx("span", { className: "text-amber-500", children: "Stream" })] })] }), _jsxs("ul", { className: "hidden md:flex gap-6 text-sm font-medium text-gray-300", children: [_jsx("li", { className: "text-white hover:text-amber-500 cursor-pointer transition", children: "Home" }), _jsx("li", { className: "hover:text-amber-500 cursor-pointer transition", children: "Series" }), _jsx("li", { className: "hover:text-amber-500 cursor-pointer transition", children: "Movies" }), _jsx("li", { className: "hover:text-amber-500 cursor-pointer transition", children: "New & Popular" }), _jsx("li", { className: "hover:text-amber-500 cursor-pointer transition", children: "My List" })] })] }), _jsxs("div", { className: "flex items-center gap-4 text-white", children: [_jsxs("button", { onClick: onSearchClick, className: "flex items-center gap-2 bg-slate-800/60 hover:bg-slate-700/80 px-3 py-1.5 rounded-full border border-slate-600 hover:border-amber-500/50 transition-all group", children: [_jsx(Sparkles, { size: 14, className: "text-amber-500 group-hover:rotate-12 transition-transform" }), _jsx("span", { className: "text-xs font-semibold text-gray-300 group-hover:text-white hidden md:inline", children: "AI Search" }), _jsx(Search, { size: 16, className: "md:hidden" })] }), _jsx("button", { className: "hover:text-amber-500 transition", children: _jsx(Bell, { size: 20 }) }), _jsxs("div", { className: "flex items-center gap-2 cursor-pointer group relative", children: [_jsx("div", { className: "w-8 h-8 rounded overflow-hidden border border-transparent group-hover:border-amber-500 transition", children: _jsx("img", { src: "https://picsum.photos/seed/user1/100/100", alt: "User" }) }), _jsx(User, { size: 16, className: "md:hidden" })] })] })] }));
};
export default Navbar;
