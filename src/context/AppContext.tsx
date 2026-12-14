import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import {
  bookSession as engineBookSession,
  cancelBooking as engineCancelBooking,
  completeBooking as engineCompleteBooking,
  createOffer as engineCreateOffer,
  getMemberBalance,
  rateBooking as engineRateBooking,
  reconcileMemberWallet,
  switchMember as engineSwitchMember,
} from '../domain/engine.ts';
import type {
  AppState,
  Booking,
  CreateOfferInput,
  EngineResult,
  Member,
  SkillOffer,
} from '../domain/types.ts';
import {
  loadAppState,
  resetDemoAppState,
  saveAppState,
} from '../storage/persistence.ts';

export interface FeedbackNotice {
  id: number;
  kind: 'success' | 'error';
  message: string;
}

interface AppContextValue {
  state: AppState;
  activeMember: Member;
  activeBalance: number;
  activeWalletSummary: ReturnType<typeof reconcileMemberWallet>;
  notice: FeedbackNotice | null;
  clearNotice: () => void;
  bookSession: (offerId: string, slotId: string) => EngineResult<Booking>;
  cancelBooking: (
    bookingId: string
  ) => EngineResult<{ booking: Booking; refundAmount: number }>;
  completeBooking: (bookingId: string) => EngineResult<Booking>;
  rateBooking: (bookingId: string, rating: number) => EngineResult<Booking>;
  createOffer: (
    input: Omit<CreateOfferInput, 'mentorId'>
  ) => EngineResult<SkillOffer>;
  switchMember: (memberId: string) => EngineResult<Member>;
  resetDemo: () => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AppState>(() => loadAppState());
  const [notice, setNotice] = useState<FeedbackNotice | null>(null);

  const pushNotice = useCallback((kind: 'success' | 'error', message: string) => {
    setNotice({ id: Date.now(), kind, message });
  }, []);

  const clearNotice = useCallback(() => {
    setNotice(null);
  }, []);

  const commitResult = useCallback(
    <T,>(result: EngineResult<T>): EngineResult<T> => {
      if (result.ok) {
        saveAppState(result.state);
        setState(result.state);
        pushNotice('success', result.message);
      } else {
        pushNotice('error', result.message);
      }
      return result;
    },
    [pushNotice]
  );

  const bookSession = useCallback(
    (offerId: string, slotId: string) =>
      commitResult(
        engineBookSession(state, {
          learnerId: state.activeMemberId,
          offerId,
          slotId,
        })
      ),
    [commitResult, state]
  );

  const cancelBooking = useCallback(
    (bookingId: string) =>
      commitResult(
        engineCancelBooking(state, {
          bookingId,
          actorMemberId: state.activeMemberId,
        })
      ),
    [commitResult, state]
  );

  const completeBooking = useCallback(
    (bookingId: string) =>
      commitResult(
        engineCompleteBooking(state, {
          bookingId,
          actorMemberId: state.activeMemberId,
        })
      ),
    [commitResult, state]
  );

  const rateBooking = useCallback(
    (bookingId: string, rating: number) =>
      commitResult(
        engineRateBooking(state, {
          bookingId,
          actorMemberId: state.activeMemberId,
          rating,
        })
      ),
    [commitResult, state]
  );

  const createOffer = useCallback(
    (input: Omit<CreateOfferInput, 'mentorId'>) =>
      commitResult(
        engineCreateOffer(state, {
          ...input,
          mentorId: state.activeMemberId,
        })
      ),
    [commitResult, state]
  );

  const switchMember = useCallback(
    (memberId: string) => commitResult(engineSwitchMember(state, memberId)),
    [commitResult, state]
  );

  const resetDemo = useCallback(() => {
    const fresh = resetDemoAppState();
    setState(fresh);
    pushNotice('success', 'Demo data restored to its initial state.');
  }, [pushNotice]);

  const activeMember = useMemo(
    () =>
      state.members.find((m) => m.id === state.activeMemberId) ??
      state.members[0],
    [state.activeMemberId, state.members]
  );

  const activeBalance = useMemo(
    () => getMemberBalance(state, activeMember.id),
    [state, activeMember.id]
  );

  const activeWalletSummary = useMemo(
    () => reconcileMemberWallet(state, activeMember.id),
    [state, activeMember.id]
  );

  const value: AppContextValue = {
    state,
    activeMember,
    activeBalance,
    activeWalletSummary,
    notice,
    clearNotice,
    bookSession,
    cancelBooking,
    completeBooking,
    rateBooking,
    createOffer,
    switchMember,
    resetDemo,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useApp must be used inside an AppProvider.');
  }
  return ctx;
}
