/**
 * Data Validation Utilities
 *
 * Provides validation functions for user inputs and API responses
 */

import type { Market, User, Prediction } from '@/lib/types/models';

/**
 * Market validation
 */
export function isValidMarket(market: unknown): market is Market {
  if (!market || typeof market !== 'object') return false;
  const m = market as Record<string, unknown>;
  return (
    typeof m.id === 'string' &&
    typeof m.question === 'string' &&
    typeof m.yesPercent === 'number' &&
    typeof m.noPercent === 'number' &&
    m.yesPercent >= 0 &&
    m.yesPercent <= 100 &&
    m.noPercent >= 0 &&
    m.noPercent <= 100 &&
    m.yesPercent + m.noPercent === 100
  );
}

/**
 * User validation
 */
export function isValidUser(user: unknown): user is User {
  if (!user || typeof user !== 'object') return false;
  const u = user as Record<string, unknown>;
  return (
    typeof u.id === 'string' &&
    typeof u.username === 'string' &&
    typeof u.balance === 'number' &&
    u.balance >= 0
  );
}

/**
 * Prediction validation
 */
export function isValidPrediction(prediction: unknown): prediction is Prediction {
  if (!prediction || typeof prediction !== 'object') return false;
  const p = prediction as Record<string, unknown>;
  return (
    typeof p.id === 'string' &&
    typeof p.userId === 'string' &&
    typeof p.marketId === 'string' &&
    (p.position === 'YES' || p.position === 'NO') &&
    typeof p.stake === 'number' &&
    p.stake > 0
  );
}

/**
 * Stake amount validation
 */
export interface StakeValidation {
  isValid: boolean;
  error?: string;
}

export function validateStakeAmount(
  stake: number,
  balance: number,
  minStake: number = 5,
  maxStake: number = 10000
): StakeValidation {
  if (typeof stake !== 'number' || isNaN(stake)) {
    return {
      isValid: false,
      error: 'Invalid stake amount',
    };
  }

  if (stake < minStake) {
    return {
      isValid: false,
      error: `Minimum stake is $${minStake}`,
    };
  }

  if (stake > maxStake) {
    return {
      isValid: false,
      error: `Maximum stake is $${maxStake}`,
    };
  }

  if (stake > balance) {
    return {
      isValid: false,
      error: 'Insufficient balance',
    };
  }

  // Only allow integers or .50 cents
  const cents = (stake * 100) % 100;
  if (cents !== 0 && cents !== 50) {
    return {
      isValid: false,
      error: 'Stake must be a whole dollar amount or include .50 cents',
    };
  }

  return { isValid: true };
}

/**
 * Username validation
 */
export interface UsernameValidation {
  isValid: boolean;
  error?: string;
}

export function validateUsername(username: string): UsernameValidation {
  if (typeof username !== 'string') {
    return {
      isValid: false,
      error: 'Username must be a string',
    };
  }

  if (username.length < 3) {
    return {
      isValid: false,
      error: 'Username must be at least 3 characters',
    };
  }

  if (username.length > 20) {
    return {
      isValid: false,
      error: 'Username must be at most 20 characters',
    };
  }

  // Only alphanumeric and underscore
  if (!/^[a-zA-Z0-9_]+$/.test(username)) {
    return {
      isValid: false,
      error: 'Username can only contain letters, numbers, and underscores',
    };
  }

  return { isValid: true };
}

/**
 * Prediction question validation
 */
export interface QuestionValidation {
  isValid: boolean;
  error?: string;
}

export function validatePredictionQuestion(question: string): QuestionValidation {
  if (typeof question !== 'string') {
    return {
      isValid: false,
      error: 'Question must be a string',
    };
  }

  const trimmed = question.trim();

  if (trimmed.length < 10) {
    return {
      isValid: false,
      error: 'Question must be at least 10 characters',
    };
  }

  if (trimmed.length > 200) {
    return {
      isValid: false,
      error: 'Question must be at most 200 characters',
    };
  }

  if (!trimmed.endsWith('?')) {
    return {
      isValid: false,
      error: 'Question must end with a question mark',
    };
  }

  return { isValid: true };
}

/**
 * Form input sanitization
 */
export function sanitizeInput(input: string): string {
  if (typeof input !== 'string') {
    return '';
  }

  // Remove HTML tags and scripts
  let sanitized = input.replace(/<[^>]*>/g, '');

  // Remove potentially dangerous characters
  sanitized = sanitized.replace(/[<>]/g, '');

  // Trim whitespace
  sanitized = sanitized.trim();

  return sanitized;
}

/**
 * Email validation (for future auth features)
 */
export function isValidEmail(email: string): boolean {
  if (typeof email !== 'string') {
    return false;
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

/**
 * Percentage validation
 */
export function isValidPercentage(value: number): boolean {
  return typeof value === 'number' && !isNaN(value) && value >= 0 && value <= 100;
}

/**
 * Date validation (for market end times)
 */
export function isValidFutureDate(date: Date | string | number): boolean {
  const dateObj = new Date(date);

  if (isNaN(dateObj.getTime())) {
    return false;
  }

  return dateObj.getTime() > Date.now();
}

/**
 * API response validation wrapper
 */
export function validateApiResponse<T>(
  data: unknown,
  validator: (data: unknown) => data is T
): T {
  if (!validator(data)) {
    throw new Error('Invalid API response format');
  }

  return data;
}

/**
 * Bulk validation for arrays
 */
export function validateArray<T>(
  array: unknown[],
  validator: (item: unknown) => item is T
): T[] {
  if (!Array.isArray(array)) {
    throw new Error('Expected an array');
  }

  const validated: T[] = [];

  for (const item of array) {
    if (validator(item)) {
      validated.push(item);
    } else {
      console.warn('Invalid item in array:', item);
    }
  }

  return validated;
}

/**
 * Number range validation
 */
export function isInRange(value: number, min: number, max: number): boolean {
  return typeof value === 'number' && !isNaN(value) && value >= min && value <= max;
}

/**
 * Required field validation
 */
export function hasRequiredFields<T extends object>(
  obj: unknown,
  requiredFields: (keyof T)[]
): obj is T {
  if (!obj || typeof obj !== 'object') {
    return false;
  }

  const o = obj as Record<string, unknown>;
  return requiredFields.every((field) => field in o && o[field as string] !== undefined);
}
