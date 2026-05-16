import { useState } from 'react';
import { UNIT_CONFIG } from './units';

export function useSettings() {
  const [rates, setRates] = useState({
    kgRate: UNIT_CONFIG.KG.rate,
    piecesRate: UNIT_CONFIG.PIECES.rate
  });

  const updateRate = (unitType, newRate) => {
    const parsedRate = parseFloat(newRate) || 0;
    
    setRates(prev => ({
      ...prev,
      [unitType === 'kg' ? 'kgRate' : 'piecesRate']: parsedRate
    }));
  };

  return { rates, updateRate };
}
