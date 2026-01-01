import React, { useState, useEffect, useRef } from 'react';
import { GeminiModel, GalleryItem, GameState, AppSettings } from './types';
import { GeminiService, StorageService } from './services';
import { Button, Input, TextArea, Select, Card, ToolHeader, Loader, fileToBase64, ProgressModal, triggerDownload } from './components';

interface ToolProps {
  apiKey: string;
  lang: 'ar' | 'en';
  onSaveImage: (img: GalleryItem) => void;
}

// --- DICTIONARY FOR LOCALIZATION ---
const translations = {
    ar: {
        // Prompt Engineer
        pe_title: "مهندس الأوامر الاحترافي",
        pe_desc: "ابنِ أوامرك بدقة متناهية مع خيارات واسعة للتحكم الكامل.",
        keyword: "الكلمة المفتاحية (مثلاً: سيارة رياضية في الشارع)",
        lighting: "الإضاءة",
        camera: "الكاميرا",
        lens: "العدسة",
        shot: "نوع اللقطة",
        style: "الأسلوب الفني",
        film: "نوع الفيلم / الفلتر",
        perspective: "المنظور",
        quality: "الجودة / المحرك",
        generate_prompt: "توليد الأمر (Generate)",
        copy_text: "نسخ النص",
        result: "النتيجة",
        // Product Studio
        ps_title: "استوديو المنتجات الشامل",
        ps_desc: "أكثر من 50 قالب احترافي لعرض منتجاتك بأعلى جودة.",
        upload_settings: "رفع الصورة والإعدادات",
        select_template: "اختر القالب (50+ قالب)",
        manual_edit: "تعديل يدوي (اختياري)",
        process_product: "معالجة المنتج",
        // Photo Studio
        ph_title: "استوديو الصور الاحترافي",
        ph_desc: "تحويل الصور الشخصية إلى كرتون أو صور فوتوغرافية سينمائية.",
        ph_upload_settings: "رفع الصورة والإعدادات",
        artistic: "فني / كرتون",
        photographic: "فوتوغرافي / سينمائي",
        select_effect: "اختر التأثير",
        apply_effect: "تطبيق التأثير",
        // General
        save: "حفظ وتحميل",
        ignore: "تجاهل",
        loading: "جاري المعالجة...",
        processing: "جاري المعالجة...",
        preview: "المعاينة",
        // Other Tools
        ig_title: "توليد الصور",
        ig_desc: "حول خيالك إلى صور مذهلة.",
        generate: "توليد",
        dg_title: "تحدي المصممين",
        dg_desc: "اختبر معلوماتك في الجرافيك ديزاين والتسويق.",
        next_question: "السؤال التالي",
        sm_title: "خبير تسويق السوشيال ميديا",
        sm_desc: "تحليل استراتيجي احترافي للصور، الجمهور، والأهداف التسويقية.",
        analyze: "بدء التحليل الاستراتيجي",
        chat_title: "مستشار التصميم الذكي",
        chat_desc: "استشر الخبير في التصميم، الهوية البصرية، أو تحليل أعمالك الفنية.",
        new_chat: "محادثة جديدة",
        chat_history: "سجل المحادثات",
        da_title: "محلل التصميم",
        da_desc: "نقد فني",
        gallery_title: "المعرض",
        gallery_desc: "أرشيف أعمالك",
        reset_game: "بدء لعبة جديدة",
        // Chat Specific
        chat_thinking_mode: "وضع التفكير",
        chat_fast: "سريع",
        chat_deep: "عميق (تحليل مركز)",
        chat_upload: "إرفاق صورة",
        chat_placeholder: "اسأل عن أي شيء في التصميم...",
        // Social Media New Fields
        sm_audience: "من هو الجمهور المستهدف؟",
        sm_goal: "ما هو الغرض من هذا المنشور؟",
        sm_extra: "أسئلة إضافية / تفاصيل عن البراند ونبرة الصوت",
        sm_images_count: "رفع الصور (يمكنك رفع حتى 5 صور للتحليل)",
        sm_strategy_report: "تقرير استراتيجية التحليل والنشر"
    },
    en: {
        // Prompt Engineer
        pe_title: "Professional Prompt Engineer",
        pe_desc: "Build precise prompts with extensive control options.",
        keyword: "Keyword (e.g., Sports car in street)",
        lighting: "Lighting",
        camera: "Camera",
        lens: "Lens",
        shot: "Shot Type",
        style: "Art Style",
        film: "Film Type / Filter",
        perspective: "Perspective",
        quality: "Quality / Engine",
        generate_prompt: "Generate Prompt",
        copy_text: "Copy Text",
        result: "Result",
        // Product Studio
        ps_title: "Comprehensive Product Studio",
        ps_desc: "Over 50 professional templates to showcase your products.",
        upload_settings: "Upload Image & Settings",
        select_template: "Select Template (50+ options)",
        manual_edit: "Manual Edit (Optional)",
        process_product: "Process Product",
        // Photo Studio
        ph_title: "Professional Photo Studio",
        ph_desc: "Transform portraits into cartoons or cinematic photos.",
        ph_upload_settings: "Upload Image & Settings",
        artistic: "Artistic / Cartoon",
        photographic: "Photographic / Cinematic",
        select_effect: "Select Effect",
        apply_effect: "Apply Effect",
        // General
        save: "Save & Download",
        ignore: "Ignore",
        loading: "Processing...",
        processing: "Processing...",
        preview: "Preview",
        // Other Tools
        ig_title: "Image Generation",
        ig_desc: "Turn imagination into images.",
        generate: "Generate",
        dg_title: "Design Challenge",
        dg_desc: "Test your Graphic Design & Marketing knowledge.",
        next_question: "Next Question",
        sm_title: "Pro Social Media Strategist",
        sm_desc: "Professional strategic analysis of images, audience, and marketing goals.",
        analyze: "Start Strategic Analysis",
        chat_title: "AI Design Consultant",
        chat_desc: "Consult the expert on design, visual identity, or artistic analysis.",
        new_chat: "New Chat",
        chat_history: "Chat History",
        da_title: "Design Analyst",
        da_desc: "Artistic Critique",
        gallery_title: "Gallery",
        gallery_desc: "Your work archive",
        reset_game: "Reset Game",
        // Chat Specific
        chat_thinking_mode: "Thinking Mode",
        chat_fast: "Fast",
        chat_deep: "Deep (Focused Analysis)",
        chat_upload: "Attach Image",
        chat_placeholder: "Ask anything about design...",
        // Social Media New Fields
        sm_audience: "Who is the target audience?",
        sm_goal: "What is the goal of this post?",
        sm_extra: "Extra context / Brand tone and details",
        sm_images_count: "Upload Images (Up to 5 images for analysis)",
        sm_strategy_report: "Analysis & Publishing Strategy Report"
    }
};

