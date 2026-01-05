export interface ScanFormData {
  name: string;
  phone: string;
  street: string;
  city: string;
  state: string;
  zip: string;
  squareFeet: string;
  systemAge: string;
  systemType: string;
}

export interface ScanResult {
  repairCost: number;
  replacementCost: number;
  recommendation: 'repair' | 'replace';
  reasoning: string;
}

export function validateStep1(data: ScanFormData): { isValid: boolean; errors: string[] } {
  const errors: string[] = [];

  if (!data.name.trim()) {
    errors.push('Name is required');
  }

  const phoneDigits = data.phone.replace(/\D/g, '');
  if (phoneDigits.length !== 10) {
    errors.push('Phone number must be 10 digits');
  }

  return {
    isValid: errors.length === 0,
    errors
  };
}

export function validateStep2(data: ScanFormData): { isValid: boolean; errors: string[] } {
  const errors: string[] = [];

  if (!data.street.trim()) {
    errors.push('Street address is required');
  }

  if (!data.city.trim()) {
    errors.push('City is required');
  }

  if (!data.state) {
    errors.push('State is required');
  }

  const zipDigits = data.zip.replace(/\D/g, '');
  if (zipDigits.length !== 5) {
    errors.push('ZIP code must be 5 digits');
  }

  return {
    isValid: errors.length === 0,
    errors
  };
}

export function validateStep3(data: ScanFormData): { isValid: boolean; errors: string[] } {
  const errors: string[] = [];

  const sqft = parseInt(data.squareFeet);
  if (isNaN(sqft) || sqft < 500 || sqft > 10000) {
    errors.push('Square footage must be between 500 and 10,000');
  }

  const age = parseInt(data.systemAge);
  if (isNaN(age) || age < 0 || age > 50) {
    errors.push('System age must be between 0 and 50 years');
  }

  if (!data.systemType) {
    errors.push('System type is required');
  }

  return {
    isValid: errors.length === 0,
    errors
  };
}

export function calculateScanResult(data: ScanFormData): ScanResult {
  const sqft = parseInt(data.squareFeet);
  const age = parseInt(data.systemAge);
  const systemType = data.systemType;

  let baseRepairCost = 800;
  let baseReplacementCost = 5000;

  if (systemType === 'central-ac') {
    baseReplacementCost = 5500;
  } else if (systemType === 'heat-pump') {
    baseReplacementCost = 6500;
  } else if (systemType === 'furnace') {
    baseReplacementCost = 4500;
  } else if (systemType === 'mini-split') {
    baseReplacementCost = 4000;
  }

  const sizeFactor = sqft / 2000;
  baseReplacementCost *= sizeFactor;

  if (age > 15) {
    baseRepairCost += (age - 15) * 100;
  }

  const repairCost = Math.round(baseRepairCost);
  const replacementCost = Math.round(baseReplacementCost);

  const recommendation = age >= 12 || repairCost > replacementCost * 0.5 ? 'replace' : 'repair';

  let reasoning = '';
  if (recommendation === 'replace') {
    if (age >= 15) {
      reasoning = `At ${age} years old, your system is near or past its expected lifespan. Replacement ensures better efficiency and reliability.`;
    } else if (age >= 12) {
      reasoning = `At ${age} years old, your system is aging. Replacement now prevents future costly repairs and improves energy efficiency.`;
    } else {
      reasoning = `The estimated repair cost is high relative to replacement cost. A new system provides better long-term value.`;
    }
  } else {
    reasoning = `Your system is ${age} years old and repair is cost-effective. This will extend the life of your current system.`;
  }

  return {
    repairCost,
    replacementCost,
    recommendation,
    reasoning
  };
}
