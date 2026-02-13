import React, { useState } from 'react';
import { useAppStore } from '../store/AppContext';
import { Delete, Lock, Unlock, CheckCircle } from 'lucide-react';

interface PinLockProps {
  mode: 'UNLOCK' | 'SETUP';
  onSuccess: (pin: string) => void;
  onCancel?: () => void;
  title?: string;
}

const PinLock: React.FC<PinLockProps> = ({ mode, onSuccess, onCancel, title }) => {
  const { t, unlockApp } = useAppStore();
  const [pin, setPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  const [step, setStep] = useState<'ENTER' | 'CONFIRM'>(mode === 'SETUP' ? 'ENTER' : 'CONFIRM'); // Reuse logic
  const [error, setError] = useState('');

  const handleNumClick = (num: string) => {
    setError('');
    if (mode === 'UNLOCK') {
        if (pin.length < 4) {
            const newPin = pin + num;
            setPin(newPin);
            if (newPin.length === 4) {
                // Auto submit on 4th digit
                setTimeout(() => submitUnlock(newPin), 100);
            }
        }
    } else {
        // Setup Mode
        if (step === 'ENTER') {
            if (pin.length < 4) setPin(prev => prev + num);
        } else {
            if (confirmPin.length < 4) {
                const newConfirm = confirmPin + num;
                setConfirmPin(newConfirm);
                if (newConfirm.length === 4) {
                     setTimeout(() => submitSetup(newConfirm), 100);
                }
            }
        }
    }
  };

  const handleDelete = () => {
    setError('');
    if (mode === 'UNLOCK' || step === 'ENTER') {
      setPin(prev => prev.slice(0, -1));
    } else {
      setConfirmPin(prev => prev.slice(0, -1));
    }
  };

  const submitUnlock = (inputPin: string) => {
      const success = unlockApp(inputPin);
      if (success) {
          onSuccess(inputPin);
      } else {
          setError(t('wrongPin'));
          setPin('');
      }
  };

  const submitSetup = (inputConfirm: string) => {
      if (pin === inputConfirm) {
          onSuccess(pin);
      } else {
          setError(t('pinMismatch'));
          setConfirmPin('');
          // Optional: Reset whole flow? For now just reset confirm
      }
  };

  const handleNextStep = () => {
      if (pin.length === 4) {
          setStep('CONFIRM');
      }
  };

  return (
    <div className="fixed inset-0 bg-rose-600 z-50 flex flex-col items-center justify-center text-white p-6 animate-in fade-in duration-300">
      <div className="w-full max-w-xs flex flex-col items-center">
        
        <div className="mb-8 flex flex-col items-center gap-4">
             <div className="p-4 bg-white/20 rounded-full">
                 {mode === 'UNLOCK' ? <Lock size={40} /> : <Unlock size={40} />}
             </div>
             <h2 className="text-2xl font-bold text-center">
                 {title || (mode === 'UNLOCK' 
                    ? t('enterPinToUnlock') 
                    : step === 'ENTER' ? t('setPin') : t('confirmPin'))}
             </h2>
             {error && <p className="text-yellow-300 font-bold animate-pulse">{error}</p>}
        </div>

        {/* PIN Display Indicators */}
        <div className="flex gap-4 mb-8">
            {[0, 1, 2, 3].map(i => (
                <div key={i} className={`w-4 h-4 rounded-full border-2 border-white transition-all ${
                    (mode === 'UNLOCK' || step === 'ENTER' ? pin.length : confirmPin.length) > i 
                    ? 'bg-white scale-110' 
                    : 'bg-transparent'
                }`}></div>
            ))}
        </div>

        {/* Keypad */}
        <div className="grid grid-cols-3 gap-6 w-full mb-8">
            {[1, 2, 3, 4, 5, 6, 7, 8, 9].map(num => (
                <button
                    key={num}
                    onClick={() => handleNumClick(num.toString())}
                    className="w-16 h-16 rounded-full border border-white/30 flex items-center justify-center text-2xl font-bold hover:bg-white/20 active:bg-white/40 transition-all"
                >
                    {num}
                </button>
            ))}
            <div className="w-16 h-16"></div> {/* Empty slot */}
            <button
                onClick={() => handleNumClick('0')}
                className="w-16 h-16 rounded-full border border-white/30 flex items-center justify-center text-2xl font-bold hover:bg-white/20 active:bg-white/40 transition-all"
            >
                0
            </button>
            <button
                onClick={handleDelete}
                className="w-16 h-16 rounded-full flex items-center justify-center text-white hover:bg-white/20 active:scale-95 transition-all"
            >
                <Delete size={24} />
            </button>
        </div>

        {/* Actions */}
        {mode === 'SETUP' && step === 'ENTER' && pin.length === 4 && (
             <button onClick={handleNextStep} className="w-full bg-white text-rose-600 py-3 rounded-xl font-bold">
                 Next
             </button>
        )}
        
        {onCancel && (
            <button onClick={onCancel} className="mt-4 text-white/70 text-sm hover:text-white">
                Cancel
            </button>
        )}

      </div>
    </div>
  );
};

export default PinLock;