// 1. Prompt Engineer Tool (Advanced)
export const PromptEngineer: React.FC<ToolProps> = ({ apiKey, lang }) => {
  const t = translations[lang];
  const [keyword, setKeyword] = useState('');
  
  // Advanced State
  const [lighting, setLighting] = useState('Cinematic Lighting');
  const [camera, setCamera] = useState('DSLR');
  const [lens, setLens] = useState('50mm');
  const [shot, setShot] = useState('Medium Shot');
  const [style, setStyle] = useState('Realistic');
  const [film, setFilm] = useState('None');
  const [perspective, setPerspective] = useState('Eye Level');
  const [quality, setQuality] = useState('8k');

  const [result, setResult] = useState('');

  const generatePrompt = () => {
    const p = `Subject: ${keyword}. 
    Style: ${style}. 
    Camera: ${camera}, Lens: ${lens}, Shot: ${shot}, Perspective: ${perspective}. 
    Lighting: ${lighting}. 
    Film/Effect: ${film}. 
    Quality: ${quality}, Highly Detailed, Sharp focus.`;
    setResult(p);
  };

  const options = {
    lighting: ["Cinematic Lighting", "Natural Light", "Studio Softbox", "Hard Light", "Volumetric Fog", "Neon Lights", "Golden Hour", "Blue Hour", "Rembrandt Lighting", "Bioluminescent"],
    camera: ["DSLR", "Mirrorless", "Polaroid", "GoPro", "Drone", "Vintage Camera", "CCTV", "IMAX"],
    lens: ["16mm Wide Angle", "35mm Street", "50mm Standard", "85mm Portrait", "200mm Telephoto", "Macro Lens", "Fisheye Lens"],
    shot: ["Extreme Close-up", "Close-up", "Medium Shot", "Cowboy Shot", "Full Body Shot", "Wide Shot", "Long Shot"],
    style: ["Realistic", "Hyper-Realistic", "Cyberpunk", "Steampunk", "Anime", "3D Pixar", "Oil Painting", "Watercolor", "Sketch", "Minimalist", "Surrealism", "Pop Art", "Noir", "Vaporwave"],
    film: ["None", "Kodachrome", "Portra 400", "Black & White", "Sepia", "Vignette", "Glitch Effect", "VHS Style", "Film Grain"],
    perspective: ["Eye Level", "Low Angle", "High Angle", "Dutch Angle", "Overhead / Bird's Eye", "Worm's Eye", "Isometric"],
    quality: ["8k", "4k", "Unreal Engine 5 Render", "Octane Render", "V-Ray", "Blender Cycles", "Photorealistic"]
  };

  return (
    <div className="max-w-5xl mx-auto">
      <ToolHeader title={t.pe_title} description={t.pe_desc} />
      <div className="mb-6">
         <label className="text-gray-400 mb-2 block">{t.keyword}</label>
         <Input value={keyword} onChange={e => setKeyword(e.target.value)} placeholder="..." />
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {[
            { l: t.lighting, v: lighting, s: setLighting, o: options.lighting },
            { l: t.camera, v: camera, s: setCamera, o: options.camera },
            { l: t.lens, v: lens, s: setLens, o: options.lens },
            { l: t.shot, v: shot, s: setShot, o: options.shot },
            { l: t.style, v: style, s: setStyle, o: options.style },
            { l: t.film, v: film, s: setFilm, o: options.film },
            { l: t.perspective, v: perspective, s: setPerspective, o: options.perspective },
            { l: t.quality, v: quality, s: setQuality, o: options.quality },
        ].map((field, i) => (
            <div key={i}>
                <label className="text-gray-400 text-sm mb-1 block">{field.l}</label>
                <Select value={field.v} onChange={e => field.s(e.target.value)}>
                    {field.o.map(opt => <option key={opt} value={opt}>{opt}</option>)}
                </Select>
            </div>
        ))}
      </div>
      <Button onClick={generatePrompt} className="w-full mb-6 py-4 text-lg">{t.generate_prompt}</Button>
      {result && (
        <Card title={t.result} className="flex flex-col gap-4 bg-brand-light/50">
          <p className="text-yellow-100 bg-black/40 p-4 rounded border border-brand-yellow/20 font-mono text-sm leading-relaxed">{result}</p>
          <Button variant="secondary" onClick={() => navigator.clipboard.writeText(result)}>{t.copy_text}</Button>
        </Card>
      )}
    </div>
  );
};

