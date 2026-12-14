import { useId } from 'react';
import { ChevronsUpDown } from 'lucide-react';
import { useApp } from '../../context/AppContext.tsx';
import { getMemberBalance } from '../../domain/engine.ts';

export function MemberSwitcher({ onSwitched }: { onSwitched?: () => void }) {
  const selectId = useId();
  const { state, activeMember, activeBalance, switchMember } = useApp();

  return (
    <div className="rounded-xl border border-stone-200 bg-white p-3 shadow-2xs">
      <div className="mb-2 flex items-center gap-2.5">
        <div
          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-semibold text-white ${activeMember.avatarColor}`}
        >
          {activeMember.initials}
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold text-stone-900">
            {activeMember.name}
          </p>
          <p className="text-xs font-medium text-emerald-700">
            {activeBalance} credits available
          </p>
        </div>
      </div>

      <label
        htmlFor={selectId}
        className="mb-1 block text-[11px] font-medium tracking-wide text-stone-500 uppercase"
      >
        Switch Demo Member
      </label>
      <div className="relative">
        <select
          id={selectId}
          value={activeMember.id}
          onChange={(event) => {
            switchMember(event.target.value);
            onSwitched?.();
          }}
          className="w-full appearance-none rounded-lg border border-stone-200 bg-stone-50 py-2 pr-8 pl-2.5 text-xs font-medium text-stone-800 transition-colors hover:border-stone-300 focus:border-emerald-600 focus:bg-white focus:outline-none"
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
        <ChevronsUpDown className="pointer-events-none absolute top-1/2 right-2.5 h-3.5 w-3.5 -translate-y-1/2 text-stone-400" />
      </div>
    </div>
  );
}
