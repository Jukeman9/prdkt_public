const fs = require('fs');
const path = require('path');

// Read the history.ts file
const filePath = path.join(__dirname, '../lib/api/mock/generated-data/history.ts');
const content = fs.readFileSync(filePath, 'utf8');

// Add potentialProfit field after each stake field
// For settled predictions, potentialProfit = stake + max(profit, stake * 0.5)
// This represents what they could have won
const transformedContent = content.replace(
  /stake: (\d+(?:\.\d+)?),\n(\s+)profit: (-?\d+(?:\.\d+)?),/g,
  (match, stake, indent, profit) => {
    const stakeNum = parseFloat(stake);
    const profitNum = parseFloat(profit);
    // potentialProfit is what they could win: stake + expected return
    // For winning bets: stake + profit
    // For losing bets: stake + (stake * 0.5) as potential
    const potentialProfit = profitNum > 0
      ? stakeNum + profitNum
      : stakeNum + (stakeNum * 0.5);

    return `stake: ${stake},\n${indent}potentialProfit: ${potentialProfit.toFixed(2)},\n${indent}profit: ${profit},`;
  }
);

// Write back to file
fs.writeFileSync(filePath, transformedContent, 'utf8');

console.log('✅ Added potentialProfit field to all prediction history entries');