// 2. Image Generator
export const ImageGenerator: React.FC<ToolProps> = ({ apiKey, lang, onSaveImage }) => {
  const t = translations[lang];
  const [prompt, setPrompt] = useState('');
  const [aspect, setAspect] = useState('1:1');
  const [modelType, setModelType] = useState('fast');
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState(0);

  const handleGenerate = async () => {
    if (!prompt) return;
    setLoading(true);
    setGeneratedImage(null);
    setProgress(0);
    const interval = setInterval(() => {
        setProgress((prev) => (prev >= 90 ? prev : prev + Math.random() * 10));
    }, 500);
    const model = modelType === 'pro' ? GeminiModel.PRO_IMAGE : GeminiModel.FLASH_IMAGE;
    try {
        const img = await GeminiService.generateImage(prompt, model, aspect, apiKey);
        clearInterval(interval);
        setProgress(100);
        setTimeout(() => {
            setGeneratedImage(img);
            setLoading(false);
        }, 500);
    } catch (e) {
        clearInterval(interval);
        setLoading(false);
        alert('Error generating image');
    }
  };

  const handleSaveAndDownload = () => {
      if(generatedImage) {
          triggerDownload(generatedImage, `ai-yellow-${Date.now()}.png`);
          onSaveImage({ url: generatedImage, prompt, tool: 'ImageGen' });
      }
  };

  return (
    <div className="max-w-4xl mx-auto">
      <ProgressModal visible={loading} progress={progress} text={t.processing} />
      <ToolHeader title={t.ig_title} description={t.ig_desc} />
      <div className="grid gap-6">
        <TextArea placeholder={lang === 'ar' ? "صف الصورة..." : "Describe the image..."} rows={3} value={prompt} onChange={e => setPrompt(e.target.value)} />
        <div className="flex gap-4 flex-wrap">
          <Select value={aspect} onChange={e => setAspect(e.target.value)}>
            <option value="1:1">1:1</option>
            <option value="16:9">16:9</option>
            <option value="9:16">9:16</option>
          </Select>
          <Select value={modelType} onChange={e => setModelType(e.target.value)}>
            <option value="fast">Flash (Fast)</option>
            <option value="pro">Pro (High Quality)</option>
          </Select>
          <Button onClick={handleGenerate} disabled={loading} className="flex-1">
            {t.generate}
          </Button>
        </div>
      </div>
      {generatedImage && (
        <div className="mt-8 text-center animate-fade-in">
          <img src={generatedImage} alt="Generated" className="max-w-full h-auto rounded-lg shadow-2xl border border-brand-yellow/50 mx-auto mb-4" />
          <div className="flex justify-center gap-4">
            <Button onClick={handleSaveAndDownload}>{t.save}</Button>
            <Button variant="danger" onClick={() => setGeneratedImage(null)}>{t.ignore}</Button>
          </div>
        </div>
      )}
    </div>
  );
};

// 3. Product Studio
export const ProductStudio: React.FC<ToolProps> = ({ apiKey, lang, onSaveImage }) => {
  const t = translations[lang];
  const [image, setImage] = useState<string | null>(null);
  const [template, setTemplate] = useState('Marble Podium');
  const [customPrompt, setCustomPrompt] = useState('');
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [result, setResult] = useState<string | null>(null);

  const templateList = [
    "Marble Podium", "Wooden Deck", "Water Splash", "Sand Dune", "Neon City", "Sky Clouds", "Floral Garden", 
    "Silk Fabric", "Concrete Minimal", "White Studio", "Black Studio", "Podium Gold", "Podium Silver", 
    "Levitating Stone", "Underwater", "Forest Moss", "Volcanic Rocks", "Snow Field", "Ice Cube", "Fire Background", 
    "Smoke Effect", "Gradient Pastel", "Bokeh Lights", "Kitchen Counter", "Bathroom Sink", "Luxury Table", 
    "Office Desk", "Sunlight Window", "Hard Shadows", "Geometric Shapes", "Pastel Pink Studio", "Pastel Blue Studio", 
    "Holographic Background", "Cyberpunk Street", "Steampunk Gears", "Vintage Table", "Rustic Barn", "Industrial Warehouse", 
    "Futuristic Lab", "Abstract Fluid", "Ceramic Tiles", "Clay Surface", "Velvet Cloth", "Leather Texture", 
    "Glass Reflection", "Mirror Room", "Space Galaxy", "Sunset Beach", "Sunrise Mountain", "Autumn Leaves"
  ];

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files?.[0]) {
      setImage(await fileToBase64(e.target.files[0]));
    }
  };

  const handleProcess = async () => {
    if (!image) return;
    setLoading(true);
    setProgress(0);
    const interval = setInterval(() => setProgress((prev) => (prev >= 90 ? prev : prev + 5)), 400);
    const p = customPrompt || `Place the product on/in ${template} background. High quality professional product photography.`;
    const finalPrompt = `Professional product photography: ${p}. Keep the product object unchanged but replace background perfectly.`;
    try {
        const res = await GeminiService.editImage(finalPrompt, image.split(',')[1], apiKey);
        clearInterval(interval);
        setProgress(100);
        setTimeout(() => { setResult(res); setLoading(false); }, 500);
    } catch(e) { clearInterval(interval); setLoading(false); }
  };

  return (
    <div className="max-w-4xl mx-auto">
      <ProgressModal visible={loading} progress={progress} text={t.processing} />
      <ToolHeader title={t.ps_title} description={t.ps_desc} />
      <div className="grid md:grid-cols-2 gap-8">
        <Card title={t.upload_settings}>
          <div className="flex flex-col gap-4">
             <input type="file" accept="image/*" onChange={handleUpload} className="text-sm text-gray-400 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-brand-yellow file:text-brand-black hover:file:bg-yellow-300 cursor-pointer"/>
             {image && <img src={image} className="h-32 object-contain bg-black/20 rounded" alt="Original" />}
             <label className="text-gray-400 text-sm">{t.select_template}</label>
             <Select value={template} onChange={e => setTemplate(e.target.value)}>
               {templateList.map(item => <option key={item} value={item}>{item}</option>)}
             </Select>
             <label className="text-gray-400 text-sm">{t.manual_edit}</label>
             <TextArea placeholder="..." value={customPrompt} onChange={e => setCustomPrompt(e.target.value)} />
             <Button onClick={handleProcess} disabled={!image || loading}>{t.process_product}</Button>
          </div>
        </Card>
        <Card title={t.result} className="flex items-center justify-center min-h-[300px]">
          {result ? (
             <div className="text-center">
                <img src={result} alt="Result" className="max-w-full rounded shadow-lg mb-4" />
                <div className="flex gap-2 justify-center">
                  <Button onClick={() => {
                       triggerDownload(result, `product-${Date.now()}.png`);
                       onSaveImage({ url: result, prompt: template, tool: 'Product' });
                  }}>{t.save}</Button>
                  <Button variant="danger" onClick={() => setResult(null)}>{t.ignore}</Button>
                </div>
             </div>
          ) : <p className="text-gray-500">{t.preview}</p>}
        </Card>
      </div>
    </div>
  );
};

