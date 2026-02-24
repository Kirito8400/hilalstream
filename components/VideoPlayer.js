import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState, useEffect } from 'react';
import { X, Play, Pause, Volume2, VolumeX, Maximize } from 'lucide-react';
const VideoPlayer = ({ onClose, title }) => {
    const [isPlaying, setIsPlaying] = useState(true);
    const [progress, setProgress] = useState(0);
    const [isMuted, setIsMuted] = useState(false);
    useEffect(() => {
        const interval = setInterval(() => {
            if (isPlaying) {
                setProgress((prev) => (prev >= 100 ? 0 : prev + 0.5));
            }
        }, 100);
        return () => clearInterval(interval);
    }, [isPlaying]);
    return (_jsxs("div", { className: "fixed inset-0 z-50 bg-black flex items-center justify-center", children: [_jsx("button", { onClick: onClose, className: "absolute top-8 left-8 text-white z-50 hover:text-amber-500 transition-colors p-2 bg-black/50 rounded-full", children: _jsx(X, { size: 32 }) }), _jsxs("div", { className: "relative w-full h-full flex flex-col justify-center bg-black group", children: [_jsxs("div", { className: "w-full h-full relative overflow-hidden", children: [_jsx("div", { className: "absolute inset-0 bg-gradient-to-br from-slate-900 via-slate-800 to-black animate-pulse flex items-center justify-center", children: _jsx("span", { className: "text-slate-600 text-6xl font-bold opacity-20 tracking-widest uppercase", children: title }) }), !isPlaying && (_jsx("div", { className: "absolute inset-0 flex items-center justify-center bg-black/40", children: _jsx(Play, { size: 64, className: "text-white opacity-80", fill: "white" }) }))] }), _jsxs("div", { className: "absolute bottom-0 left-0 right-0 p-8 bg-gradient-to-t from-black/90 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300", children: [_jsx("div", { className: "w-full h-1.5 bg-gray-600 rounded-full mb-4 cursor-pointer relative group/progress", children: _jsx("div", { className: "h-full bg-amber-500 rounded-full relative", style: { width: `${progress}%` }, children: _jsx("div", { className: "absolute right-0 top-1/2 -translate-y-1/2 w-4 h-4 bg-white rounded-full opacity-0 group-hover/progress:opacity-100 shadow-lg" }) }) }), _jsxs("div", { className: "flex items-center justify-between", children: [_jsxs("div", { className: "flex items-center gap-6", children: [_jsx("button", { onClick: () => setIsPlaying(!isPlaying), className: "text-white hover:text-amber-500 transition", children: isPlaying ? _jsx(Pause, { size: 28, fill: "currentColor" }) : _jsx(Play, { size: 28, fill: "currentColor" }) }), _jsx("button", { onClick: () => setIsMuted(!isMuted), className: "text-white hover:text-amber-500 transition", children: isMuted ? _jsx(VolumeX, { size: 24 }) : _jsx(Volume2, { size: 24 }) }), _jsxs("div", { className: "text-white text-sm font-medium", children: [title, " ", _jsx("span", { className: "text-gray-400 mx-2", children: "\u2022" }), " S1:E1"] })] }), _jsx("div", { className: "flex items-center gap-4", children: _jsx("button", { className: "text-white hover:text-amber-500 transition", children: _jsx(Maximize, { size: 24 }) }) })] })] })] })] }));
};
export default VideoPlayer;
