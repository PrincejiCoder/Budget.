"use client";

import { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { supabase } from "@/lib/supabase";

interface CurrencyContextType {
  currency: string;
  setCurrency: (c: string) => void;
  format: (amount: number) => string;
}

const CurrencyContext = createContext<CurrencyContextType | undefined>(undefined);

export function CurrencyProvider({ children }: { children: ReactNode }) {
  const [currency, setCurrencyState] = useState("₹");

  useEffect(() => {
    async function loadProfile() {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        // Try to get from profiles table (assuming it exists)
        const { data } = await supabase
          .from("profiles")
          .select("currency")
          .eq("id", user.id)
          .single();
        
        if (data?.currency) {
          setCurrencyState(data.currency);
        }
      } else {
        // Guest/Local storage fallback
        const local = localStorage.getItem("app_currency");
        if (local) setCurrencyState(local);
      }
    }
    loadProfile();
  }, []);

  const setCurrency = (c: string) => {
    setCurrencyState(c);
    localStorage.setItem("app_currency", c);
    // Note: In a real app, we would also update the Supabase profile here.
  };

  const format = (amount: number) => {
    return `${currency}${amount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  };

  return (
    <CurrencyContext.Provider value={{ currency, setCurrency, format }}>
      {children}
    </CurrencyContext.Provider>
  );
}

export function useCurrency() {
  const context = useContext(CurrencyContext);
  if (!context) throw new Error("useCurrency must be used within CurrencyProvider");
  return context;
}
