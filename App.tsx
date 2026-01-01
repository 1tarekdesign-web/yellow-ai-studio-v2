import React, { useState, useEffect } from 'react';
import { ToolType, GalleryItem, AppSettings } from './types';
import { StorageService } from './services';
import { PromptEngineer, ImageGenerator, ProductStudio, ProPhotoStudio, DesignGame, SocialMedia, DesignChat, DesignAnalyst, Gallery } from './tools';
import { Button, Input } from './components';

const App = () => {
  const [currentTool, setCurrentTool] = useState<ToolType>(ToolType.PROMPT_ENGINEER);
  const [isSidebarOpen, setSidebarOpen] = useState(true);
  const [settings, setSettings] = useState<AppSettings>({ lang: 'ar', theme: 'dark', customApiKey: '' });

  useEffect(() => {
    const stored = localStorage.getItem('ay_api_key');
    if (stored) setSettings(p => ({ ...p, customApiKey: stored }));
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.remove('dark', 'light');
    root.classList.add(settings.theme);
    
    if (settings.theme === 'dark') {
       document.body.classList.add('dark');
    } else {
       document.body.classList.remove('dark');
    }
  }, [settings.theme]);

  useEffect(() => {
    document.documentElement.dir = settings.lang === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.lang = settings.lang;
  }, [settings.lang]);

  const saveApiKey = (key: string) => {
    setSettings(p => ({ ...p, customApiKey: key }));
    localStorage.setItem('ay_api_key', key);
  };

  const handleSaveImage = (item: GalleryItem) => {
      StorageService.saveToGallery(item);
  };

  const menuItems = [
    { id: ToolType.PROMPT_ENGINEER, icon: '✏️', label: settings.lang === 'ar' ? 'مهندس الأوامر' : 'Prompt Engineer' },
    { id: ToolType.IMAGE_GENERATOR, icon: '🎨', label: settings.lang === 'ar' ? 'توليد الصور' : 'Image Gen' },
    { id: ToolType.PRODUCT_STUDIO, icon: '🛍️', label: settings.lang === 'ar' ? 'استوديو المنتجات' : 'Product Studio' },
    { id: ToolType.PRO_PHOTO_STUDIO, icon: '📸', label: settings.lang === 'ar' ? 'استوديو الصور' : 'Photo Studio' },
    { id: ToolType.GAME, icon: '🎮', label: settings.lang === 'ar' ? 'تحدي المصممين' : 'Design Game' },
    { id: ToolType.SOCIAL_MEDIA, icon: '📢', label: settings.lang === 'ar' ? 'مسوق السوشيال' : 'Social Media' },
    { id: ToolType.CHAT, icon: '💬', label: settings.lang === 'ar' ? 'مستشار التصميم' : 'Design Chat' },
    { id: ToolType.DESIGN_ANALYST, icon: '🧐', label: settings.lang === 'ar' ? 'محلل التصميم' : 'Design Analyst' },
    { id: ToolType.GALLERY, icon: '🖼️', label: settings.lang === 'ar' ? 'المعرض' : 'Gallery' },
    { id: ToolType.SETTINGS, icon: '⚙️', label: settings.lang === 'ar' ? 'الإعدادات' : 'Settings' },
  ];

  const commonProps = { apiKey: settings.customApiKey, lang: settings.lang, onSaveImage: handleSaveImage };

  return (
    <div className={`flex h-screen bg-gray-100 dark:bg-black text-gray-900 dark:text-white overflow-hidden transition-colors duration-300`}>
      
      {/* Sidebar */}
      <div className={`${isSidebarOpen ? 'w-64' : 'w-20'} bg-white dark:bg-brand-dark border-e border-gray-300 dark:border-gray-800 transition-all duration-300 flex flex-col z-10 shadow-2xl`}>
        {/* Logo Section */}
        <div className="p-4 flex items-center justify-between border-b border-gray-300 dark:border-gray-800">
           {isSidebarOpen ? (
             <div className="flex items-center gap-3">
               <div className="w-8 h-8 bg-brand-yellow rounded-lg shadow-[0_0_20px_#FFD700] animate-glow"></div>
               <span className="font-bold text-white text-lg tracking-tight">AI Yellow</span>
             </div>
           ) : (
             <div className="w-8 h-8 bg-brand-yellow rounded-lg shadow-[0_0_20px_#FFD700] animate-glow mx-auto"></div>
           )}
           {isSidebarOpen && (
             <button onClick={() => setSidebarOpen(false)} className="p-2 text-gray-500 dark:text-gray-400 hover:text-brand-yellow">
                {settings.lang === 'ar' ? '◀' : '◀'}
             </button>
           )}
           {!isSidebarOpen && (
             <button onClick={() => setSidebarOpen(true)} className="absolute top-4 left-0 right-0 h-12 w-full opacity-0 z-20 cursor-pointer"></button>
           )}
        </div>

        {/* Menu Items */}
        <div className="flex-1 overflow-y-auto py-4 space-y-1">
            {menuItems.map(item => (
                <button 
                  key={item.id}
                  onClick={() => setCurrentTool(item.id)}
                  className={`w-full flex items-center px-4 py-3 transition-colors ${
                      currentTool === item.id 
                      ? 'bg-brand-yellow text-black font-bold shadow-md' 
                      : 'text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-800'
                  }`}
                >
                    <span className="text-2xl">{item.icon}</span>
                    {isSidebarOpen && <span className="mx-3">{item.label}</span>}
                </button>
            ))}
        </div>

        {/* Designer Signature Footer */}
        <div className="p-4 border-t border-gray-300 dark:border-gray-800 bg-black/10">
            {isSidebarOpen ? (
                <div className="text-center">
                    <p className="text-[10px] text-gray-500 uppercase tracking-tighter mb-1">
                        {settings.lang === 'ar' ? 'تصميم وتطوير' : 'Designed & Developed by'}
                    </p>
                    <p className="text-sm font-bold text-brand-yellow drop-shadow-sm">Tarek Swied</p>
                </div>
            ) : (
                <div className="text-center font-bold text-brand-yellow text-xs animate-pulse">TS</div>
            )}
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden relative">
          <main className="flex-1 overflow-y-auto p-4 md:p-8 relative">
              <div className="absolute top-0 right-0 w-96 h-96 bg-yellow-500/10 rounded-full blur-[100px] pointer-events-none -z-10 dark:opacity-100 opacity-0"></div>
              
              <div style={{ display: currentTool === ToolType.PROMPT_ENGINEER ? 'block' : 'none' }}>
                <PromptEngineer {...commonProps} />
              </div>

              <div style={{ display: currentTool === ToolType.IMAGE_GENERATOR ? 'block' : 'none' }}>
                <ImageGenerator {...commonProps} />
              </div>

              <div style={{ display: currentTool === ToolType.PRODUCT_STUDIO ? 'block' : 'none' }}>
                <ProductStudio {...commonProps} />
              </div>

              <div style={{ display: currentTool === ToolType.PRO_PHOTO_STUDIO ? 'block' : 'none' }}>
                <ProPhotoStudio {...commonProps} />
              </div>

              <div style={{ display: currentTool === ToolType.GAME ? 'block' : 'none' }}>
                <DesignGame {...commonProps} />
              </div>

              <div style={{ display: currentTool === ToolType.SOCIAL_MEDIA ? 'block' : 'none' }}>
                <SocialMedia {...commonProps} />
              </div>

              <div style={{ display: currentTool === ToolType.CHAT ? 'block' : 'none' }}>
                <DesignChat {...commonProps} />
              </div>

              <div style={{ display: currentTool === ToolType.DESIGN_ANALYST ? 'block' : 'none' }}>
                <DesignAnalyst {...commonProps} />
              </div>

              {currentTool === ToolType.GALLERY && (
                 <Gallery {...commonProps} />
              )}

              {currentTool === ToolType.SETTINGS && (
                 <div className="max-w-xl mx-auto animate-fade-in">
                    <h1 className="text-3xl font-bold mb-8 text-brand-yellow">{settings.lang === 'ar' ? 'الإعدادات' : 'Settings'}</h1>
                    <div className="bg-brand-dark p-6 rounded-lg space-y-6 shadow-xl border border-gray-800">
                        <div>
                            <label className="block mb-2 text-gray-400">{settings.lang === 'ar' ? 'مفتاح API' : 'API Key'}</label>
                            <Input value={settings.customApiKey} onChange={e => saveApiKey(e.target.value)} placeholder="..." />
                        </div>
                        <div>
                            <label className="block mb-2 text-gray-400">{settings.lang === 'ar' ? 'اللغة' : 'Language'}</label>
                            <div className="flex gap-2">
                                <Button variant={settings.lang === 'ar' ? 'primary' : 'secondary'} onClick={() => setSettings(p => ({...p, lang: 'ar'}))}>العربية</Button>
                                <Button variant={settings.lang === 'en' ? 'primary' : 'secondary'} onClick={() => setSettings(p => ({...p, lang: 'en'}))}>English</Button>
                            </div>
                        </div>
                        <div>
                            <label className="block mb-2 text-gray-400">{settings.lang === 'ar' ? 'المظهر' : 'Theme'}</label>
                            <div className="flex gap-2">
                                <Button variant={settings.theme === 'dark' ? 'primary' : 'secondary'} onClick={() => setSettings(p => ({...p, theme: 'dark'}))}>{settings.lang === 'ar' ? 'داكن' : 'Dark'}</Button>
                                <Button variant={settings.theme === 'light' ? 'primary' : 'secondary'} onClick={() => setSettings(p => ({...p, theme: 'light'}))}>{settings.lang === 'ar' ? 'فاتح' : 'Light'}</Button>
                            </div>
                        </div>
                    </div>
                </div>
              )}
          </main>
      </div>
    </div>
  );
};

export default App;