// 4. Pro Photo Studio
export const ProPhotoStudio: React.FC<ToolProps> = ({ apiKey, lang, onSaveImage }) => {
    const t = translations[lang];
    const [image, setImage] = useState<string | null>(null);
    const [effect, setEffect] = useState('3d pixar style');
    const [category, setCategory] = useState<'artistic'|'photo'>('artistic'); 
    const [loading, setLoading] = useState(false);
    const [progress, setProgress] = useState(0);
    const [result, setResult] = useState<string | null>(null);

     const artisticEffects = [
        "3d Pixar Style", "Disney 2D", "Anime Studio Ghibli", "Manga Black & White", "Oil Painting", "Watercolor", 
        "Pencil Sketch", "Charcoal Drawing", "Marble Statue", "Bronze Statue", "Cyberpunk Character", "Steampunk Character", 
        "Zombie Style", "Vampire", "Elf Fantasy", "Orc Warrior", "Clown Horror", "Cute Doll", "Lego Brick", "Voxel Art", 
        "Low Poly", "Retro 8-bit", "Pop Art Andy Warhol", "Mosaic Tile", "Stained Glass", "Sticker Art", "3D Emoji", 
        "Caricature Funny", "The Simpsons Style", "Rick and Morty Style", "Claymation", "Origami Paper", "Neon Line Art", 
        "Graffiti Street Art", "Tattoo Ink", "Ukiyo-e Japanese", "Van Gogh Starry Night", "Picasso Cubism", "Dali Surrealism", 
        "Synthwave 80s", "Gothic Dark", "Angel Wings", "Demon Horns", "Cyborg Half-Face", "Robot Metallic", "Alien Skin", 
        "Fairy Dust", "Mermaid Underwater", "Astronaut Suit", "Superhero Costume"
    ];

    const photoEffects = [
        "Studio Soft Light", "Studio Hard Light", "Natural Sunlight", "Golden Hour Glow", "Blue Hour Mood", 
        "Neon City Lights", "Black & White High Contrast", "Sepia Vintage", "Vintage Kodak Film", "Polaroid Instant", 
        "Film Grain Noise", "HDR High Detail", "Macro Texture", "Bokeh Background", "Cinematic Teal & Orange", 
        "Dramatic Noir", "High Key White", "Low Key Dark", "Silhouette Backlit", "Underwater Distortion", 
        "Rainy Window", "Snowy Blizzard", "Foggy Myst", "Desert Heat Wave", "Beach Sunlight", "Urban Street", 
        "Night Club Vibe", "Fashion Editorial", "Glamour Soft Focus", "Candid Shot", "Sports Action", 
        "Double Exposure", "Motion Blur", "Lens Flare", "Vignette Dark", "Desaturated Muted", "Vibrant Color Pop", 
        "Warm Filter", "Cool Filter", "Matte Finish", "Glossy Magazine", "Old Newspaper", "Security Camera CCTV", 
        "Drone View", "Fish Eye Lens", "Tilt Shift Miniature", "Thermal Camera", "Night Vision Green", 
        "X-Ray Style", "Glitch Distortion"
    ];
  
    const handleProcess = async () => {
      if (!image) return;
      setLoading(true);
      setProgress(0);
      const interval = setInterval(() => setProgress(p => p >= 90 ? p : p + 7), 500);
      const p = category === 'artistic' ? `Transform this person into ${effect}.` : `Professional portrait photography, ${effect} effect.`;
      try {
          const res = await GeminiService.editImage(p, image.split(',')[1], apiKey);
          clearInterval(interval);
          setProgress(100);
          setTimeout(() => { setResult(res); setLoading(false); }, 500);
      } catch(e) { clearInterval(interval); setLoading(false); }
    };
  
    return (
      <div className="max-w-4xl mx-auto">
        <ProgressModal visible={loading} progress={progress} text={t.processing} />
        <ToolHeader title={t.ph_title} description={t.ph_desc} />
        <div className="grid md:grid-cols-2 gap-8">
            <Card title={t.ph_upload_settings}>
                <div className="flex flex-col gap-4">
                    <input type="file" accept="image/*" onChange={async (e) => {
                        if (e.target.files?.[0]) setImage(await fileToBase64(e.target.files[0]));
                    }} className="block w-full text-sm text-gray-400 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-brand-yellow file:text-brand-black hover:file:bg-yellow-300"/>
                    <div className="flex gap-2">
                        <Button variant={category === 'artistic' ? 'primary' : 'secondary'} onClick={() => setCategory('artistic')} className="flex-1 text-sm">{t.artistic}</Button>
                        <Button variant={category === 'photo' ? 'primary' : 'secondary'} onClick={() => setCategory('photo')} className="flex-1 text-sm">{t.photographic}</Button>
                    </div>
                    <label className="text-gray-400 text-sm">{t.select_effect}</label>
                    <Select value={effect} onChange={e => setEffect(e.target.value)}>
                        {(category === 'artistic' ? artisticEffects : photoEffects).map(eff => <option key={eff} value={eff}>{eff}</option>)}
                    </Select>
                    <Button onClick={handleProcess} disabled={loading || !image}>{t.apply_effect}</Button>
                </div>
            </Card>
            <Card title={t.result} className="flex justify-center items-center">
                {result ? (
                    <div className="text-center">
                        <img src={result} className="rounded shadow-lg mb-4 max-h-96" alt="Result"/>
                        <Button onClick={() => {
                            triggerDownload(result, `portrait-${Date.now()}.png`);
                            onSaveImage({ url: result, prompt: effect, tool: 'PhotoStudio' });
                        }}>{t.save}</Button>
                    </div>
                ) : <p className="text-gray-500">{t.preview}</p>}
            </Card>
        </div>
      </div>
    );
};

