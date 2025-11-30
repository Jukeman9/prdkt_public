import { describe, it, expect } from 'vitest';
import {
  isValidMarket,
  isValidUser,
  isValidPrediction,
  isValidCategory,
  validateStakeAmount,
  validateUsername,
  validatePredictionQuestion,
  sanitizeInput,
  isValidEmail,
  isValidPercentage,
  isValidFutureDate,
  isInRange,
  hasRequiredFields,
} from '@/lib/utils/validators';

describe('Type Validators', () => {
  describe('isValidMarket', () => {
    it('should validate a correct market object', () => {
      const market = {
        id: 'm1',
        question: 'Will it rain tomorrow?',
        category: 'sports',
        yesPercent: 60,
        noPercent: 40,
        volume: 1000,
        participants: 50,
      };

      expect(isValidMarket(market)).toBe(true);
    });

    it('should reject market with missing id', () => {
      const market = {
        question: 'Test?',
        category: 'sports',
        yesPercent: 60,
        noPercent: 40,
      };

      expect(isValidMarket(market)).toBe(false);
    });

    it('should reject market with invalid percentages', () => {
      const market = {
        id: 'm1',
        question: 'Test?',
        category: 'sports',
        yesPercent: 70,
        noPercent: 40, // Doesn't add up to 100
      };

      expect(isValidMarket(market)).toBe(false);
    });

    it('should reject market with negative percentages', () => {
      const market = {
        id: 'm1',
        question: 'Test?',
        category: 'sports',
        yesPercent: -10,
        noPercent: 110,
      };

      expect(isValidMarket(market)).toBe(false);
    });

    it('should reject market with percentages over 100', () => {
      const market = {
        id: 'm1',
        question: 'Test?',
        category: 'sports',
        yesPercent: 150,
        noPercent: -50,
      };

      expect(isValidMarket(market)).toBe(false);
    });

    it('should reject null or undefined', () => {
      expect(isValidMarket(null)).toBe(false);
      expect(isValidMarket(undefined)).toBe(false);
    });
  });

  describe('isValidUser', () => {
    it('should validate a correct user object', () => {
      const user = {
        id: 'u1',
        username: 'alice',
        balance: 100,
        streak: 5,
      };

      expect(isValidUser(user)).toBe(true);
    });

    it('should reject user with missing fields', () => {
      const user = {
        id: 'u1',
        username: 'alice',
        // Missing balance
      };

      expect(isValidUser(user)).toBe(false);
    });

    it('should reject user with negative balance', () => {
      const user = {
        id: 'u1',
        username: 'alice',
        balance: -50,
      };

      expect(isValidUser(user)).toBe(false);
    });

    it('should accept user with zero balance', () => {
      const user = {
        id: 'u1',
        username: 'alice',
        balance: 0,
      };

      expect(isValidUser(user)).toBe(true);
    });
  });

  describe('isValidPrediction', () => {
    it('should validate a correct prediction object', () => {
      const prediction = {
        id: 'p1',
        userId: 'u1',
        marketId: 'm1',
        position: 'YES' as const,
        stake: 10,
      };

      expect(isValidPrediction(prediction)).toBe(true);
    });

    it('should accept NO position', () => {
      const prediction = {
        id: 'p1',
        userId: 'u1',
        marketId: 'm1',
        position: 'NO' as const,
        stake: 10,
      };

      expect(isValidPrediction(prediction)).toBe(true);
    });

    it('should reject invalid position', () => {
      const prediction = {
        id: 'p1',
        userId: 'u1',
        marketId: 'm1',
        position: 'MAYBE',
        stake: 10,
      };

      expect(isValidPrediction(prediction)).toBe(false);
    });

    it('should reject zero or negative stake', () => {
      const prediction1 = {
        id: 'p1',
        userId: 'u1',
        marketId: 'm1',
        position: 'YES' as const,
        stake: 0,
      };

      const prediction2 = {
        id: 'p1',
        userId: 'u1',
        marketId: 'm1',
        position: 'YES' as const,
        stake: -10,
      };

      expect(isValidPrediction(prediction1)).toBe(false);
      expect(isValidPrediction(prediction2)).toBe(false);
    });
  });

  describe('isValidCategory', () => {
    it('should validate valid categories', () => {
      expect(isValidCategory('sports')).toBe(true);
      expect(isValidCategory('crypto')).toBe(true);
      expect(isValidCategory('politics')).toBe(true);
      expect(isValidCategory('entertainment')).toBe(true);
      expect(isValidCategory('tech')).toBe(true);
      expect(isValidCategory('weird')).toBe(true);
    });

    it('should reject invalid categories', () => {
      expect(isValidCategory('invalid')).toBe(false);
      expect(isValidCategory('gaming')).toBe(false);
      expect(isValidCategory('')).toBe(false);
    });

    it('should reject non-string values', () => {
      expect(isValidCategory(123)).toBe(false);
      expect(isValidCategory(null)).toBe(false);
      expect(isValidCategory(undefined)).toBe(false);
    });
  });
});

