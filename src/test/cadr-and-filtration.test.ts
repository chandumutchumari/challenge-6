import { describe, it, expect } from 'vitest';

/**
 * Single-compartment mass balance air filtration formulas
 * per EPA & AHAM standards (Blueprint Section 7.2)
 */
function calculateCADR(areaSqFt: number): number {
  if (areaSqFt <= 0 || isNaN(areaSqFt)) return 0;
  return Math.ceil((areaSqFt * 2) / 3);
}

function calculateACH(cadrCfm: number, areaSqFt: number, ceilingHeightFt = 8): number {
  if (areaSqFt <= 0 || ceilingHeightFt <= 0 || cadrCfm <= 0) return 0;
  const roomVolumeCuFt = areaSqFt * ceilingHeightFt;
  return Number(((cadrCfm * 60) / roomVolumeCuFt).toFixed(1));
}

function estimatePurificationTimeMinutes(cadrCfm: number, areaSqFt: number, ceilingHeightFt = 8): number {
  const ach = calculateACH(cadrCfm, areaSqFt, ceilingHeightFt);
  if (ach <= 0) return 0;
  // Time for 95% reduction: t = -ln(0.05) / ACH = ~3.0 / ACH hours = 180 / ACH minutes
  return Math.round(180 / ach);
}

function estimateCorsiRosenthalCFM(fanSpeed: 'low' | 'med' | 'high', filterCount = 4): number {
  const baseCFM = fanSpeed === 'high' ? 450 : fanSpeed === 'med' ? 320 : 200;
  // 5-filter design reduces static pressure by ~15% compared to 4-filter
  const factor = filterCount >= 5 ? 1.15 : 1.0;
  return Math.round(baseCFM * factor);
}

describe('Indoor CADR, Filtration Physics & Single-Compartment Decay Suite', () => {
  describe('AHAM 2/3 Rule Verification', () => {
    it('recommends minimum 67 CFM for an 100 sq ft home office', () => {
      expect(calculateCADR(100)).toBe(67);
    });

    it('recommends minimum 134 CFM for a 200 sq ft master bedroom', () => {
      expect(calculateCADR(200)).toBe(134);
    });

    it('recommends minimum 334 CFM for a 500 sq ft open-plan living area', () => {
      expect(calculateCADR(500)).toBe(334);
    });

    it('returns 0 CFM for zero, negative or NaN area inputs without crashing', () => {
      expect(calculateCADR(0)).toBe(0);
      expect(calculateCADR(-120)).toBe(0);
      expect(calculateCADR(NaN)).toBe(0);
    });
  });

  describe('Air Changes per Hour (ACH) Verification', () => {
    it('computes 5.0 ACH for 200 sq ft room with 134 CFM purifier at 8ft ceiling', () => {
      const ach = calculateACH(134, 200, 8);
      expect(ach).toBe(5.0);
    });

    it('handles custom ceiling heights (10 ft loft ceiling)', () => {
      const ach = calculateACH(200, 300, 10);
      // Volume = 3000 cu ft; 200 * 60 / 3000 = 4.0 ACH
      expect(ach).toBe(4.0);
    });

    it('safely guards against division by zero when ceiling height or area is 0', () => {
      expect(calculateACH(150, 0, 8)).toBe(0);
      expect(calculateACH(150, 200, 0)).toBe(0);
      expect(calculateACH(0, 200, 8)).toBe(0);
    });
  });

  describe('Single-Compartment Exponential Decay & Clearance Duration', () => {
    it('estimates ~36 minutes for 95% particulate clearance at 5.0 ACH', () => {
      const minutes = estimatePurificationTimeMinutes(134, 200, 8);
      expect(minutes).toBe(36);
    });

    it('estimates ~45 minutes for 95% particulate clearance at 4.0 ACH', () => {
      const minutes = estimatePurificationTimeMinutes(200, 300, 10);
      expect(minutes).toBe(45);
    });

    it('safely returns 0 minutes when ACH is 0', () => {
      expect(estimatePurificationTimeMinutes(0, 200, 8)).toBe(0);
    });
  });

  describe('DIY Corsi-Rosenthal Box Performance Estimation', () => {
    it('computes ~450 CFM on high fan setting with standard 4-filter cube', () => {
      expect(estimateCorsiRosenthalCFM('high', 4)).toBe(450);
    });

    it('computes ~518 CFM on high fan setting with low-resistance 5-filter configuration', () => {
      expect(estimateCorsiRosenthalCFM('high', 5)).toBe(518);
    });

    it('computes ~200 CFM on whisper-quiet low setting for nighttime operation', () => {
      expect(estimateCorsiRosenthalCFM('low', 4)).toBe(200);
    });
  });
});
