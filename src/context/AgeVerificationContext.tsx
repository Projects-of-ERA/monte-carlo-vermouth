import { createContext, useContext, useState } from 'react';
import type { ReactNode } from 'react';

interface AgeVerificationContextType {
  isAgeVerified: boolean;
  confirmAge: () => void;
}

const AgeVerificationContext = createContext<AgeVerificationContextType | null>(null);

export const AgeVerificationProvider = ({ children }: { children: ReactNode }) => {
  const [isAgeVerified, setIsAgeVerified] = useState(false);

  const confirmAge = () => {
    setIsAgeVerified(true);
  };

  return (
    <AgeVerificationContext.Provider value={{ isAgeVerified, confirmAge }}>
      {children}
    </AgeVerificationContext.Provider>
  );
};

export const useAgeVerification = () => {
  const context = useContext(AgeVerificationContext);

  if (!context) {
    throw new Error('useAgeVerification must be used within AgeVerificationProvider');
  }

  return context;
};
