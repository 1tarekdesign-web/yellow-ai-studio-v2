import React from 'react';

export const Button: React.FC<React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'primary' | 'secondary' | 'danger' }> = ({ children, variant = 'primary', className = '', ...props }) => {
  const baseClass = "px-4 py-2 rounded-lg font-bold transition-all duration-300 flex items-center justify-center gap-2";
  const variants = {
    primary: "bg-brand-yellow text-brand-black hover:bg-yellow-300 shadow-[0_0_10px_rgba(255,215,0,0.3)]",
    secondary: "bg-brand-light text-white border border-gray-600 hover:border-brand-yellow hover:text-brand-yellow",
    danger: "bg-red-500 text-white hover:bg-red-600"
  };

  return (
    <button className={`${baseClass} ${variants[variant]} ${className} disabled:opacity-50 disabled:cursor-not-allowed`} {...props}>
      {children}
    </button>
  );
};

export const Input: React.FC<React.InputHTMLAttributes<HTMLInputElement>> = (props) => (
  <input 
    className="w-full bg-brand-dark border border-gray-700 rounded-lg p-3 text-white focus:outline-none focus:border-brand-yellow focus:ring-1 focus:ring-brand-yellow transition-colors placeholder-gray-500"
    {...props}
  />
);

export const TextArea: React.FC<React.TextareaHTMLAttributes<HTMLTextAreaElement>> = (props) => (
  <textarea 
    className="w-full bg-brand-dark border border-gray-700 rounded-lg p-3 text-white focus:outline-none focus:border-brand-yellow focus:ring-1 focus:ring-brand-yellow transition-colors placeholder-gray-500"
    {...props}
  />
);

export const Select: React.FC<React.SelectHTMLAttributes<HTMLSelectElement>> = (props) => (
  <div className="relative">
    <select 
      className="w-full appearance-none bg-brand-dark border border-gray-700 rounded-lg p-3 text-white focus:outline-none focus:border-brand-yellow focus:ring-1 focus:ring-brand-yellow transition-colors cursor-pointer"
      {...props}
    >
      {props.children}
    </select>
    <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center px-2 text-gray-400">
      <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z"/></svg>
    </div>
  </div>
);

export const Card: React.FC<{ children: React.ReactNode; className?: string; title?: string }> = ({ children, className = '', title }) => (
  <div className={`bg-brand-dark border border-gray-800 rounded-xl p-6 shadow-lg hover:border-brand-yellow/30 transition-colors ${className}`}>
    {title && <h3 className="text-xl font-bold text-brand-yellow mb-4 border-b border-gray-800 pb-2">{title}</h3>}
    {children}
  </div>
);

export const Loader = () => (
  <div className="flex justify-center items-center p-4">
    <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-brand-yellow"></div>
  </div>
);

export const ToolHeader: React.FC<{ title: string; description: string }> = ({ title, description }) => (
  <div className="mb-8">
    <h1 className="text-3xl font-bold text-white mb-2 flex items-center gap-3">
      <span className="w-3 h-8 bg-brand-yellow rounded-full shadow-[0_0_10px_#FFD700]"></span>
      {title}
    </h1>
    <p className="text-gray-400">{description}</p>
  </div>
);

export const ProgressModal: React.FC<{ progress: number; visible: boolean; text?: string }> = ({ progress, visible, text = "Processing..." }) => {
  if (!visible) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm animate-fade-in">
      <div className="bg-brand-dark border border-brand-yellow p-8 rounded-2xl w-full max-w-md text-center shadow-[0_0_50px_rgba(255,215,0,0.2)]">
        <h2 className="text-2xl font-bold text-brand-yellow mb-6 animate-pulse">{text}</h2>
        <div className="w-full bg-gray-800 rounded-full h-4 mb-4 overflow-hidden border border-gray-700">
          <div 
            className="bg-brand-yellow h-4 rounded-full transition-all duration-300 ease-out shadow-[0_0_10px_#FFD700]"
            style={{ width: `${progress}%` }}
          ></div>
        </div>
        <p className="text-white font-mono text-xl">{Math.round(progress)}%</p>
      </div>
    </div>
  );
};

export const triggerDownload = (base64Data: string, filename: string) => {
  const link = document.createElement('a');
  link.href = base64Data;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};

// Helper for file to base64
export const fileToBase64 = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = error => reject(error);
  });
};