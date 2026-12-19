import { useState } from 'react';
import {
  Cloud,
  CloudRain,
  CloudSun,
  MapPin,
  RefreshCw,
  Search,
  Sun,
  Wind,
  Droplets,
  X,
} from 'lucide-react';
import type { CitySearchResult, Language, WeatherData } from '../types/news';
import { UI_TEXT } from '../utils/i18n';

interface WeatherStripProps {
  weather: WeatherData | null;
  loading: boolean;
  error: string | null;
  language: Language;
  onRefresh: () => void;
  onSelectCity: (city: { name: string; latitude: number; longitude: number; country?: string }) => void;
  onRequestLocation: () => void;
}

function WeatherGlyph({ code, className }: { code: number; className?: string }) {
  if (code === 0) return <Sun className={className} strokeWidth={1.6} aria-hidden="true" />;
  if (code === 1 || code === 2) return <CloudSun className={className} strokeWidth={1.6} aria-hidden="true" />;
  if (code >= 51 && code <= 99) return <CloudRain className={className} strokeWidth={1.6} aria-hidden="true" />;
  return <Cloud className={className} strokeWidth={1.6} aria-hidden="true" />;
}

export function WeatherStrip({
  weather,
  loading,
  error,
  language,
  onRefresh,
  onSelectCity,
  onRequestLocation,
}: WeatherStripProps) {
  const t = UI_TEXT[language];
  const [cityPickerOpen, setCityPickerOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [searching, setSearching] = useState(false);
  const [results, setResults] = useState<CitySearchResult[]>([]);
  const [searchError, setSearchError] = useState<string | null>(null);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim().length < 2) return;
    setSearching(true);
    setSearchError(null);
    try {
      const resp = await fetch(`/api/weather/search?q=${encodeURIComponent(query.trim())}`);
      if (!resp.ok) throw new Error('City lookup failed');
      const json = (await resp.json()) as { results?: CitySearchResult[] };
      setResults(json.results || []);
      if (!json.results?.length) {
        setSearchError(language === 'hi' ? 'कोई शहर नहीं मिला।' : 'No cities found.');
      }
    } catch {
      setSearchError(
        language === 'hi' ? 'शहर खोज सेवा अभी उपलब्ध नहीं है।' : 'City lookup temporarily unavailable.'
      );
    } finally {
      setSearching(false);
    }
  };

  return (
    <section
      aria-label={t.weatherTitle}
      className="editorial-card rounded-[22px] overflow-hidden"
    >
      <div className="px-4 py-3 sm:px-5 sm:py-3.5 flex flex-col gap-2.5 xl:flex-row xl:items-center xl:justify-between">
        {/* Current conditions */}
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
          {loading && !weather ? (
            <div className="text-sm text-[#6B7280] dark:text-[#9CA3AF]">
              {language === 'hi' ? 'मौसम डेटा लोड हो रहा है…' : 'Loading live weather…'}
            </div>
          ) : error && !weather ? (
            <div className="text-sm text-[#B91C1C] dark:text-[#FCA5A5]">{error}</div>
          ) : weather ? (
            <>
              <div className="flex items-center gap-2.5">
                <WeatherGlyph
                  code={weather.weatherCode}
                  className="h-7 w-7 text-[#1E3A8A] dark:text-[#60A5FA]"
                />
                <div className="flex items-baseline gap-2">
                  <span className="font-serif text-[26px] sm:text-3xl font-semibold tabular-nums text-[#111827] dark:text-[#F3F4F6]">
                    {weather.temperature}°C
                  </span>
                  <div className="leading-tight">
                    <p className="text-xs sm:text-sm font-semibold text-[#111827] dark:text-[#F3F4F6]">
                      {weather.city}
                    </p>
                    <p className="text-[11px] sm:text-xs text-[#6B7280] dark:text-[#9CA3AF]">
                      {language === 'hi' ? weather.conditionHi : weather.condition}
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] sm:text-xs text-[#6B7280] dark:text-[#9CA3AF] tabular-nums">
                <span className="inline-flex items-center gap-1 whitespace-nowrap">
                  <Droplets className="h-3.5 w-3.5" aria-hidden="true" />
                  {t.humidity} {weather.humidity}%
                </span>
                <span className="inline-flex items-center gap-1 whitespace-nowrap">
                  <Wind className="h-3.5 w-3.5" aria-hidden="true" />
                  {t.wind} {weather.windSpeed} km/h
                </span>
                <span className="hidden sm:inline whitespace-nowrap">
                  {t.feelsLike} {weather.feelsLike}°C
                </span>
                {weather.dataMode === 'cached' && (
                  <span className="whitespace-nowrap">{t.cachedLabel}</span>
                )}
              </div>
            </>
          ) : null}
        </div>

        {/* 5-day compact forecast + actions */}
        <div className="flex flex-wrap lg:flex-nowrap items-center gap-3 lg:justify-end shrink-0">
          {weather && weather.forecast.length > 0 && (
            <div className="hidden sm:flex items-center gap-3.5 xl:border-r editorial-rule xl:pr-4 shrink-0">
              {weather.forecast.slice(0, 4).map((day) => {
                const label = new Date(`${day.date}T12:00:00`).toLocaleDateString(
                  language === 'hi' ? 'hi-IN' : 'en-IN',
                  { weekday: 'short' }
                );
                return (
                  <div key={day.date} className="text-center leading-tight whitespace-nowrap">
                    <div className="text-[11px] text-[#5C5850] dark:text-[#A8A39A]">{label}</div>
                    <div className="mt-0.5 text-xs font-medium tabular-nums text-[#181715] dark:text-[#F3F1EC]">
                      {day.tempMax}° <span className="text-[#787268] dark:text-[#8E897F]">{day.tempMin}°</span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setCityPickerOpen((v) => !v)}
              className="inline-flex h-9 items-center gap-1.5 rounded-full border border-[#DDE1E7] bg-[#F8F9FB] px-3 text-xs font-medium text-[#111827] transition-colors hover:bg-[#ECEFF3] dark:border-[#2E323A] dark:bg-[#22252B] dark:text-[#F3F4F6] dark:hover:bg-[#2B2F37] whitespace-nowrap"
            >
              <Search className="h-3.5 w-3.5" aria-hidden="true" />
              {t.changeCity}
            </button>
            <button
              type="button"
              onClick={onRequestLocation}
              aria-label={t.useLocation}
              title={t.useLocation}
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#DDE1E7] bg-[#F8F9FB] text-[#111827] transition-colors hover:bg-[#ECEFF3] dark:border-[#2E323A] dark:bg-[#22252B] dark:text-[#F3F4F6] dark:hover:bg-[#2B2F37]"
            >
              <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={onRefresh}
              aria-label="Refresh weather"
              title="Refresh weather"
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#DDE1E7] bg-[#F8F9FB] text-[#111827] transition-colors hover:bg-[#ECEFF3] dark:border-[#2E323A] dark:bg-[#22252B] dark:text-[#F3F4F6] dark:hover:bg-[#2B2F37]"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`}
                aria-hidden="true"
              />
            </button>
          </div>
        </div>
      </div>

      {/* Inline manual city search drawer */}
      {cityPickerOpen && (
        <div className="border-t editorial-rule bg-black/[0.025] px-4 py-4 sm:px-6 dark:bg-white/[0.03]">
          <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-2 max-w-lg">
            <label htmlFor="weather-city-search" className="sr-only">
              {t.changeCity}
            </label>
            <input
              id="weather-city-search"
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={language === 'hi' ? 'शहर का नाम लिखें (जैसे Mumbai, Jaipur)…' : 'Enter city name (e.g. Mumbai, Bengaluru)…'}
              className="min-h-[42px] flex-1 rounded-xl border editorial-rule bg-white/85 px-3 text-sm text-[#111113] placeholder:text-[#63636A] focus-visible:outline-2 focus-visible:outline-[#1E3A8A] dark:bg-[#1C1C22]/80 dark:text-[#F5F5F7] dark:placeholder:text-[#9A9AA2]"
            />
            <div className="flex gap-2">
              <button
                type="submit"
                disabled={searching}
                className="min-h-[42px] rounded-xl bg-[#1E3A8A] px-4 text-sm font-semibold text-white hover:bg-[#1D4ED8] disabled:opacity-60 dark:bg-[#3B82F6] dark:text-[#0B1120]"
              >
                {searching ? '…' : language === 'hi' ? 'खोजें' : 'Search'}
              </button>
              <button
                type="button"
                onClick={() => setCityPickerOpen(false)}
                aria-label="Close city picker"
                className="liquid-glass-pill inline-flex h-[42px] w-[42px] items-center justify-center rounded-xl text-[#63636A] hover:text-[#111113] dark:text-[#9A9AA2] dark:hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </form>

          {searchError && (
            <p className="mt-2 text-xs text-[#991B1B] dark:text-[#FCA5A5]">{searchError}</p>
          )}

          {results.length > 0 && (
            <ul className="mt-3 grid gap-1 sm:grid-cols-2 lg:grid-cols-3">
              {results.map((r) => (
                <li key={`${r.name}-${r.latitude}-${r.longitude}`}>
                  <button
                    type="button"
                    onClick={() => {
                      onSelectCity({
                        name: r.name,
                        latitude: r.latitude,
                        longitude: r.longitude,
                        country: r.country,
                      });
                      setCityPickerOpen(false);
                      setResults([]);
                      setQuery('');
                    }}
                    className="w-full rounded-lg border editorial-rule bg-white px-3 py-2 text-left text-sm transition-colors hover:border-[#1E3A8A] dark:bg-[#1E1D1A] dark:hover:border-[#60A5FA]"
                  >
                    <span className="font-medium text-[#181715] dark:text-[#F3F1EC]">{r.name}</span>
                    <span className="block text-xs text-[#5C5850] dark:text-[#A8A39A]">
                      {[r.admin1, r.country].filter(Boolean).join(', ')}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}

          {/* Quick Indian & global city presets */}
          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#5C5850] dark:text-[#A8A39A]">
            <span>{language === 'hi' ? 'प्रमुख शहर:' : 'Quick select:'}</span>
            {[
              { name: 'New Delhi', latitude: 28.6139, longitude: 77.209, country: 'India' },
              { name: 'Mumbai', latitude: 19.076, longitude: 72.8777, country: 'India' },
              { name: 'Bengaluru', latitude: 12.9716, longitude: 77.5946, country: 'India' },
              { name: 'Kolkata', latitude: 22.5726, longitude: 88.3639, country: 'India' },
              { name: 'London', latitude: 51.5072, longitude: -0.1276, country: 'UK' },
            ].map((city) => (
              <button
                key={city.name}
                type="button"
                onClick={() => {
                  onSelectCity(city);
                  setCityPickerOpen(false);
                }}
                className="font-medium text-[#1E3A8A] hover:underline dark:text-[#60A5FA]"
              >
                {city.name}
              </button>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
