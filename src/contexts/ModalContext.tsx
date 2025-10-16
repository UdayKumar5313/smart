'use client';

import { createContext, useContext, useState, ReactNode } from 'react';

interface ModalContextType {
  activeModal: string | null;
  openModal: (modalId: string) => void;
  closeModal: (modalId: string) => void;
  closeAllModals: () => void;
  isModalOpen: (modalId: string) => boolean;
}

const ModalContext = createContext<ModalContextType | undefined>(undefined);

export function ModalProvider({ children }: { children: ReactNode }) {
  const [activeModal, setActiveModal] = useState<string | null>(null);

  const openModal = (modalId: string) => {
    // Close any existing modal before opening a new one
    setActiveModal(modalId);
  };

  const closeModal = (modalId: string) => {
    if (activeModal === modalId) {
      setActiveModal(null);
    }
  };

  const closeAllModals = () => {
    setActiveModal(null);
  };

  const isModalOpen = (modalId: string) => {
    return activeModal === modalId;
  };

  return (
    <ModalContext.Provider
      value={{
        activeModal,
        openModal,
        closeModal,
        closeAllModals,
        isModalOpen
      }}
    >
      {children}
    </ModalContext.Provider>
  );
}

export function useModal() {
  const context = useContext(ModalContext);
  if (context === undefined) {
    throw new Error('useModal must be used within a ModalProvider');
  }
  return context;
}