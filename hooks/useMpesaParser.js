import { useState } from 'react';

export function useMpesaParser(recordTransaction) {
  const [extractedPayment, setExtractedPayment] = useState(null);

  const parseIncomingSMS = (smsBody) => {
    try {
      // Regular expressions to target exact M-PESA confirmation formats
      const refRegex = /^([A-Z0-9]{10})/; 
      const amountRegex = /Ksh([\d,]+\.\d{2})/;
      const senderRegex = /paid to .* by ([A-Z\s]+) (\d{10})/i;

      const refMatch = smsBody.match(refRegex);
      const amountMatch = smsBody.match(amountRegex);
      const senderMatch = smsBody.match(senderRegex);

      if (refMatch && amountMatch && senderMatch) {
        const reference = refMatch[1];
        // Clean commas out of the cash amount string (e.g. "1,200.00" -> 1200.00)
        const amount = parseFloat(amountMatch[1].replace(/,/g, ''));
        const customerName = senderMatch[1].trim();
        const phone = senderMatch[2];

        const paymentData = { reference, amount, customerName, phone };
        setExtractedPayment(paymentData);

        // Auto-feed this straight into our clean Financial hook engine
        if (recordTransaction) {
          recordTransaction(
            amount, 
            'income_mpesa', 
            `M-PESA Ref: ${reference} - ${customerName}`, 
            phone
          );
        }
        return paymentData;
      }
    } catch (error) {
      console.error("SMS Parsing failed", error);
    }
    return null;
  };

  return { parseIncomingSMS, extractedPayment };
}
