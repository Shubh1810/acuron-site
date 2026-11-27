'use client';

import { useState, useRef, useEffect } from 'react';
import { useCountryStore, countries, Country } from '../../lib/store'; // Adjusted import path

// Interface Country is now imported from store.ts
// const countries array is now imported from store.ts

// Flag emoji from ISO 3166 code (e.g. 'in' -> 🇮🇳). The /flags/*.png images never existed.
const flagEmoji = (code: string) =>
  String.fromCodePoint(...code.toUpperCase().split('').map((c) => 0x1f1e6 + c.charCodeAt(0) - 65));

const CountrySelector = () => {
  const [isOpen, setIsOpen] = useState(false);
  // Get selectedCountry and setSelectedCountry from the Zustand store
  const { selectedCountry, setSelectedCountry } = useCountryStore();
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  return (
    <div className="relative" ref={dropdownRef}>
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center focus:outline-none group"
        aria-expanded={isOpen}
        aria-haspopup="true"
      >
        <div className="w-5 h-3.5 flex items-center justify-center text-sm leading-none hover:opacity-80 transition-opacity duration-300">
          <span role="img" aria-label={selectedCountry.name}>{flagEmoji(selectedCountry.code)}</span>
        </div>
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-48 bg-white rounded-md shadow-lg py-1 z-50 animate-fade-in">
          <div className="max-h-60 overflow-y-auto">
            {countries.map((country: Country) => ( // Added type for country
              <button
                key={country.code}
                onClick={() => {
                  setSelectedCountry(country); // Update country in the store
                  setIsOpen(false);
                }}
                className={`flex items-center w-full px-4 py-2 text-sm text-left hover:bg-gray-100 transition-colors duration-150 ${ // Added transition
                  selectedCountry.code === country.code ? 'bg-gray-50 text-teal-700' : 'text-gray-700'
                }`}
              >
                <div className="w-5 h-3.5 flex items-center justify-center text-sm leading-none mr-3" aria-hidden="true">
                  {flagEmoji(country.code)}
                </div>
                <span>{country.name}</span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default CountrySelector; 