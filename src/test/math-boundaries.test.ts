import { describe, it, expect } from 'vitest';
import { getCategoryForAQI } from '@/lib/constants';

// Haversine formula implemented in AirQualityExplorer
function calculateDistanceKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  if (isNaN(lat1) || isNaN(lon1) || isNaN(lat2) || isNaN(lon2)) return 0;
  const R = 6371; // Earth radius in km
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c * 10) / 10;
}

describe('Mathematical Boundaries & Numerical Invariant Tests', () => {
  describe('AQI Piecewise Linear & Category Breakpoints', () => {
    it('accurately maps lower bound AQI 0 to Good', () => {
      const cat = getCategoryForAQI(0, 'US_AQI');
      expect(cat.level).toBe('good');
    });

    it('accurately maps boundary AQI 50 to Good', () => {
      const cat = getCategoryForAQI(50, 'US_AQI');
      expect(cat.level).toBe('good');
    });

    it('accurately maps threshold AQI 51 to Moderate', () => {
      const cat = getCategoryForAQI(51, 'US_AQI');
      expect(cat.level).toBe('moderate');
    });

    it('accurately maps boundary AQI 100 to Moderate', () => {
      const cat = getCategoryForAQI(100, 'US_AQI');
      expect(cat.level).toBe('moderate');
    });

    it('accurately maps threshold AQI 101 to Sensitive / Unhealthy for Sensitive Groups', () => {
      const cat = getCategoryForAQI(101, 'US_AQI');
      expect(cat.level).toBe('sensitive');
    });

    it('accurately maps threshold AQI 151 to Unhealthy', () => {
      const cat = getCategoryForAQI(151, 'US_AQI');
      expect(cat.level).toBe('unhealthy');
    });

    it('accurately maps threshold AQI 201 to Very Unhealthy', () => {
      const cat = getCategoryForAQI(201, 'US_AQI');
      expect(cat.level).toBe('very_unhealthy');
    });

    it('accurately maps threshold AQI 301 to Hazardous', () => {
      const cat = getCategoryForAQI(301, 'US_AQI');
      expect(cat.level).toBe('hazardous');
    });

    it('safely clamps extreme AQI 999 to Hazardous without throwing', () => {
      const cat = getCategoryForAQI(999, 'US_AQI');
      expect(cat.level).toBe('hazardous');
    });

    it('safely handles null AQI input', () => {
      const catNull = getCategoryForAQI(null, 'US_AQI');
      expect(catNull.level).toBe('unknown');
    });

    it('accurately handles European EAQI categories', () => {
      const euGood = getCategoryForAQI(1, 'EU_EAQI');
      expect(euGood.level).toBe('good');
      const euMod = getCategoryForAQI(3, 'EU_EAQI');
      expect(euMod.level).toBe('moderate');
    });
  });

  describe('Haversine Spherical Distance Boundaries', () => {
    it('calculates 0 km for identical origin and destination coordinates', () => {
      const dist = calculateDistanceKm(28.6139, 77.209, 28.6139, 77.209);
      expect(dist).toBe(0);
    });

    it('calculates approximately 10,000 km between Equator and North Pole', () => {
      const dist = calculateDistanceKm(0, 0, 90, 0);
      expect(dist).toBeGreaterThan(9900);
      expect(dist).toBeLessThan(10100);
    });

    it('correctly computes distance between Delhi and London (~6710 km)', () => {
      const delhi = { lat: 28.6139, lon: 77.209 };
      const london = { lat: 51.5074, lon: -0.1278 };
      const dist = calculateDistanceKm(delhi.lat, delhi.lon, london.lat, london.lon);
      expect(dist).toBeGreaterThan(6600);
      expect(dist).toBeLessThan(6800);
    });

    it('handles negative hemisphere coordinates gracefully', () => {
      const sydney = { lat: -33.8688, lon: 151.2093 };
      const auckland = { lat: -36.8485, lon: 174.7633 };
      const dist = calculateDistanceKm(sydney.lat, sydney.lon, auckland.lat, auckland.lon);
      expect(dist).toBeGreaterThan(2100);
      expect(dist).toBeLessThan(2300);
    });

    it('safely returns 0 when NaN coordinates are supplied', () => {
      const dist = calculateDistanceKm(NaN, 77.2, 28.6, NaN);
      expect(dist).toBe(0);
    });
  });
});