// 5. Educational Game (Revamped)
export const DesignGame: React.FC<ToolProps> = ({ apiKey, lang }) => {
    const t = translations[lang];
    const GAME_STORAGE_KEY = 'ay_design_game_state_v2';
    const COSTS = { FIFTY_FIFTY: 50, ASK_AI: 30, SKIP: 20 };

    const [gameState, setGameState] = useState<GameState>(() => {
        try {
            const saved = localStorage.getItem(GAME_STORAGE_KEY);
            const defaults: GameState = {
                level: 1, score: 100, correctCount: 0, wrongCount: 0, section: 1, view: 'DASHBOARD',
                lifelines: { fiftyFifty: 1, askAi: 1, skip: 1, timeFreeze: 1 },
                history: []
            };
            return saved ? { ...defaults, ...JSON.parse(saved) } : defaults;
        } catch (e) {
            return {
                level: 1, score: 100, correctCount: 0, wrongCount: 0, section: 1, view: 'DASHBOARD',
                lifelines: { fiftyFifty: 1, askAi: 1, skip: 1, timeFreeze: 1 },
                history: []
            };
        }
    });

    const [question, setQuestion] = useState<any>(null);
    const [loading, setLoading] = useState(false);
    const [feedback, setFeedback] = useState<'correct' | 'wrong' | null>(null);
    
    useEffect(() => { localStorage.setItem(GAME_STORAGE_KEY, JSON.stringify(gameState)); }, [gameState]);

    const fetchQuestion = async () => {
        setLoading(true);
        setFeedback(null);
        const sections = ['Multiple Choice Design Basics', 'True or False Design Rule', 'What is wrong with this scenario?', 'Color Theory', 'Famous Designers'];
        const currentTopic = sections[(gameState.section - 1) % sections.length];
        const prompt = `Generate a JSON trivia question for Graphic Designers. Topic: "${currentTopic}". Level: ${gameState.level}. Language: ${lang}. Format: { "text": "Question text", "options": ["A", "B", "C", "D"], "correctAnswer": "0-3 index", "explanation": "Brief explanation" }.`;
        try {
            const res = await GeminiService.generateText(prompt, GeminiModel.FLASH, "Output ONLY valid JSON.", apiKey);
            const cleanRes = res.replace(/```json|```/g, '').trim();
            setQuestion(JSON.parse(cleanRes));
        } catch (e) { console.error(e); }
        setLoading(false);
    };

    const handleAnswer = (idx: number) => {
        const correct = parseInt(question.correctAnswer);
        if (idx === correct) {
            setFeedback('correct');
            setGameState(prev => ({ 
                ...prev, 
                score: prev.score + 20, 
                correctCount: prev.correctCount + 1,
                history: [question.explanation, ...prev.history] 
            }));
        } else {
            setFeedback('wrong');
            setGameState(prev => ({ ...prev, score: Math.max(0, prev.score - 5), wrongCount: prev.wrongCount + 1 }));
        }
    };

    const handleNext = () => {
        setFeedback(null);
        setQuestion(null);
        if (gameState.section < 5) setGameState(prev => ({ ...prev, section: (prev.section + 1) as any }));
        else setGameState(prev => ({ ...prev, level: prev.level + 1, section: 1, view: 'MAP' }));
    };

    const buyLifeline = (type: 'FIFTY_FIFTY' | 'ASK_AI' | 'SKIP') => {
        const cost = COSTS[type];
        if (gameState.score < cost) return;
        setGameState(prev => ({ ...prev, score: prev.score - cost }));
        if (type === 'FIFTY_FIFTY') {
            const correct = parseInt(question.correctAnswer);
            let removed = 0;
            const newOptions = [...question.options];
            for(let i=0; i<4; i++) { if(i !== correct && removed < 2) { newOptions[i] = ""; removed++; } }
            setQuestion({...question, options: newOptions});
        }
        if (type === 'ASK_AI') alert(`AI Hint: ${question.explanation}`);
        if (type === 'SKIP') handleNext();
    };

    const Dashboard = () => (
        <div className="max-w-4xl mx-auto space-y-6 animate-fade-in">
             <ToolHeader title={t.dg_title} description={t.dg_desc} />
             <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <Card className="text-center bg-brand-light/30 border-brand-yellow/30">
                    <div className="text-3xl font-bold text-brand-yellow">{gameState.score}</div>
                    <div className="text-xs text-gray-400 uppercase tracking-wider">{t.total_score}</div>
                </Card>
                <Card className="text-center bg-brand-light/30 border-brand-yellow/30">
                    <div className="text-3xl font-bold text-white">{gameState.level}</div>
                    <div className="text-xs text-gray-400 uppercase tracking-wider">{t.current_level}</div>
                </Card>
                 <Card className="text-center bg-green-900/20 border-green-500/30">
                    <div className="text-3xl font-bold text-green-400">{gameState.correctCount}</div>
                    <div className="text-xs text-gray-400 uppercase tracking-wider">{t.correct_answers}</div>
                </Card>
                 <Card className="text-center bg-red-900/20 border-red-500/30">
                    <div className="text-3xl font-bold text-red-400">{gameState.wrongCount}</div>
                    <div className="text-xs text-gray-400 uppercase tracking-wider">{t.wrong_answers}</div>
                </Card>
             </div>
             <Button onClick={() => setGameState(p => ({...p, view: 'MAP'}))} className="w-full py-4 text-xl shadow-lg">
                {gameState.level > 1 || gameState.section > 1 ? t.continue_playing : t.start_playing}
             </Button>
             <Card title={t.knowledge_base}>
                 <div className="max-h-60 overflow-y-auto space-y-3">
                     {gameState.history.map((info, i) => <div key={i} className="bg-black/30 p-3 rounded border-l-4 border-brand-yellow text-sm text-gray-300">{info}</div>)}
                 </div>
             </Card>
        </div>
    );

    const GameMap = () => {
        const levels = Array.from({length: 10}, (_, i) => i + 1);
        return (
            <div className="max-w-2xl mx-auto text-center relative animate-fade-in">
                 <div className="absolute top-4 left-4 z-10"><Button variant="secondary" onClick={() => setGameState(p => ({...p, view: 'DASHBOARD'}))}>🏠</Button></div>
                 <h2 className="text-3xl font-bold text-brand-yellow mb-10">{t.map}</h2>
                 <div className="relative flex flex-col items-center gap-12 pb-20">
                     <div className="absolute top-0 bottom-0 w-1 bg-gray-800 rounded z-0"></div>
                     {levels.map(lvl => {
                         const status = lvl < gameState.level ? 'completed' : lvl === gameState.level ? 'current' : 'locked';
                         return (
                             <div key={lvl} className={`relative z-10 w-64 p-4 rounded-xl border-2 transition-all transform ${status === 'current' ? 'bg-brand-dark border-brand-yellow scale-110 shadow-xl' : 'bg-gray-900 border-gray-700 opacity-40'}`}>
                                 <div className="flex items-center justify-between">
                                     <span className={`text-xl font-bold ${status === 'current' ? 'text-brand-yellow' : 'text-gray-400'}`}>Level {lvl}</span>
                                     <span>{status === 'completed' ? '✅' : status === 'locked' ? '🔒' : '🏆'}</span>
                                 </div>
                                 {status === 'current' && <Button onClick={() => setGameState(p => ({...p, view: 'QUIZ'}))} className="mt-4 w-full text-sm">Enter</Button>}
                             </div>
                         );
                     })}
                 </div>
            </div>
        );
    };

    const QuizView = () => (
        <div className="max-w-2xl mx-auto animate-fade-in">
            <div className="flex justify-between items-center mb-6">
                <Button variant="secondary" onClick={() => setGameState(p => ({...p, view: 'MAP'}))}>{t.return_home}</Button>
                <div className="bg-brand-yellow text-black px-4 py-1 rounded-full font-bold">{gameState.score} {t.points}</div>
            </div>
            <div className="flex justify-between mb-8 relative">
                <div className="absolute top-1/2 left-0 w-full h-1 bg-gray-700 -z-10"></div>
                {[1, 2, 3, 4, 5].map(s => <div key={s} className={`w-8 h-8 rounded-full flex items-center justify-center font-bold transition-all ${s === gameState.section ? 'bg-brand-yellow text-black scale-125 shadow-lg' : s < gameState.section ? 'bg-green-500 text-white' : 'bg-gray-800 text-gray-500'}`}>{s}</div>)}
            </div>
            <Card className={`transition-all min-h-[300px] ${feedback === 'correct' ? 'border-green-500' : feedback === 'wrong' ? 'border-red-500' : ''}`}>
                {!question && !loading && <div className="text-center py-10"><Button onClick={fetchQuestion} className="px-8 py-4 text-xl">Load Question</Button></div>}
                {loading && <Loader />}
                {question && !loading && (
                    <div>
                        <h2 className="text-xl font-bold mb-6 text-center">{question.text}</h2>
                        <div className="grid grid-cols-1 gap-4">
                            {question.options.map((opt: string, i: number) => opt !== "" && (
                                <button key={i} onClick={() => !feedback && handleAnswer(i)} className={`p-4 rounded border text-right ${feedback === 'correct' && i === parseInt(question.correctAnswer) ? 'bg-green-600' : feedback === 'wrong' && i === parseInt(question.correctAnswer) ? 'bg-green-600' : 'bg-brand-light border-gray-700 hover:border-brand-yellow'}`}>{opt}</button>
                            ))}
                        </div>
                        {feedback && (
                            <div className="mt-6 flex flex-col items-center">
                                <div className={`p-4 rounded w-full mb-4 text-center ${feedback === 'correct' ? 'bg-green-900/50 text-green-200' : 'bg-red-900/50 text-red-200'}`}>{question.explanation}</div>
                                <Button onClick={handleNext} className="w-full py-3 text-lg">{t.next_question}</Button>
                            </div>
                        )}
                    </div>
                )}
            </Card>
             <div className="mt-8 grid grid-cols-3 gap-2">
                {['FIFTY_FIFTY', 'ASK_AI', 'SKIP'].map((type: any) => (
                    <button key={type} disabled={gameState.score < (COSTS as any)[type] || feedback !== null || !question} onClick={() => buyLifeline(type)} className="p-2 rounded bg-gray-800 border border-gray-600 hover:border-brand-yellow disabled:opacity-30 flex flex-col items-center">
                        <span className="font-bold text-sm">{type.replace('_', ' ')}</span>
                        <span className="text-xs text-brand-yellow">-(COSTS as any)[type] pts</span>
                    </button>
                ))}
            </div>
        </div>
    );

    return (
        <div>
            {gameState.view === 'DASHBOARD' && <Dashboard />}
            {gameState.view === 'MAP' && <GameMap />}
            {gameState.view === 'QUIZ' && <QuizView />}
        </div>
    );
};