describe('Input Validators', () => {
  describe('validateStakeAmount', () => {
    it('should validate stake within range and balance', () => {
      const result = validateStakeAmount(10, 100, 5, 10000);
      expect(result.isValid).toBe(true);
      expect(result.error).toBeUndefined();
    });

    it('should reject stake below minimum', () => {
      const result = validateStakeAmount(3, 100, 5, 10000);
      expect(result.isValid).toBe(false);
      expect(result.error).toBe('Minimum stake is $5');
    });

    it('should reject stake above maximum', () => {
      const result = validateStakeAmount(15000, 20000, 5, 10000);
      expect(result.isValid).toBe(false);
      expect(result.error).toBe('Maximum stake is $10000');
    });

    it('should reject stake exceeding balance', () => {
      const result = validateStakeAmount(150, 100, 5, 10000);
      expect(result.isValid).toBe(false);
      expect(result.error).toBe('Insufficient balance');
    });

    it('should accept whole dollar amounts', () => {
      const result = validateStakeAmount(25, 100);
      expect(result.isValid).toBe(true);
    });

    it('should accept .50 cent amounts', () => {
      const result = validateStakeAmount(25.50, 100);
      expect(result.isValid).toBe(true);
    });

    it('should reject other decimal amounts', () => {
      const result = validateStakeAmount(25.25, 100);
      expect(result.isValid).toBe(false);
      expect(result.error).toBe('Stake must be a whole dollar amount or include .50 cents');
    });

    it('should reject NaN', () => {
      const result = validateStakeAmount(NaN, 100);
      expect(result.isValid).toBe(false);
      expect(result.error).toBe('Invalid stake amount');
    });

    it('should reject non-number types', () => {
      const result = validateStakeAmount('10' as any, 100);
      expect(result.isValid).toBe(false);
      expect(result.error).toBe('Invalid stake amount');
    });
  });

  describe('validateUsername', () => {
    it('should validate valid usernames', () => {
      expect(validateUsername('alice').isValid).toBe(true);
      expect(validateUsername('bob_123').isValid).toBe(true);
      expect(validateUsername('User_Name_123').isValid).toBe(true);
    });

    it('should reject username too short', () => {
      const result = validateUsername('ab');
      expect(result.isValid).toBe(false);
      expect(result.error).toBe('Username must be at least 3 characters');
    });

    it('should reject username too long', () => {
      const result = validateUsername('verylongusernamethatexceedslimit');
      expect(result.isValid).toBe(false);
      expect(result.error).toBe('Username must be at most 20 characters');
    });

    it('should accept username exactly 3 characters', () => {
      expect(validateUsername('abc').isValid).toBe(true);
    });

    it('should accept username exactly 20 characters', () => {
      expect(validateUsername('12345678901234567890').isValid).toBe(true);
    });

    it('should reject username with special characters', () => {
      const result = validateUsername('user@name');
      expect(result.isValid).toBe(false);
      expect(result.error).toBe('Username can only contain letters, numbers, and underscores');
    });

    it('should reject username with spaces', () => {
      const result = validateUsername('user name');
      expect(result.isValid).toBe(false);
    });

    it('should reject non-string values', () => {
      const result = validateUsername(123 as any);
      expect(result.isValid).toBe(false);
    });
  });

  describe('validatePredictionQuestion', () => {
    it('should validate a valid question', () => {
      const result = validatePredictionQuestion('Will it rain tomorrow?');
      expect(result.isValid).toBe(true);
    });

    it('should reject question too short', () => {
      const result = validatePredictionQuestion('Will it?');
      expect(result.isValid).toBe(false);
      expect(result.error).toBe('Question must be at least 10 characters');
    });

    it('should reject question too long', () => {
      const longQuestion =
        'Will this extremely long question that exceeds the maximum character limit of 200 characters be accepted by the validation function? This question is intentionally very long to test the maximum length validation.';
      const result = validatePredictionQuestion(longQuestion);
      expect(result.isValid).toBe(false);
      expect(result.error).toBe('Question must be at most 200 characters');
    });

    it('should reject question without question mark', () => {
      const result = validatePredictionQuestion('This is not a question');
      expect(result.isValid).toBe(false);
      expect(result.error).toBe('Question must end with a question mark');
    });

    it('should trim whitespace before validating', () => {
      const result = validatePredictionQuestion('  Will it rain?  ');
      expect(result.isValid).toBe(true);
    });

    it('should reject non-string values', () => {
      const result = validatePredictionQuestion(123 as any);
      expect(result.isValid).toBe(false);
    });
  });

  describe('sanitizeInput', () => {
    it('should remove HTML tags', () => {
      const input = '<script>alert("XSS")</script>Hello';
      expect(sanitizeInput(input)).toBe('Hello');
    });

    it('should remove angle brackets', () => {
      const input = 'Text with <brackets>';
      expect(sanitizeInput(input)).toBe('Text with');
    });

    it('should trim whitespace', () => {
      const input = '  Hello World  ';
      expect(sanitizeInput(input)).toBe('Hello World');
    });

    it('should handle empty string', () => {
      expect(sanitizeInput('')).toBe('');
    });

    it('should handle non-string input', () => {
      expect(sanitizeInput(123 as any)).toBe('');
      expect(sanitizeInput(null as any)).toBe('');
    });

    it('should preserve safe characters', () => {
      const input = 'Hello, world! 123 @user #hashtag';
      expect(sanitizeInput(input)).toBe('Hello, world! 123 @user #hashtag');
    });
  });

  describe('isValidEmail', () => {
    it('should validate correct emails', () => {
      expect(isValidEmail('user@example.com')).toBe(true);
      expect(isValidEmail('test.user@domain.co.uk')).toBe(true);
      expect(isValidEmail('user+tag@example.com')).toBe(true);
    });

    it('should reject invalid emails', () => {
      expect(isValidEmail('notanemail')).toBe(false);
      expect(isValidEmail('@example.com')).toBe(false);
      expect(isValidEmail('user@')).toBe(false);
      expect(isValidEmail('user @example.com')).toBe(false);
    });

    it('should reject non-string values', () => {
      expect(isValidEmail(123 as any)).toBe(false);
      expect(isValidEmail(null as any)).toBe(false);
    });
  });

  describe('isValidPercentage', () => {
    it('should validate percentages in range', () => {
      expect(isValidPercentage(0)).toBe(true);
      expect(isValidPercentage(50)).toBe(true);
      expect(isValidPercentage(100)).toBe(true);
    });

    it('should reject percentages out of range', () => {
      expect(isValidPercentage(-1)).toBe(false);
      expect(isValidPercentage(101)).toBe(false);
    });

    it('should reject NaN', () => {
      expect(isValidPercentage(NaN)).toBe(false);
    });

    it('should accept decimal percentages', () => {
      expect(isValidPercentage(50.5)).toBe(true);
    });
  });

  describe('isValidFutureDate', () => {
    it('should validate future dates', () => {
      const futureDate = new Date(Date.now() + 86400000); // Tomorrow
      expect(isValidFutureDate(futureDate)).toBe(true);
    });

    it('should reject past dates', () => {
      const pastDate = new Date(Date.now() - 86400000); // Yesterday
      expect(isValidFutureDate(pastDate)).toBe(false);
    });

    it('should handle timestamp numbers', () => {
      const futureTimestamp = Date.now() + 86400000;
      expect(isValidFutureDate(futureTimestamp)).toBe(true);
    });

    it('should handle ISO strings', () => {
      const futureDate = new Date(Date.now() + 86400000).toISOString();
      expect(isValidFutureDate(futureDate)).toBe(true);
    });

    it('should reject invalid dates', () => {
      expect(isValidFutureDate('invalid-date')).toBe(false);
    });
  });

  describe('isInRange', () => {
    it('should validate numbers in range', () => {
      expect(isInRange(5, 0, 10)).toBe(true);
      expect(isInRange(0, 0, 10)).toBe(true);
      expect(isInRange(10, 0, 10)).toBe(true);
    });

    it('should reject numbers out of range', () => {
      expect(isInRange(-1, 0, 10)).toBe(false);
      expect(isInRange(11, 0, 10)).toBe(false);
    });

    it('should handle decimal ranges', () => {
      expect(isInRange(2.5, 0, 5)).toBe(true);
    });

    it('should reject NaN', () => {
      expect(isInRange(NaN, 0, 10)).toBe(false);
    });
  });

  describe('hasRequiredFields', () => {
    it('should validate object with all required fields', () => {
      const obj = { name: 'Alice', age: 30, email: 'alice@example.com' };
      expect(hasRequiredFields(obj, ['name', 'age'])).toBe(true);
    });

    it('should reject object missing required fields', () => {
      const obj = { name: 'Alice' };
      expect(hasRequiredFields(obj, ['name', 'age'])).toBe(false);
    });

    it('should reject object with undefined required fields', () => {
      const obj = { name: 'Alice', age: undefined };
      expect(hasRequiredFields(obj, ['name', 'age'])).toBe(false);
    });

    it('should accept object with null values (null !== undefined)', () => {
      const obj = { name: 'Alice', age: null };
      expect(hasRequiredFields(obj, ['name', 'age'])).toBe(true);
    });

    it('should reject non-object values', () => {
      expect(hasRequiredFields(null, ['name'])).toBe(false);
      expect(hasRequiredFields(undefined, ['name'])).toBe(false);
      expect(hasRequiredFields('string' as any, ['name'])).toBe(false);
    });
  });
});

