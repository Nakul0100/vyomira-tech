import { useState } from 'react';
import { Palette, Type, Save, RotateCcw } from 'lucide-react';
import Header from '../components/layout/Header';
import Button from '../components/ui/Button';
import { useTheme } from '../contexts/ThemeContext';

export default function SettingsPage() {
  const { theme, updateTheme } = useTheme();
  const [localTheme, setLocalTheme] = useState({
    primaryColor: theme.primaryColor,
    secondaryColor: theme.secondaryColor,
    fontFamily: theme.fontFamily,
    appName: theme.appName,
  });
  const [saved, setSaved] = useState(false);

  const handleSave = () => {
    updateTheme(localTheme);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const handleReset = () => {
    const defaults = {
      primaryColor: '#3b82f6',
      secondaryColor: '#8b5cf6',
      fontFamily: 'Inter, system-ui, sans-serif',
      appName: 'Vyomira Tech',
    };
    setLocalTheme(defaults);
    updateTheme(defaults);
  };

  const presetThemes = [
    { name: 'Blue (Default)', primary: '#3b82f6', secondary: '#8b5cf6' },
    { name: 'Emerald', primary: '#10b981', secondary: '#06b6d4' },
    { name: 'Rose', primary: '#f43f5e', secondary: '#ec4899' },
    { name: 'Amber', primary: '#f59e0b', secondary: '#ef4444' },
    { name: 'Indigo', primary: '#6366f1', secondary: '#8b5cf6' },
    { name: 'Teal', primary: '#14b8a6', secondary: '#06b6d4' },
  ];

  return (
    <div>
      <Header title="Settings" />
      <div className="p-6">
        <div className="mx-auto max-w-3xl space-y-6">
          {/* Theme Settings */}
          <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
            <div className="flex items-center gap-3 mb-6">
              <Palette className="h-5 w-5 text-primary-600" />
              <h2 className="text-lg font-semibold text-gray-900">Theme Customization</h2>
            </div>

            <div className="space-y-6">
              {/* App Name */}
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">Application Name</label>
                <input
                  type="text"
                  value={localTheme.appName}
                  onChange={(e) => setLocalTheme((p) => ({ ...p, appName: e.target.value }))}
                  className="w-full max-w-sm rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500"
                />
              </div>

              {/* Color Pickers */}
              <div className="grid grid-cols-2 gap-6">
                <div>
                  <label className="mb-1 block text-sm font-medium text-gray-700">Primary Color</label>
                  <div className="flex items-center gap-3">
                    <input
                      type="color"
                      value={localTheme.primaryColor}
                      onChange={(e) => setLocalTheme((p) => ({ ...p, primaryColor: e.target.value }))}
                      className="h-10 w-16 cursor-pointer rounded border border-gray-300"
                    />
                    <input
                      type="text"
                      value={localTheme.primaryColor}
                      onChange={(e) => setLocalTheme((p) => ({ ...p, primaryColor: e.target.value }))}
                      className="w-28 rounded-lg border border-gray-300 px-3 py-2 text-sm font-mono"
                    />
                  </div>
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium text-gray-700">Secondary Color</label>
                  <div className="flex items-center gap-3">
                    <input
                      type="color"
                      value={localTheme.secondaryColor}
                      onChange={(e) => setLocalTheme((p) => ({ ...p, secondaryColor: e.target.value }))}
                      className="h-10 w-16 cursor-pointer rounded border border-gray-300"
                    />
                    <input
                      type="text"
                      value={localTheme.secondaryColor}
                      onChange={(e) => setLocalTheme((p) => ({ ...p, secondaryColor: e.target.value }))}
                      className="w-28 rounded-lg border border-gray-300 px-3 py-2 text-sm font-mono"
                    />
                  </div>
                </div>
              </div>

              {/* Font */}
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  <Type className="mr-1 inline h-4 w-4" />
                  Font Family
                </label>
                <select
                  value={localTheme.fontFamily}
                  onChange={(e) => setLocalTheme((p) => ({ ...p, fontFamily: e.target.value }))}
                  className="w-full max-w-sm rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500"
                >
                  <option value="Inter, system-ui, sans-serif">Inter</option>
                  <option value="system-ui, sans-serif">System UI</option>
                  <option value="Georgia, serif">Georgia</option>
                  <option value="ui-monospace, monospace">Monospace</option>
                </select>
              </div>

              {/* Preset Themes */}
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">Quick Presets</label>
                <div className="flex flex-wrap gap-2">
                  {presetThemes.map((preset) => (
                    <button
                      key={preset.name}
                      onClick={() =>
                        setLocalTheme((p) => ({
                          ...p,
                          primaryColor: preset.primary,
                          secondaryColor: preset.secondary,
                        }))
                      }
                      className="flex items-center gap-2 rounded-lg border border-gray-200 px-3 py-2 text-sm hover:bg-gray-50 transition-colors"
                    >
                      <div className="flex gap-1">
                        <div className="h-4 w-4 rounded-full" style={{ backgroundColor: preset.primary }} />
                        <div className="h-4 w-4 rounded-full" style={{ backgroundColor: preset.secondary }} />
                      </div>
                      {preset.name}
                    </button>
                  ))}
                </div>
              </div>

              {/* Preview */}
              <div className="rounded-lg border border-gray-200 p-4">
                <h4 className="mb-3 text-sm font-medium text-gray-700">Preview</h4>
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg text-white text-sm font-bold" style={{ backgroundColor: localTheme.primaryColor }}>
                    V
                  </div>
                  <span className="text-lg font-semibold" style={{ fontFamily: localTheme.fontFamily }}>
                    {localTheme.appName}
                  </span>
                </div>
                <div className="mt-3 flex gap-2">
                  <button className="rounded-lg px-4 py-2 text-sm font-medium text-white" style={{ backgroundColor: localTheme.primaryColor }}>
                    Primary Button
                  </button>
                  <button className="rounded-lg px-4 py-2 text-sm font-medium text-white" style={{ backgroundColor: localTheme.secondaryColor }}>
                    Secondary Button
                  </button>
                </div>
              </div>

              {/* Actions */}
              <div className="flex items-center gap-3 border-t border-gray-200 pt-4">
                <Button onClick={handleSave}>
                  <Save className="mr-2 h-4 w-4" />
                  {saved ? 'Saved!' : 'Save Changes'}
                </Button>
                <Button variant="outline" onClick={handleReset}>
                  <RotateCcw className="mr-2 h-4 w-4" />
                  Reset to Default
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
