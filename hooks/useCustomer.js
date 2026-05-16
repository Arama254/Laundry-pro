import { useState } from 'react';

export function useCustomer() {
  const [customer, setCustomer] = useState(null);

  const searchCustomer = (phone) => {
    if (phone === "0712345678") {
      setCustomer({ name: "Rachel", phone: "0712345678", debt: 150 });
    } else {
      setCustomer(null);
    }
  };

  return { customer, searchCustomer };
}
