import React, { createContext, useContext, useEffect, useState } from 'react';

const ThemeContext = createContext();

export const ThemeProvider = ({ children }) => {
  const [theme, setTheme] = useState(() => {
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme) return savedTheme;
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  });

  const [accentColor, setAccentColor] = useState(() => {
    return localStorage.getItem('accentColor') || '#14B8A6';
  });

  const [fontFamily, setFontFamily] = useState(() => {
    return localStorage.getItem('fontFamily') || 'Inter';
  });

  const [animationIntensity, setAnimationIntensity] = useState(() => {
    return parseInt(localStorage.getItem('animationIntensity')) || 80;
  });

  const [fontSize, setFontSize] = useState(() => {
    return parseInt(localStorage.getItem('fontSize')) || 16;
  });

  const [glassmorphism, setGlassmorphism] = useState(() => {
    const saved = localStorage.getItem('glassmorphism');
    return saved !== null ? JSON.parse(saved) : true;
  });

  useEffect(() => {
    const root = window.document.documentElement;
    root.classList.remove('light', 'dark');

    if (theme === 'system') {
      const systemTheme = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
      root.classList.add(systemTheme);
    } else {
      root.classList.add(theme);
    }

    localStorage.setItem('theme', theme);
  }, [theme]);

  const hexToRgb = (hex) => {
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    return result ?
      `${parseInt(result[1], 16)}, ${parseInt(result[2], 16)}, ${parseInt(result[3], 16)}`
      : '20, 184, 166';
  };

  useEffect(() => {
    const root = window.document.documentElement;
    root.style.setProperty('--primary-color', accentColor);
    root.style.setProperty('--primary-color-rgb', hexToRgb(accentColor));
    localStorage.setItem('accentColor', accentColor);
  }, [accentColor]);

  useEffect(() => {
    const root = window.document.documentElement;
    root.style.setProperty('--font-family', fontFamily);
    localStorage.setItem('fontFamily', fontFamily);
  }, [fontFamily]);

  useEffect(() => {
    const root = window.document.documentElement;
    root.style.setProperty('--font-size', `${fontSize}px`);
    localStorage.setItem('fontSize', fontSize);
  }, [fontSize]);

  useEffect(() => {
    const root = window.document.documentElement;
    root.style.setProperty('--animation-duration', `${(100 - animationIntensity) / 100}s`);
    localStorage.setItem('animationIntensity', animationIntensity);
  }, [animationIntensity]);

  useEffect(() => {
    const root = window.document.documentElement;
    root.style.setProperty('--glass-opacity', glassmorphism ? '0.7' : '1');
    localStorage.setItem('glassmorphism', JSON.stringify(glassmorphism));
  }, [glassmorphism]);

  const toggleTheme = () => {
    setTheme(prev => (prev === 'light' ? 'dark' : 'light'));
  };

  return (
    <ThemeContext.Provider value={{ 
      theme, 
      setTheme, 
      toggleTheme,
      accentColor,
      setAccentColor,
      fontFamily,
      setFontFamily,
      fontSize,
      setFontSize,
      animationIntensity,
      setAnimationIntensity,
      glassmorphism,
      setGlassmorphism
    }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (context === undefined) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};
