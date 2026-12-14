import { useEffect, useState, type FormEvent } from 'react';
import { AlertCircle, CalendarPlus, Plus, Trash2, X } from 'lucide-react';
import { useApp } from '../../context/AppContext.tsx';
import { VALID_CATEGORIES, VALID_DIFFICULTIES } from '../../domain/engine.ts';
import { SEVEN_DAYS_MS } from '../../domain/seed.ts';
import type {
  DifficultyLevel,
  SessionDuration,
  SkillCategory,
} from '../../domain/types.ts';
import { formatSlotRange, toDateTimeLocalValue } from '../../utils/format.ts';

const HOUR_MS = 60 * 60 * 1000;

export function TeachSkillModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const { activeMember, createOffer } = useApp();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<SkillCategory>('Programming');
  const [difficulty, setDifficulty] = useState<DifficultyLevel>('Beginner');
  const [durationMinutes, setDurationMinutes] = useState<SessionDuration>(30);
  const [creditCostInput, setCreditCostInput] = useState<string>('2');
  const [slotInput, setSlotInput] = useState(() =>
    toDateTimeLocalValue(Date.now() + 4 * HOUR_MS)
  );
  const [slotTimestamps, setSlotTimestamps] = useState<number[]>([]);
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    setFormError(null);
  }, [activeMember.id, open]);

  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const addSlotTimestamp = (timestamp: number) => {
    const now = Date.now();
    if (!Number.isFinite(timestamp)) {
      setFormError('Please select a valid date and time.');
      return;
    }
    if (timestamp <= now) {
      setFormError('Time slots must be in the future.');
      return;
    }
    if (timestamp > now + SEVEN_DAYS_MS) {
      setFormError('Time slots must be within the next 7 days.');
      return;
    }
    const durationMs = durationMinutes * 60 * 1000;
    const overlaps = slotTimestamps.some(
      (existing) =>
        timestamp < existing + durationMs && existing < timestamp + durationMs
    );
    if (overlaps) {
      setFormError('This slot overlaps with another slot you added.');
      return;
    }
    setFormError(null);
    setSlotTimestamps((prev) => [...prev, timestamp].sort((a, b) => a - b));
  };

  const handleAddInputSlot = () => {
    const parsed = new Date(slotInput).getTime();
    addSlotTimestamp(parsed);
  };

  const handleAddPresetSlot = (offsetHours: number) => {
    const rounded =
      Math.ceil((Date.now() + offsetHours * HOUR_MS) / (15 * 60 * 1000)) *
      (15 * 60 * 1000);
    addSlotTimestamp(rounded);
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const parsedCost =
      creditCostInput.trim() === '' ? NaN : Number(creditCostInput);
    const result = createOffer({
      title,
      description,
      category,
      difficulty,
      durationMinutes,
      creditCost: parsedCost,
      slotStartTimes: slotTimestamps,
    });

    if (!result.ok) {
      setFormError(result.message);
      return;
    }

    setFormError(null);
    setTitle('');
    setDescription('');
    setCategory('Programming');
    setDifficulty('Beginner');
    setDurationMinutes(30);
    setCreditCostInput('2');
    setSlotTimestamps([]);
    setSlotInput(toDateTimeLocalValue(Date.now() + 4 * HOUR_MS));
    onClose();
  };

  const minDateTime = toDateTimeLocalValue(Date.now() + 5 * 60 * 1000);
  const maxDateTime = toDateTimeLocalValue(Date.now() + SEVEN_DAYS_MS);

  return (
    <div
      className="animate-backdrop-enter fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="teach-skill-modal-title"
    >
      <div className="animate-modal-enter max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-indigo-400/30 bg-white p-6 text-slate-900 shadow-2xl">
        <div className="mb-4 flex items-start justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
              <CalendarPlus className="h-4.5 w-4.5" />
            </div>
            <div>
              <h2
                id="teach-skill-modal-title"
                className="text-base font-semibold text-slate-900"
              >
                Create Skill Offer
              </h2>
              <p className="text-xs text-slate-500">
                Publishing as {activeMember.name}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close offer modal"
            className="rounded-lg p-1 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="offer-title"
              className="mb-1 block text-xs font-medium text-slate-700"
            >
              Skill Title
            </label>
            <input
              id="offer-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Intro to SQL Joins"
              className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 text-sm text-slate-900 transition-colors focus:border-indigo-500 focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="offer-description"
              className="mb-1 block text-xs font-medium text-slate-700"
            >
              Description
            </label>
            <textarea
              id="offer-description"
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe what learners will gain in this session..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 text-sm text-slate-900 transition-colors focus:border-indigo-500 focus:bg-white focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="offer-category"
                className="mb-1 block text-xs font-medium text-slate-700"
              >
                Category
              </label>
              <select
                id="offer-category"
                value={category}
                onChange={(e) => setCategory(e.target.value as SkillCategory)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 text-sm text-slate-800 transition-colors focus:border-indigo-500 focus:bg-white focus:outline-none"
              >
                {VALID_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="offer-difficulty"
                className="mb-1 block text-xs font-medium text-slate-700"
              >
                Skill Level
              </label>
              <select
                id="offer-difficulty"
                value={difficulty}
                onChange={(e) =>
                  setDifficulty(e.target.value as DifficultyLevel)
                }
                className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 text-sm text-slate-800 transition-colors focus:border-indigo-500 focus:bg-white focus:outline-none"
              >
                {VALID_DIFFICULTIES.map((diff) => (
                  <option key={diff} value={diff}>
                    {diff}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="offer-duration"
                className="mb-1 block text-xs font-medium text-slate-700"
              >
                Session Duration
              </label>
              <select
                id="offer-duration"
                value={durationMinutes}
                onChange={(e) =>
                  setDurationMinutes(Number(e.target.value) as SessionDuration)
                }
                className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 text-sm text-slate-800 transition-colors focus:border-indigo-500 focus:bg-white focus:outline-none"
              >
                <option value={30}>30 minutes</option>
                <option value={60}>60 minutes</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="offer-cost"
                className="mb-1 block text-xs font-medium text-slate-700"
              >
                Credit Cost (1–5)
              </label>
              <input
                id="offer-cost"
                type="number"
                min={1}
                max={5}
                step={1}
                value={creditCostInput}
                onChange={(e) => setCreditCostInput(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 text-sm text-slate-900 transition-colors focus:border-indigo-500 focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          {/* Slot Builder */}
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
            <label
              htmlFor="offer-slot-picker"
              className="mb-1.5 block text-xs font-semibold text-slate-700"
            >
              Open Time Slots (Next 7 Days)
            </label>
            <div className="flex flex-col gap-2 sm:flex-row">
              <input
                id="offer-slot-picker"
                type="datetime-local"
                min={minDateTime}
                max={maxDateTime}
                value={slotInput}
                onChange={(e) => setSlotInput(e.target.value)}
                className="min-w-0 flex-1 rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-xs text-slate-900 focus:border-indigo-500 focus:outline-none"
              />
              <button
                type="button"
                onClick={handleAddInputSlot}
                className="inline-flex items-center justify-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-800 transition-all duration-150 hover:bg-slate-100 active:scale-[0.98]"
              >
                <Plus className="h-3.5 w-3.5" />
                Add Slot
              </button>
            </div>

            <div className="mt-2 flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => handleAddPresetSlot(3)}
                className="rounded-md border border-slate-200 bg-white px-2 py-1 text-[11px] font-medium text-slate-600 transition-colors hover:bg-slate-100"
              >
                +3 hrs
              </button>
              <button
                type="button"
                onClick={() => handleAddPresetSlot(24)}
                className="rounded-md border border-slate-200 bg-white px-2 py-1 text-[11px] font-medium text-slate-600 transition-colors hover:bg-slate-100"
              >
                +1 day
              </button>
              <button
                type="button"
                onClick={() => handleAddPresetSlot(48)}
                className="rounded-md border border-slate-200 bg-white px-2 py-1 text-[11px] font-medium text-slate-600 transition-colors hover:bg-slate-100"
              >
                +2 days
              </button>
            </div>

            {slotTimestamps.length === 0 ? (
              <p className="mt-2.5 text-xs text-slate-500">
                Add at least one upcoming time slot before publishing.
              </p>
            ) : (
              <ul className="mt-3 space-y-1.5">
                {slotTimestamps.map((ts) => (
                  <li
                    key={ts}
                    className="flex items-center justify-between gap-2 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-800"
                  >
                    <span>
                      {formatSlotRange(ts, ts + durationMinutes * 60 * 1000)}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setSlotTimestamps((prev) =>
                          prev.filter((item) => item !== ts)
                        )
                      }
                      aria-label="Remove slot"
                      className="rounded p-1 text-slate-400 transition-colors hover:bg-rose-50 hover:text-rose-600"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {formError ? (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs font-medium text-rose-800"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
              <span>{formError}</span>
            </div>
          ) : null}

          <div className="flex flex-col-reverse gap-2 border-t border-slate-100 pt-4 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-all duration-150 hover:bg-slate-50 active:scale-[0.98]"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-xl bg-indigo-600 px-5 py-2 text-sm font-semibold text-white shadow-2xs transition-all duration-150 hover:bg-indigo-700 active:scale-[0.98]"
            >
              Publish Skill Offer
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
