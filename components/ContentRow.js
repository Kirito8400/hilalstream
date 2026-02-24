import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useRef } from 'react';
import SeriesCard from './SeriesCard';
import { ChevronLeft, ChevronRight } from 'lucide-react';
const ContentRow = ({ title, series, onSeriesClick, isPortrait = false }) => {
    const rowRef = useRef(null);
    const scroll = (direction) => {
        if (rowRef.current) {
            const { scrollLeft, clientWidth } = rowRef.current;
            const scrollTo = direction === 'left' ? scrollLeft - clientWidth / 2 : scrollLeft + clientWidth / 2;
            rowRef.current.scrollTo({ left: scrollTo, behavior: 'smooth' });
        }
    };
    if (series.length === 0)
        return null;
    return (_jsxs("div", { className: "py-8 px-4 md:px-12 relative group/row", children: [_jsxs("h2", { className: "text-xl md:text-2xl font-bold text-white mb-4 flex items-center gap-2", children: [_jsx("span", { className: "w-1 h-6 bg-amber-500 rounded-full" }), title] }), _jsxs("div", { className: "relative", children: [_jsx("button", { onClick: () => scroll('left'), className: "absolute left-0 top-1/2 -translate-y-1/2 z-20 bg-black/50 p-2 rounded-full text-white opacity-0 group-hover/row:opacity-100 hover:bg-amber-600 transition-all disabled:opacity-0 -ml-4", children: _jsx(ChevronLeft, { size: 24 }) }), _jsx("div", { ref: rowRef, className: "flex gap-4 overflow-x-auto no-scrollbar py-4 px-1 scroll-smooth", children: series.map(item => (_jsx(SeriesCard, { series: item, onClick: onSeriesClick, variant: isPortrait ? 'portrait' : 'landscape' }, item.id))) }), _jsx("button", { onClick: () => scroll('right'), className: "absolute right-0 top-1/2 -translate-y-1/2 z-20 bg-black/50 p-2 rounded-full text-white opacity-0 group-hover/row:opacity-100 hover:bg-amber-600 transition-all -mr-4", children: _jsx(ChevronRight, { size: 24 }) })] })] }));
};
export default ContentRow;