// 6. Social Media Marketing
export const SocialMedia: React.FC<ToolProps> = ({ apiKey, lang }) => {
    const t = translations[lang];
    const [images, setImages] = useState<(string | null)[]>([null, null, null, null, null]);
    const [audience, setAudience] = useState('');
    const [goal, setGoal] = useState('');
    const [extra, setExtra] = useState('');
    const [report, setReport] = useState('');
    const [loading, setLoading] = useState(false);

    const handleFileChange = async (index: number, e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files?.[0]) {
            const b64 = await fileToBase64(e.target.files[0]);
            const newImages = [...images];
            newImages[index] = b64;
            setImages(newImages);
        }
    };

    const analyzePost = async () => {
        const activeImages = images.filter(img => img !== null) as string[];
        if (activeImages.length === 0) return;
        setLoading(true);
        
        const parts = [
            { text: `You are a world-class Social Media Marketing Expert. 
            Analyze these images as a single campaign/post.
            Target Audience: ${audience || 'General'}
            Post Goal: ${goal || 'Engagement'}
            Extra Context: ${extra || 'N/A'}
            Provide: Visual Analysis, Publishing Strategy, Professional Caption, Hashtags, and expert tactics.` }
        ];

        activeImages.forEach(img => {
            parts.push({ inlineData: { mimeType: 'image/jpeg', data: img.split(',')[1] } } as any);
        });

        try {
            const res = await GeminiService.analyzeImages(parts, apiKey);
            setReport(res);
        } catch (e) {
            setReport("Error generating report.");
        }
        setLoading(false);
    };

    return (
        <div className="max-w-6xl mx-auto">
            <ToolHeader title={t.sm_title} description={t.sm_desc} />
            <div className="grid lg:grid-cols-2 gap-8">
                <div className="space-y-6">
                    <Card title={t.sm_images_count}>
                        <div className="grid grid-cols-5 gap-2 mb-4">
                            {images.map((img, i) => (
                                <div key={i} className="relative aspect-square bg-brand-light border border-gray-700 rounded-lg flex items-center justify-center overflow-hidden">
                                    {img ? <img src={img} className="w-full h-full object-cover" /> : (
                                        <label className="cursor-pointer text-gray-500 hover:text-brand-yellow">
                                            <span className="text-2xl">+</span>
                                            <input type="file" accept="image/*" className="hidden" onChange={(e) => handleFileChange(i, e)} />
                                        </label>
                                    )}
                                </div>
                            ))}
                        </div>
                    </Card>
                    <Card title={lang === 'ar' ? "البيانات التسويقية" : "Marketing Data"}>
                        <div className="space-y-4">
                            <Input value={audience} onChange={e => setAudience(e.target.value)} placeholder={t.sm_audience} />
                            <Input value={goal} onChange={e => setGoal(e.target.value)} placeholder={t.sm_goal} />
                            <TextArea rows={4} value={extra} onChange={e => setExtra(e.target.value)} placeholder={t.sm_extra} />
                            <Button className="w-full" onClick={analyzePost} disabled={loading || images.every(img => img === null)}>{loading ? <Loader /> : t.analyze}</Button>
                        </div>
                    </Card>
                </div>
                <Card title={t.sm_strategy_report} className="h-full min-h-[500px] overflow-y-auto">
                    {report ? <div className="whitespace-pre-wrap text-sm">{report}</div> : <div className="flex items-center justify-center h-full opacity-30">📊</div>}
                </Card>
            </div>
        </div>
    );
};

