import { useId } from 'react';
import { ChevronsUpDown } from 'lucide-react';
import { useApp } from '../../context/AppContext.tsx';
import { getMemberBalance } from '../../domain/engine.ts';
import { AnimatedNumber } from '../shared/AnimatedNumber.tsx';

export function MemberSwitcher({ onSwitched }: { onSwitched?: () => void }) {
  const selectId = useId();
  const { state, activeMember, activeBalance, switchMember } = useApp();

  return (
    <div className="rounded-xl border border-slate-700/70 bg-[#151C2B]/90 p-3 shadow-sm">
      <div className="mb-2.5 flex items-center gap-2.5">
        <div
          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-semibold text-white ring-2 ring-sky-400/40 ${activeMember.avatarColor}`}
        >
          {activeMember.initials}
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold text-[#F8FAFC]">
            {activeMember.name}
          </p>
          <p className="text-xs font-medium text-[#38BDF8]">
            <AnimatedNumber value={activeBalance} /> chakra credits
          </p>
        </div>
      </div>

      <label
        htmlFor={selectId}
        className="mb-1 block text-[11px] font-medium text-slate-400"
      >
        Switch demo shinobi
      </label>
      <div className="relative">
        <select
          id={selectId}
          value={activeMember.id}
          onChange={(event) => {
            switchMember(event.target.value);
            onSwitched?.();
          }}
          className="w-full appearance-none rounded-lg border border-slate-700 bg-[#101827] py-2 pr-8 pl-2.5 text-xs font-medium text-[#F8FAFC] transition-colors hover:border-indigo-400/70 focus:border-[#38BDF8] focus:outline-none"
        >
          {state.members.map((member) => {
            const balance = getMemberBalance(state, member.id);
            return (
              <option key={member.id} value={member.id}>
                {member.name} ({balance} cr)
              </option>
            );
          })}
        </select>
        <ChevronsUpDown className="pointer-events-none absolute top-1/2 right-2.5 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
      </div>
    </div>
  );
}