describe('Edge Cases and Integration', () => {
  it('should handle multiple validation layers for stake', () => {
    // Valid stake: in range, balance sufficient, whole dollar
    expect(validateStakeAmount(50, 100).isValid).toBe(true);

    // Invalid: below minimum
    expect(validateStakeAmount(4, 100).isValid).toBe(false);

    // Invalid: above balance
    expect(validateStakeAmount(150, 100).isValid).toBe(false);

    // Invalid: decimal not .50
    expect(validateStakeAmount(50.25, 100).isValid).toBe(false);

    // Valid: exactly .50
    expect(validateStakeAmount(50.50, 100).isValid).toBe(true);
  });

  it('should handle market validation edge cases', () => {
    // Valid market
    const validMarket = {
      id: 'm1',
      question: 'Test?',
      category: 'sports',
      yesPercent: 60,
      noPercent: 40,
    };
    expect(isValidMarket(validMarket)).toBe(true);

    // Invalid: percentages don't add up
    const invalidMarket = {
      ...validMarket,
      yesPercent: 60,
      noPercent: 50,
    };
    expect(isValidMarket(invalidMarket)).toBe(false);
  });

  it('should handle sanitization of complex inputs', () => {
    const malicious = '<img src=x onerror="alert(1)">' + '<script>alert("XSS")</script>' + 'Safe text';
    const sanitized = sanitizeInput(malicious);

    expect(sanitized).not.toContain('<');
    expect(sanitized).not.toContain('>');
    expect(sanitized).toContain('Safe text');
  });
});
