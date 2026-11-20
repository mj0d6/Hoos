import { useState } from 'react';
import { CardShowcase } from './components/CardShowcase';
import { CardDetailsSection } from './components/CardDetailsSection';
import { ApplePaySection } from './components/ApplePaySection';
import { PasswordGate } from './components/PasswordGate';

export default function App() {
  const [isUnlocked, setIsUnlocked] = useState(false);

  return (
    <div className="relative min-h-dvh w-full overflow-x-hidden flex flex-col justify-center">
      {/* Ambient luxury wave lines echoing the card artwork */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 overflow-hidden"
      >
        <div className="absolute -top-32 left-1/2 -translate-x-1/2 w-[580px] h-[360px] rounded-full bg-[#301044]/55 blur-3xl" />
        <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[480px] h-[260px] rounded-full bg-[#D9AD50]/[0.05] blur-3xl" />
      </div>

      <main className="relative z-10 w-full max-w-[460px] sm:max-w-[500px] mx-auto px-4 sm:px-6 py-6 sm:py-10 flex flex-col gap-6">
        {isUnlocked ? (
          <>
            <CardShowcase />
            <CardDetailsSection />
            <ApplePaySection />
          </>
        ) : (
          <PasswordGate onUnlock={() => setIsUnlocked(true)} />
        )}
      </main>
    </div>
  );
}
