/**
 * Turkish TC Identification Number Checksum Algorithm
 * 1. Must be 11 digits.
 * 2. Cannot start with 0.
 * 3. 1st + 3rd + 5th + 7th + 9th digits * 7 - (2nd + 4th + 6th + 8th digits) mod 10 = 10th digit.
 * 4. Sum of first 10 digits mod 10 = 11th digit.
 */
export const validateTCNo = (tcNo: string): boolean => {
  if (!/^[1-9][0-9]{10}$/.test(tcNo)) return false;

  const digits = tcNo.split('').map(Number);
  
  const oddSum = digits[0] + digits[2] + digits[4] + digits[6] + digits[8];
  const evenSum = digits[1] + digits[3] + digits[5] + digits[7];
  
  const tenthDigit = (oddSum * 7 - evenSum) % 10;
  if (tenthDigit !== digits[9]) return false;
  
  const totalSum = digits.slice(0, 10).reduce((acc, curr) => acc + curr, 0);
  if (totalSum % 10 !== digits[10]) return false;
  
  return true;
};

/**
 * Turkish Phone Number Validation (05xx xxx xx xx)
 */
export const validatePhone = (phone: string): boolean => {
  // Remove non-digits
  const clean = phone.replace(/[^0-9]/g, '');
  
  // Should be 10 or 11 digits starting with 5 or 05
  if (clean.length === 11 && clean.startsWith('05')) return true;
  if (clean.length === 10 && clean.startsWith('5')) return true;
  
  return false;
};

/**
 * Standard Email Validation
 */
export const validateEmail = (email: string): boolean => {
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return re.test(email);
};

/**
 * Plate Validation (Optional helper)
 */
export const validatePlate = (plate: string): boolean => {
  // Common Turkish Plate Formats: 34 ABC 123, 34 A 1234, 34 AB 123
  const clean = plate.toUpperCase().replace(/\s/g, '');
  return /^[0-8][0-9][A-Z]{1,3}[0-9]{2,4}$/.test(clean);
};
