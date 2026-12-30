/**
 * Wizard slice - manages wizard step state and basic leave configuration
 */

import { startOfDay } from 'date-fns';
import type { StateCreator } from 'zustand';
import type { Coverage, ParentRights } from '@/lib/types';
import { convertSharedWeeksToMother, getDefaultDaycareStart, getDefaultSharedWeeksToMother } from '@/lib/calculator';
import { TOTAL_WIZARD_STEPS } from '@/lib/constants';

export interface WizardSlice {
  // Wizard state
  currentStep: number;
  wizardCompleted: boolean;

  // Leave configuration
  dueDate: Date;
  rights: ParentRights;
  coverage: Coverage;
  sharedWeeksToMother: number;
  daycareStartDate: Date | null;
  daycareEnabled: boolean;
  birthDate: Date | null;
  monthlyBudgetLimit: number; // 0 = ikke satt

  // Actions
  setCurrentStep: (step: number) => void;
  nextStep: () => void;
  prevStep: () => void;
  completeWizard: () => void;
  resetWizard: () => void;

  setDueDate: (date: Date) => void;
  setRights: (rights: ParentRights) => void;
  setCoverage: (coverage: Coverage) => void;
  setSharedWeeksToMother: (weeks: number) => void;
  setDaycareStartDate: (date: Date | null) => void;
  setDaycareEnabled: (enabled: boolean) => void;
  setBirthDate: (date: Date | null) => void;
  setMonthlyBudgetLimit: (limit: number) => void;
}

const TOTAL_STEPS = TOTAL_WIZARD_STEPS;

export const createWizardSlice: StateCreator<WizardSlice, [], [], WizardSlice> = (
  set,
  get
) => ({
  // Initial state
  currentStep: 1,
  wizardCompleted: false,
  dueDate: startOfDay(new Date()),
  rights: 'both',
  coverage: 100,
  sharedWeeksToMother: getDefaultSharedWeeksToMother(100),
  daycareStartDate: getDefaultDaycareStart(new Date()),
  daycareEnabled: true,
  birthDate: null,
  monthlyBudgetLimit: 0,

  // Navigation actions
  setCurrentStep: (step) => set({ currentStep: Math.max(1, Math.min(step, TOTAL_STEPS)) }),

  nextStep: () => {
    const { currentStep } = get();
    if (currentStep < TOTAL_STEPS) {
      set({ currentStep: currentStep + 1 });
    }
  },

  prevStep: () => {
    const { currentStep } = get();
    if (currentStep > 1) {
      set({ currentStep: currentStep - 1 });
    }
  },

  completeWizard: () => set({ wizardCompleted: true }),

  resetWizard: () =>
    set({
      currentStep: 1,
      wizardCompleted: false,
      dueDate: startOfDay(new Date()),
      rights: 'both',
      coverage: 100,
      sharedWeeksToMother: getDefaultSharedWeeksToMother(100),
      daycareStartDate: getDefaultDaycareStart(new Date()),
      daycareEnabled: true,
      birthDate: null,
      monthlyBudgetLimit: 0,
    }),

  // Configuration actions
  // Datoer lagres alltid ved midnatt: kalenderen og beregningene sammenligner hele dager
  setDueDate: (value) => {
    const date = startOfDay(value);
    const { daycareEnabled, daycareStartDate, birthDate } = get();
    // Auto-update daycare date if it hasn't been manually set. Barnehageretten følger fødselsdatoen når den er kjent.
    if (daycareEnabled && daycareStartDate) {
      const defaultDaycare = getDefaultDaycareStart(birthDate ?? date);
      set({ dueDate: date, daycareStartDate: defaultDaycare });
    } else {
      set({ dueDate: date });
    }
  },

  setRights: (rights) => set({ rights }),

  setCoverage: (coverage) => {
    const { sharedWeeksToMother, coverage: oldCoverage } = get();
    // Beholder andelen ved bytte, samme regel som økonomisammenligningen bruker
    set({
      coverage,
      sharedWeeksToMother: convertSharedWeeksToMother(sharedWeeksToMother, oldCoverage, coverage),
    });
  },

  setSharedWeeksToMother: (weeks) => set({ sharedWeeksToMother: weeks }),

  setDaycareStartDate: (date) => set({ daycareStartDate: date && startOfDay(date) }),

  setDaycareEnabled: (enabled) => {
    if (enabled) {
      const { dueDate, birthDate } = get();
      set({ daycareEnabled: true, daycareStartDate: getDefaultDaycareStart(birthDate ?? dueDate) });
    } else {
      set({ daycareEnabled: false, daycareStartDate: null });
    }
  },

  setMonthlyBudgetLimit: (limit) => set({ monthlyBudgetLimit: limit }),

  setBirthDate: (value) => {
    const date = value && startOfDay(value);
    const { daycareEnabled } = get();
    // Barnehagestart baseres på faktisk fødselsdato (barnet fyller 1 år på fødselsdagen)
    if (daycareEnabled && date) {
      set({ birthDate: date, daycareStartDate: getDefaultDaycareStart(date) });
    } else if (daycareEnabled && !date) {
      // Tilbakestill til termin-basert barnehagestart
      const { dueDate } = get();
      set({ birthDate: null, daycareStartDate: getDefaultDaycareStart(dueDate) });
    } else {
      set({ birthDate: date });
    }
  },
});
