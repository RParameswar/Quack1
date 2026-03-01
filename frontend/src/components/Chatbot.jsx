import { useState, useRef, useEffect } from 'react';
import { MessageCircle, X, Send, Bot, User } from 'lucide-react';

export default function Chatbot({ onSearchRefined }) {
    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState([
        { text: "Hi there! Having trouble finding the right service? Tell me more about your problem.", isBot: true }
    ]);
    const [input, setInput] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const messagesEndRef = useRef(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    const handleSend = async (e) => {
        e.preventDefault();
        if (!input.trim()) return;

        const userMessage = input.trim();
        setMessages(prev => [...prev, { text: userMessage, isBot: false }]);
        setInput("");
        setIsLoading(true);

        try {
            const response = await fetch('http://127.0.0.1:5000/api/chat', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ message: userMessage }),
            });
            const data = await response.json();

            let replyText = "I didn't quite catch that.";
            if (data.reply) {
                replyText = typeof data.reply === 'string' ? data.reply : JSON.stringify(data.reply);
            }

            setMessages(prev => [...prev, { text: replyText, isBot: true }]);

            // If the AI figured out exactly what to search for, trigger the parent reload
            if (data.suggested_search && onSearchRefined) {
                let searchStr = data.suggested_search;
                if (typeof searchStr !== 'string') {
                    searchStr = searchStr.query || searchStr.search || JSON.stringify(searchStr);
                }
                searchStr = String(searchStr).replace(/["'{}]/g, '').trim();

                if (searchStr.length > 0) {
                    onSearchRefined(searchStr);
                }
            }

        } catch (error) {
            setMessages(prev => [...prev, { text: "Sorry, I'm having trouble connecting to the server.", isBot: true }]);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end">

            {isOpen && (
                <div className="w-80 sm:w-96 bg-white rounded-2xl shadow-2xl border border-slate-200 mb-4 overflow-hidden flex flex-col transition-all animate-in slide-in-from-bottom-5">
                    {/* Header */}
                    <div className="bg-gradient-to-r from-blue-600 to-indigo-600 px-4 py-3 flex items-center justify-between text-white">
                        <div className="flex items-center gap-2">
                            <Bot size={20} />
                            <span className="font-semibold">Support Guide</span>
                        </div>
                        <button
                            onClick={() => setIsOpen(false)}
                            className="p-1 hover:bg-white/20 rounded-md transition-colors"
                        >
                            <X size={18} />
                        </button>
                    </div>

                    {/* Messages */}
                    <div className="h-80 overflow-y-auto p-4 flex flex-col gap-3 bg-slate-50">
                        {messages.map((m, idx) => (
                            <div key={idx} className={`flex gap-2 max-w-[85%] ${m.isBot ? "self-start" : "self-end flex-row-reverse"}`}>
                                <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${m.isBot ? "bg-blue-100 text-blue-600" : "bg-indigo-100 text-indigo-600"}`}>
                                    {m.isBot ? <Bot size={16} /> : <User size={16} />}
                                </div>
                                <div className={`px-4 py-2 rounded-2xl text-sm shadow-sm ${m.isBot ? "bg-white border border-slate-100 text-slate-800 rounded-tl-none" : "bg-indigo-600 text-white rounded-tr-none"}`}>
                                    {m.text}
                                </div>
                            </div>
                        ))}
                        {isLoading && (
                            <div className="flex gap-2 max-w-[80%] self-start">
                                <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center shrink-0">
                                    <Bot size={16} />
                                </div>
                                <div className="px-4 py-3 bg-white border border-slate-100 rounded-2xl rounded-tl-none flex gap-1 items-center">
                                    <span className="w-2 h-2 rounded-full bg-blue-400 animate-bounce"></span>
                                    <span className="w-2 h-2 rounded-full bg-blue-400 animate-bounce" style={{ animationDelay: '0.1s' }}></span>
                                    <span className="w-2 h-2 rounded-full bg-blue-400 animate-bounce" style={{ animationDelay: '0.2s' }}></span>
                                </div>
                            </div>
                        )}
                        <div ref={messagesEndRef} />
                    </div>

                    {/* Input */}
                    <div className="p-3 bg-white border-t border-slate-100">
                        <form onSubmit={handleSend} className="relative flex items-center">
                            <input
                                type="text"
                                value={input}
                                onChange={(e) => setInput(e.target.value)}
                                placeholder="Type your message..."
                                className="w-full pl-4 pr-12 py-3 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100 transition-all text-sm"
                            />
                            <button
                                type="submit"
                                disabled={!input.trim() || isLoading}
                                className="absolute right-2 p-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                <Send size={16} />
                            </button>
                        </form>
                    </div>
                </div>
            )}

            {/* Floating Button */}
            <button
                onClick={() => setIsOpen(!isOpen)}
                className={`${isOpen ? "scale-0 opacity-0 relative absolute pointer-events-none" : "scale-100 opacity-100"} w-14 h-14 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white rounded-full flex items-center justify-center shadow-xl shadow-blue-500/30 hover:-translate-y-1 transition-all duration-300 focus:outline-none focus:ring-4 focus:ring-blue-500/30`}
            >
                <MessageCircle size={24} />
            </button>

        </div>
    );
}
