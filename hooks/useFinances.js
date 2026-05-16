import { useState } from 'react';

export function useFinances() {
  const [financials, setFinancials] = useState({
    totalRevenue: 0,
    totalExpenses: 0,
    outstandingDebt: 0,
    transactions: [] // Stores payment logs (Cash, M-PESA, Debt)
  });

  // Records a new transaction coming from an order or expense sheet
  const recordTransaction = (amount, type, description, customerPhone = null) => {
    const parsedAmount = parseFloat(amount) || 0;

    setFinancials(prev => {
      let updatedRevenue = prev.totalRevenue;
      let updatedExpenses = prev.totalExpenses;
      let updatedDebt = prev.outstandingDebt;

      if (type === 'income_cash' || type === 'income_mpesa') {
        updatedRevenue += parsedAmount;
      } else if (type === 'expense') {
        updatedExpenses += parsedAmount;
      } else if (type === 'debt_incurred') {
        updatedDebt += parsedAmount;
      } else if (type === 'debt_paid') {
        updatedDebt -= parsedAmount;
        updatedRevenue += parsedAmount;
      }

      const newTx = {
        id: Date.now().toString(),
        amount: parsedAmount,
        type,
        description,
        customerPhone,
        date: new Date().toISOString()
      };

      return {
        totalRevenue: updatedRevenue,
        totalExpenses: updatedExpenses,
        outstandingDebt: updatedDebt,
        transactions: [newTx, ...prev.transactions]
      };
    });
  };

  // Quick helper to generate the WhatsApp reminder text dynamically
  const getWhatsAppReminderLink = (phone, customerName, debtAmount) => {
    const message = `Hello ${customerName}, this is a friendly reminder from Laundry OS regarding your outstanding balance of KES ${debtAmount}. Kindly settle via our M-PESA details at your earliest convenience. Thank you!`;
    return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
  };

  return { financials, recordTransaction, getWhatsAppReminderLink };
}