// 7. Design Chat Bot (PRO VERSION)
interface ChatMessageWithImage {
    role: 'user' | 'model';
    text: string;
    image?: string;
}

interface Session {
    id: number;
    title: string;
    messages: ChatMessageWithImage[];
}

export const DesignChat: React.FC<ToolProps> = ({ apiKey, lang }) => {
    const t = translations[lang];
    const [sessions, setSessions] = useState<Session[]>([{id: 1, title: 'Chat 1', messages: []}]);
    const [currentSessionId, setCurrentSessionId] = useState(1);
    const [input, setInput] = useState('');
    const [attachedImage, setAttachedImage] = useState<string | null>(null);
    const [thinkingMode, setThinkingMode] = useState<'fast' | 'deep'>('fast');
    const [loading, setLoading] = useState(false);
    const chatEndRef = useRef<HTMLDivElement>(null);

    const currentSession = sessions.find(s => s.id === currentSessionId) || sessions[0];

    const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files?.[0]) {
            const b64 = await fileToBase64(e.target.files[0]);
            setAttachedImage(b64);
        }
    };

    const send = async () => {
        if (!input && !attachedImage) return;
        
        const userMsg: ChatMessageWithImage = { role: 'user', text: input, image: attachedImage || undefined };
        const updatedMsgs = [...currentSession.messages, userMsg];
        
        setSessions(prev => prev.map(s => s.id === currentSessionId ? {...s, messages: updatedMsgs} : s));
        const currentInput = input;
        const currentImg = attachedImage;
        
        setInput('');
        setAttachedImage(null);
        setLoading(true);

        try {
            const parts: any[] = [
                { text: `System: You are AI Yellow, an expert design consultant. Language: ${lang}. History: ${JSON.stringify(updatedMsgs.slice(-4))}. User Question: ${currentInput}` }
            ];
            if (currentImg) {
                parts.push({ inlineData: { mimeType: 'image/jpeg', data: currentImg.split(',')[1] } });
            }

            const model = thinkingMode === 'deep' ? GeminiModel.PRO : GeminiModel.FLASH;
            const config = thinkingMode === 'deep' ? { thinkingConfig: { thinkingBudget: 32768 } } : undefined;

            const ai = new (await import('@google/genai')).GoogleGenAI({ apiKey: apiKey || process.env.API_KEY || '' });
            const response = await ai.models.generateContent({
                model,
                contents: { parts },
                config
            });
            
            const botMsg: ChatMessageWithImage = { role: 'model', text: response.text || "..." };
            setSessions(prev => prev.map(s => s.id === currentSessionId ? {...s, messages: [...updatedMsgs, botMsg]} : s));
        } catch (e) {
            console.error(e);
        }
        setLoading(false);
    };

    useEffect(() => { chatEndRef.current?.scrollIntoView({ behavior: "smooth" }); }, [currentSession.messages]);

    return (
        <div className="max-w-6xl mx-auto h-[82vh] flex gap-4 animate-fade-in">
            {/* Sidebar */}
            <div className="w-1/4 bg-brand-dark border border-gray-800 rounded-2xl p-4 flex flex-col hidden md:flex shadow-xl">
                <Button onClick={() => {
                    const id = sessions.length + 1;
                    setSessions([...sessions, {id, title: `Chat ${id}`, messages: []}]);
                    setCurrentSessionId(id);
                }} className="mb-6 w-full py-3">{t.new_chat}</Button>
                <div className="flex-1 overflow-y-auto space-y-2 pr-2">
                    <h3 className="text-gray-500 text-xs uppercase mb-3 font-bold tracking-widest">{t.chat_history}</h3>
                    {sessions.map(s => (
                        <button key={s.id} onClick={() => setCurrentSessionId(s.id)} className={`w-full text-right p-3 rounded-xl text-sm transition-all ${currentSessionId === s.id ? 'bg-brand-yellow/10 border border-brand-yellow/30 text-brand-yellow' : 'text-gray-400 hover:bg-white/5'}`}>{s.title}</button>
                    ))}
                </div>
            </div>

            {/* Chat Area */}
            <div className="flex-1 flex flex-col relative">
                <ToolHeader title={t.chat_title} description={t.chat_desc} />
                
                {/* Chat Display */}
                <div className="flex-1 overflow-y-auto bg-brand-dark/50 border border-gray-800 rounded-2xl p-6 mb-4 shadow-inner">
                    {currentSession.messages.length === 0 && (
                        <div className="flex flex-col items-center justify-center h-full text-gray-600 opacity-40 space-y-4">
                            <span className="text-7xl">💬</span>
                            <p className="text-xl font-bold">AI Yellow Studio</p>
                        </div>
                    )}
                    {currentSession.messages.map((m, i) => (
                        <div key={i} className={`mb-6 flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                            <div className={`max-w-[85%] rounded-2xl overflow-hidden shadow-lg ${m.role === 'user' ? 'bg-brand-yellow text-black' : 'bg-gray-800 text-white border border-gray-700'}`}>
                                {m.image && <img src={m.image} className="w-full max-h-64 object-cover border-b border-black/10" alt="Uploaded" />}
                                <div className="p-4 whitespace-pre-wrap leading-relaxed">{m.text}</div>
                            </div>
                        </div>
                    ))}
                    {loading && <div className="text-brand-yellow text-sm animate-pulse mb-4 flex items-center gap-2"><span>•</span><span>•</span><span>•</span></div>}
                    <div ref={chatEndRef}></div>
                </div>

                {/* Input Area */}
                <Card className="p-3 bg-brand-dark border-brand-yellow/20 relative">
                    {attachedImage && (
                        <div className="absolute -top-24 left-4 bg-gray-900 border border-brand-yellow p-1 rounded-lg shadow-2xl animate-bounce-in">
                            <img src={attachedImage} className="w-20 h-20 object-cover rounded" alt="Preview" />
                            <button onClick={() => setAttachedImage(null)} className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs">✕</button>
                        </div>
                    )}
                    <div className="flex flex-col gap-3">
                        {/* Settings Row */}
                        <div className="flex items-center justify-between border-b border-gray-800 pb-2 mb-1">
                            <div className="flex items-center gap-3">
                                <span className="text-xs text-gray-500 font-bold uppercase">{t.chat_thinking_mode}</span>
                                <div className="flex bg-black/40 p-1 rounded-full border border-gray-800">
                                    <button onClick={() => setThinkingMode('fast')} className={`px-3 py-1 rounded-full text-xs transition-all ${thinkingMode === 'fast' ? 'bg-brand-yellow text-black font-bold' : 'text-gray-400'}`}>{t.chat_fast}</button>
                                    <button onClick={() => setThinkingMode('deep')} className={`px-3 py-1 rounded-full text-xs transition-all ${thinkingMode === 'deep' ? 'bg-brand-yellow text-black font-bold' : 'text-gray-400'}`}>{t.chat_deep}</button>
                                </div>
                            </div>
                            <label className="cursor-pointer text-xs text-brand-yellow flex items-center gap-1 hover:underline">
                                📎 {t.chat_upload}
                                <input type="file" accept="image/*" className="hidden" onChange={handleFile} />
                            </label>
                        </div>
                        {/* Interaction Row */}
                        <div className="flex gap-2">
                            <Input value={input} onChange={e => setInput(e.target.value)} onKeyDown={e => e.key === 'Enter' && send()} placeholder={t.chat_placeholder} />
                            <Button onClick={send} disabled={loading || (!input && !attachedImage)} className="px-6">Send</Button>
                        </div>
                    </div>
                </Card>
            </div>
        </div>
    );
};

// 8. Design Analyst
export const DesignAnalyst: React.FC<ToolProps> = ({ apiKey, lang }) => {
    const t = translations[lang];
    const [image, setImage] = useState<string | null>(null);
    const [critique, setCritique] = useState('');
    const [loading, setLoading] = useState(false);

    const handleAnalyze = async () => {
         if (!image) return;
        setLoading(true);
        const res = await GeminiService.analyzeImage("Critique this design in detail.", image.split(',')[1], apiKey);
        setCritique(res);
        setLoading(false);
    };

    return (
        <div className="max-w-4xl mx-auto">
            <ToolHeader title={t.da_title} description={t.da_desc} />
             <div className="grid md:grid-cols-2 gap-8">
                <Card title={t.upload_settings}>
                    <input type="file" accept="image/*" onChange={async (e) => {
                            if (e.target.files?.[0]) setImage(await fileToBase64(e.target.files[0]));
                        }} className="mb-4 block w-full text-sm text-gray-400 file:bg-brand-yellow"/>
                    {image && <img src={image} className="w-full rounded" alt="Design" />}
                    <Button onClick={handleAnalyze} disabled={!image || loading} className="mt-4 w-full">{loading ? <Loader/> : t.analyze}</Button>
                </Card>
                <Card title="Critique"><div className="whitespace-pre-wrap">{critique || '...'}</div></Card>
             </div>
        </div>
    );
};

// 9. Gallery
export const Gallery: React.FC<ToolProps> = ({lang}) => {
    const t = translations[lang];
    const [items, setItems] = useState<GalleryItem[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        StorageService.fetchGallery().then(data => { setItems(data); setLoading(false); });
    }, []);

    return (
        <div className="max-w-6xl mx-auto">
             <ToolHeader title={t.gallery_title} description={t.gallery_desc} />
             {loading ? <Loader /> : (
                 <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                     {items.map((item, i) => (
                         <div key={i} className="relative group overflow-hidden rounded-lg border border-gray-800">
                             <img src={item.url} alt="Gallery" className="w-full h-48 object-cover group-hover:scale-110 transition-transform" />
                             <div className="absolute inset-0 bg-black/70 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col justify-end p-2">
                                 <p className="text-xs text-yellow-400 font-bold">{item.tool}</p>
                                 <a href="#" onClick={(e) => { e.preventDefault(); triggerDownload(item.url, `studio-${i}.png`); }} className="mt-2 text-center bg-brand-yellow text-black text-xs py-1 rounded">Download</a>
                             </div>
                         </div>
                     ))}
                 </div>
             )}
        </div>
    );
};