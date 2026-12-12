import React from 'react';
import { Globe, MapPin } from 'lucide-react';
import {
  ALL_COUNTRIES,
  getCitiesForCountry,
  OTHER_CITY_VALUE,
} from '../data/locations';

interface LocationFieldsProps {
  country: string;
  city: string;
  fullLocation: string;
  onCountryChange: (country: string) => void;
  onCityChange: (city: string) => void;
  onFullLocationChange: (fullLocation: string) => void;
  countryError?: string;
  cityError?: string;
  locationError?: string;
  required?: boolean;
  darkInput?: boolean;
}

export function LocationFields({
  country,
  city,
  fullLocation,
  onCountryChange,
  onCityChange,
  onFullLocationChange,
  countryError,
  cityError,
  locationError,
  required = true,
  darkInput = false,
}: LocationFieldsProps) {
  const cities = getCitiesForCountry(country);
  const isPresetCity = city !== '' && cities.includes(city);
  const selectCityValue = city === '' ? '' : isPresetCity ? city : OTHER_CITY_VALUE;

  const baseCls = darkInput
    ? 'bg-white dark:bg-slate-950/70'
    : 'bg-white/85 dark:bg-slate-950/70';

  const getBorder = (hasErr?: string) =>
    hasErr
      ? 'border-rose-500 ring-1 ring-rose-500/30'
      : 'border-slate-200 dark:border-white/15 focus:border-blue-700 dark:focus:border-blue-400';

  return (
    <>
      <div>
        <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
          Country {required ? '*' : ''}
        </label>
        <div className="relative">
          <Globe className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <select
            value={country}
            required={required}
            onChange={(e) => {
              const nextCountry = e.target.value;
              onCountryChange(nextCountry);
              const nextCities = getCitiesForCountry(nextCountry);
              onCityChange(nextCities[0] ?? '');
            }}
            className={`w-full pl-9 pr-3.5 py-2.5 rounded-lg ${baseCls} border text-sm text-slate-950 dark:text-white focus:outline-none ${getBorder(
              countryError
            )}`}
          >
            <option value="">Select Country</option>
            {ALL_COUNTRIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>
        {countryError && (
          <p className="mt-1 text-[11px] font-semibold text-rose-600 dark:text-rose-400">
            {countryError}
          </p>
        )}
      </div>

      <div>
        <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
          City / District {required ? '*' : ''}
        </label>
        <div className="relative">
          <MapPin className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <select
            value={selectCityValue}
            required={required}
            onChange={(e) => {
              const val = e.target.value;
              if (val === OTHER_CITY_VALUE) {
                onCityChange(' ');
              } else {
                onCityChange(val);
              }
            }}
            className={`w-full pl-9 pr-3.5 py-2.5 rounded-lg ${baseCls} border text-sm text-slate-950 dark:text-white focus:outline-none ${getBorder(
              cityError
            )}`}
          >
            <option value="">Select City / District</option>
            {cities.map((ct) => (
              <option key={ct} value={ct}>
                {ct}
              </option>
            ))}
            <option value={OTHER_CITY_VALUE}>Other City (Type below)</option>
          </select>
        </div>
        {selectCityValue === OTHER_CITY_VALUE && (
          <input
            type="text"
            value={city.trimStart()}
            onChange={(e) => onCityChange(e.target.value || ' ')}
            placeholder="Enter your city name"
            className={`mt-2 w-full px-3.5 py-2 rounded-lg ${baseCls} border text-sm text-slate-950 dark:text-white focus:outline-none ${getBorder(
              cityError
            )}`}
          />
        )}
        {cityError && (
          <p className="mt-1 text-[11px] font-semibold text-rose-600 dark:text-rose-400">
            {cityError}
          </p>
        )}
      </div>

      <div className="sm:col-span-2">
        <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
          Full Location / Address {required ? '*' : ''}
        </label>
        <div className="relative">
          <MapPin className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            required={required}
            value={fullLocation}
            onChange={(e) => onFullLocationChange(e.target.value)}
            placeholder="House / Road / Area / Thana / ZIP (e.g. Talaimari, Boalia, Rajshahi-6204)"
            className={`w-full pl-9 pr-3.5 py-2.5 rounded-lg ${baseCls} border text-sm text-slate-950 dark:text-white focus:outline-none ${getBorder(
              locationError
            )}`}
          />
        </div>
        {locationError && (
          <p className="mt-1 text-[11px] font-semibold text-rose-600 dark:text-rose-400">
            {locationError}
          </p>
        )}
      </div>
    </>
  );
}
