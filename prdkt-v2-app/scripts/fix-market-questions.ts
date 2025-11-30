import * as fs from 'fs';
import * as path from 'path';

// Today is November 17, 2025
const TODAY = new Date('2025-11-17');

// Realistic question templates with actual entities
const realisticQuestions = {
  crypto: [
    { q: 'Will Bitcoin reach $100K by {date}?', monthsAgo: [1, 3, 6, 9] },
    { q: 'Will Ethereum surpass $5,000 by {date}?', monthsAgo: [1, 2, 4, 6] },
    { q: 'Will Solana hit $200 by {date}?', monthsAgo: [1, 3, 5] },
    { q: 'Will crypto total market cap exceed $4T by {date}?', monthsAgo: [2, 4, 8] },
    { q: 'Will XRP reach $2 by {date}?', monthsAgo: [1, 2, 3] },
  ],
  sports: [
    { q: 'Will the Chiefs win the Super Bowl by February {year}?', monthsAgo: [3, 9] },
    { q: 'Will LeBron James retire by {date}?', monthsAgo: [2, 4, 6] },
    { q: 'Will Messi win another Ballon d\'Or by {date}?', monthsAgo: [1, 3, 6] },
    { q: 'Will the Yankees make the playoffs by October {year}?', monthsAgo: [1, 2] },
    { q: 'Will Djokovic win Wimbledon by July {year}?', monthsAgo: [4, 5] },
  ],
  tech: [
    { q: 'Will OpenAI release GPT-5 by {date}?', monthsAgo: [1, 2, 4, 6] },
    { q: 'Will Apple Vision Pro sales exceed 1M units by {date}?', monthsAgo: [2, 4, 6] },
    { q: 'Will Tesla stock reach $300 by {date}?', monthsAgo: [1, 3, 6] },
    { q: 'Will SpaceX launch Starship to orbit by {date}?', monthsAgo: [2, 4, 8] },
    { q: 'Will Meta reach $1T market cap by {date}?', monthsAgo: [1, 3, 6, 9] },
  ],
  culture: [
    { q: 'Will Dune 3 be announced by {date}?', monthsAgo: [1, 3, 6] },
    { q: 'Will Taylor Swift announce new album by {date}?', monthsAgo: [1, 2, 4] },
    { q: 'Will Stranger Things S5 release by {date}?', monthsAgo: [2, 4, 6] },
    { q: 'Will Beyoncé tour dates be announced by {date}?', monthsAgo: [1, 3] },
    { q: 'Will GTA 6 release date be revealed by {date}?', monthsAgo: [2, 4, 6, 8] },
  ],
  politics: [
    { q: 'Will Trump lead in polls by {date}?', monthsAgo: [1, 2, 3, 6] },
    { q: 'Will student loan forgiveness pass by {date}?', monthsAgo: [2, 4, 6] },
    { q: 'Will new climate bill pass by {date}?', monthsAgo: [1, 3, 6] },
    { q: 'Will Fed cut rates by {date}?', monthsAgo: [1, 2, 3, 4] },
    { q: 'Will unemployment stay below 4% by {date}?', monthsAgo: [1, 2, 3] },
  ],
  finance: [
    { q: 'Will S&P 500 close above 6,000 by {date}?', monthsAgo: [1, 2, 4] },
    { q: 'Will inflation drop below 3% by {date}?', monthsAgo: [1, 3, 6] },
    { q: 'Will Nvidia reach $200/share by {date}?', monthsAgo: [1, 2, 3] },
    { q: 'Will gold exceed $2,500/oz by {date}?', monthsAgo: [1, 3, 6] },
    { q: 'Will 10-year Treasury yield drop below 4% by {date}?', monthsAgo: [2, 4, 6] },
  ],
};

const categories = ['crypto', 'sports', 'tech', 'culture', 'politics', 'finance'];
const MONTH_NAMES = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

function getDateMonthsAgo(months: number): Date {
  const date = new Date(TODAY);
  date.setMonth(date.getMonth() - months);
  return date;
}

function formatDate(date: Date, format: 'full' | 'month-year'): string {
  if (format === 'full') {
    return `${MONTH_NAMES[date.getMonth()]} ${date.getDate()}, ${date.getFullYear()}`;
  }
  return `${MONTH_NAMES[date.getMonth()]} ${date.getFullYear()}`;
}

function generateRealisticQuestion(index: number): { question: string, resolvedAt: Date } {
  const categoryIndex = index % categories.length;
  const category = categories[categoryIndex];
  const templates = realisticQuestions[category as keyof typeof realisticQuestions];
  const template = templates[index % templates.length];

  // Pick a random months ago value from the template
  const monthsAgo = template.monthsAgo[Math.floor(Math.random() * template.monthsAgo.length)];
  const resolvedAt = getDateMonthsAgo(monthsAgo);

  // Format the question
  let question = template.q;
  if (question.includes('{date}')) {
    question = question.replace('{date}', formatDate(resolvedAt, 'full'));
  }
  if (question.includes('{year}')) {
    question = question.replace('{year}', String(resolvedAt.getFullYear()));
  }

  return { question, resolvedAt };
}

// Read the existing markets file
const marketsFilePath = path.join(__dirname, '../lib/api/mock/generated-data/markets.ts');
let content = fs.readFileSync(marketsFilePath, 'utf-8');

// Extract all market objects using regex
const marketRegex = /\{[\s\S]*?id: '(hist-market-\d+)',[\s\S]*?\},/g;
let match;
let marketIndex = 0;

while ((match = marketRegex.exec(content)) !== null) {
  const marketId = match[1];
  const marketNumber = parseInt(marketId.replace('hist-market-', ''));

  // Generate realistic question and date
  const { question, resolvedAt } = generateRealisticQuestion(marketIndex);

  // Calculate created date (7-30 days before resolution)
  const createdAt = new Date(resolvedAt);
  const daysBefore = Math.floor(Math.random() * 24) + 7;
  createdAt.setDate(createdAt.getDate() - daysBefore);

  // Find and replace the question in this market object
  const marketBlock = match[0];
  const updatedMarketBlock = marketBlock
    .replace(/question: '.*?',/, `question: '${question}',`)
    .replace(/endsAt: new Date\('.*?'\),/, `endsAt: new Date('${resolvedAt.toISOString()}'),`)
    .replace(/createdAt: new Date\('.*?'\),/, `createdAt: new Date('${createdAt.toISOString()}'),`)
    .replace(/resolved_at: new Date\('.*?'\),/, `resolved_at: new Date('${resolvedAt.toISOString()}'),`);

  content = content.replace(marketBlock, updatedMarketBlock);
  marketIndex++;
}

// Write the updated content back
fs.writeFileSync(marketsFilePath, content, 'utf-8');

console.log(`✅ Fixed ${marketIndex} market questions with realistic content and proper dates!`);
console.log(`All markets now have questions with dates between ${formatDate(getDateMonthsAgo(9), 'month-year')} and ${formatDate(getDateMonthsAgo(1), 'month-year')}`);
