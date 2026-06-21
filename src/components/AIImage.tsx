/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState, useEffect, useRef } from 'react';
import { Image as ImageIcon, Loader2, RefreshCw } from 'lucide-react';

interface AIImageProps {
    prompt: string;
    stockKeywords?: string;
    onImageGenerated?: (base64: string) => void;
    className?: string;
}

// Curated high-quality Unsplash images by category for beautiful fallbacks
const CURATED_FALLBACKS: Record<string, string[]> = {
    technology: [
        'photo-1518770660439-4636190af475',
        'photo-1488590528505-98d2b595844a',
        'photo-1550751827-4bd374c3f58b',
        'photo-1526374965328-7f61d4dc18c5',
    ],
    business: [
        'photo-1486406146926-c627a92ad1ab',
        'photo-1507679799987-c7377f5da5b2',
        'photo-1504384308090-c894fdcc538d',
    ],
    science: [
        'photo-1451187580459-43490279c0fa',
        'photo-1507413245164-6160d8298b31',
        'photo-1532187863486-abf9dbad1b69',
    ],
    abstract: [
        'photo-1557683316-973673baf926',
        'photo-1579546929518-9e396f3cc809',
        'photo-1550684376-efcbd6e3f031',
    ],
    robot: [
        'photo-1485827404703-89b55fcc595e',
        'photo-1677442136019-21780ecad995',
    ],
    default: [
        'photo-1518770660439-4636190af475',
        'photo-1451187580459-43490279c0fa',
        'photo-1557683316-973673baf926',
    ]
};

function getCuratedFallbackUrl(prompt: string): string {
    const lowerPrompt = prompt.toLowerCase();
    let category = 'default';
    
    if (lowerPrompt.includes('robot') || lowerPrompt.includes('humanoid') || lowerPrompt.includes('android')) category = 'robot';
    else if (lowerPrompt.includes('tech') || lowerPrompt.includes('code') || lowerPrompt.includes('digital') || lowerPrompt.includes('cyber') || lowerPrompt.includes('network')) category = 'technology';
    else if (lowerPrompt.includes('business') || lowerPrompt.includes('corporate') || lowerPrompt.includes('office') || lowerPrompt.includes('meeting')) category = 'business';
    else if (lowerPrompt.includes('science') || lowerPrompt.includes('lab') || lowerPrompt.includes('molecule') || lowerPrompt.includes('space')) category = 'science';
    else if (lowerPrompt.includes('abstract') || lowerPrompt.includes('gradient') || lowerPrompt.includes('neon')) category = 'abstract';
    
    const images = CURATED_FALLBACKS[category] || CURATED_FALLBACKS.default;
    const randomImage = images[Math.floor(Math.random() * images.length)];
    return `https://images.unsplash.com/${randomImage}?auto=format&fit=crop&q=80&w=1200&h=800`;
}

/**
 * GEMINI IMAGE GENERATION via direct REST API
 * Uses Imagen 3 via the generativelanguage.googleapis.com endpoint
 */
async function generateGeminiImage(prompt: string, stockKeywords?: string): Promise<string | null> {
    const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
    if (!apiKey || apiKey === "YOUR_ACTUAL_GEMINI_API_KEY_HERE") {
        console.warn('Gemini API Key missing. Using curated Unsplash fallback.');
        return getCuratedFallbackUrl(stockKeywords || prompt);
    }

    // Try Imagen 3 first
    try {
        console.log('🎨 Trying Imagen 3...');
        const imagenResponse = await fetch(
            `https://generativelanguage.googleapis.com/v1beta/models/imagen-3.0-generate-001:predict?key=${apiKey}`,
            {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    instances: [{ prompt: prompt }],
                    parameters: { sampleCount: 1 }
                })
            }
        );

        if (imagenResponse.ok) {
            const imagenData = await imagenResponse.json();
            const base64 = imagenData?.predictions?.[0]?.bytesBase64Encoded;
            if (base64) {
                console.log('✅ Imagen 3 generated successfully!');
                return `data:image/png;base64,${base64}`;
            }
        }

        // If Imagen 3 fails (e.g. region restriction), try Gemini 2.0 Flash
        console.warn('⚠️ Imagen 3 unavailable, trying Gemini 2.0 Flash...');
        const geminiResponse = await fetch(
            `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash-exp:generateContent?key=${apiKey}`,
            {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    contents: [{ parts: [{ text: `Generate an image: ${prompt}` }] }],
                    generationConfig: {
                        responseModalities: ["IMAGE", "TEXT"]
                    }
                })
            }
        );

        if (geminiResponse.ok) {
            const geminiData = await geminiResponse.json();
            const parts = geminiData?.candidates?.[0]?.content?.parts || [];
            for (const part of parts) {
                if (part.inlineData?.data) {
                    const mimeType = part.inlineData.mimeType || 'image/png';
                    console.log('✅ Gemini 2.0 Flash generated image successfully!');
                    return `data:${mimeType};base64,${part.inlineData.data}`;
                }
            }
        }

        throw new Error('Both Imagen 3 and Gemini 2.0 Flash failed');
    } catch (err) {
        console.error('❌ Gemini image generation failed:', err);
        return getCuratedFallbackUrl(stockKeywords || prompt);
    }
}

