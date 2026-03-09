import React, { createContext, useContext, useState, useEffect } from 'react';

interface ThemeConfig {
  primaryColor: string;
  secondaryColor: string;
  fontFamily: string;
  logo: string;
  appName: string;
}

const defaultTheme: ThemeConfig = {
  primaryColor: '#3b82f6',
  secondaryColor: '#8b5cf6',
  fontFamily: 'Inter, system-ui, sans-serif',
  logo: '/vite.svg',
  appName: 'Vyomira Tech',
};

interface ThemeContextType {
  theme: ThemeConfig;
  updateTheme: (updates: Partial<ThemeConfig>) => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setTheme] = useState<ThemeConfig>(() => {
    const stored = localStorage.getItem('vyomira-theme');
    return stored ? { ...defaultTheme, ...JSON.parse(stored) } : defaultTheme;
  });

  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty('--font-family', theme.fontFamily);
    // Apply primary color shades
    root.style.setProperty('--color-primary-500', theme.primaryColor);
    root.style.setProperty('--color-secondary-500', theme.secondaryColor);
  }, [theme]);

  const updateTheme = (updates: Partial<ThemeConfig>) => {
    const newTheme = { ...theme, ...updates };
    setTheme(newTheme);
    localStorage.setItem('vyomira-theme', JSON.stringify(newTheme));
  };

  return (
    <ThemeContext.Provider value={{ theme, updateTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (context === undefined) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
}