export function AIImage({ prompt, stockKeywords, onImageGenerated, className = '' }: AIImageProps) {
    const [imageUrl, setImageUrl] = useState<string | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const loadedPromptRef = useRef<string | null>(null);
    const savedRef = useRef(false);

    const loadImage = async (forceNew = false) => {
        if (!prompt) {
            setError('No prompt provided');
            setLoading(false);
            return;
        }

        if (!forceNew && loadedPromptRef.current === prompt && imageUrl) return;

        setLoading(true);
        setError(null);
        savedRef.current = false;

        try {
            const url = await generateGeminiImage(prompt, stockKeywords);
            if (url) {
                loadedPromptRef.current = prompt;
                setImageUrl(url);
                // If it's a base64 image, mark as loaded immediately
                if (url.startsWith('data:')) {
                    setLoading(false);
                    if (onImageGenerated && !savedRef.current) {
                        savedRef.current = true;
                        onImageGenerated(url);
                    }
                }
            } else {
                setError('Could not generate image');
                setLoading(false);
            }
        } catch (err: any) {
            setError('API Error');
            setLoading(false);
        }
    };

    useEffect(() => {
        loadImage();
    }, [prompt]);

    const handleLoad = () => {
        setLoading(false);
        if (imageUrl && onImageGenerated && !savedRef.current) {
            savedRef.current = true;
            onImageGenerated(imageUrl);
        }
    };

    const regenerate = (e: React.MouseEvent) => {
        e.stopPropagation();
        e.preventDefault();
        loadedPromptRef.current = null;
        loadImage(true);
    };

    if (error) {
        return (
            <div className={`flex flex-col items-center justify-center bg-zinc-900 rounded-md border border-white/10 ${className}`}>
                <ImageIcon className="w-12 h-12 text-white/20 mb-2" />
                <button
                    onClick={regenerate}
                    className="flex items-center gap-2 px-4 py-2 bg-violet-600 rounded-lg text-white text-sm font-bold hover:bg-violet-500 transition-all"
                >
                    <RefreshCw className="w-4 h-4" /> Retry AI
                </button>
            </div>
        );
    }

    return (
        <div className={`relative group ${className}`}>
            {loading && (
                <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/40 backdrop-blur-sm rounded-md z-10">
                    <Loader2 className="w-10 h-10 animate-spin text-violet-500 mb-2" />
                    <span className="text-[10px] font-black uppercase tracking-widest text-violet-200">
                        Generating with AI...
                    </span>
                </div>
            )}
            {imageUrl && (
                <img
                    src={imageUrl}
                    alt="AI Generated"
                    crossOrigin="anonymous"
                    onLoad={handleLoad}
                    className={`w-full h-full object-cover rounded-md shadow-2xl transition-opacity duration-700 ${loading ? 'opacity-0' : 'opacity-100'}`}
                />
            )}
            {!loading && (
                <button
                    onClick={regenerate}
                    className="absolute top-4 right-4 p-2 bg-black/60 hover:bg-violet-600 rounded-full opacity-0 group-hover:opacity-100 transition-all text-white border border-white/10 z-30"
                >
                    <RefreshCw className="w-5 h-5" />
                </button>
            )}
        </div>
    );
}
