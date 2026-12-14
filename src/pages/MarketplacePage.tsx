import { useMemo, useState } from 'react';
import { Compass, RotateCcw, Search, SlidersHorizontal } from 'lucide-react';
import { useApp } from '../context/AppContext.tsx';
import {
  getOfferAvailability,
  VALID_CATEGORIES,
  VALID_DIFFICULTIES,
} from '../domain/engine.ts';
import type {
  DifficultyLevel,
  SkillCategory,
  SkillOffer,
} from '../domain/types.ts';
import { BookingModal } from '../components/marketplace/BookingModal.tsx';
import { OfferCard } from '../components/marketplace/OfferCard.tsx';
import { EmptyState } from '../components/shared/EmptyState.tsx';

type SortOption =
  | 'rating-desc'
  | 'cost-asc'
  | 'cost-desc'
  | 'availability-desc';

export function MarketplacePage() {
  const { state, activeMember } = useApp();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<
    'All' | SkillCategory
  >('All');
  const [selectedDifficulty, setSelectedDifficulty] = useState<
    'All' | DifficultyLevel
  >('All');
  const [sortBy, setSortBy] = useState<SortOption>('rating-desc');
  const [bookingOffer, setBookingOffer] = useState<SkillOffer | null>(null);

  const membersById = useMemo(
    () => new Map(state.members.map((m) => [m.id, m])),
    [state.members]
  );

  const hasActiveFilters =
    searchQuery.trim() !== '' ||
    selectedCategory !== 'All' ||
    selectedDifficulty !== 'All' ||
    sortBy !== 'rating-desc';

  const clearFilters = () => {
    setSearchQuery('');
    setSelectedCategory('All');
    setSelectedDifficulty('All');
    setSortBy('rating-desc');
  };

  const filteredOffers = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    const enriched = state.offers
      .map((offer) => {
        const mentor = membersById.get(offer.mentorId);
        const availability = getOfferAvailability(state, offer.id);
        return {
          offer,
          mentor,
          availableCount: availability.availableCount,
        };
      })
      .filter(({ offer, mentor }) => {
        if (
          selectedCategory !== 'All' &&
          offer.category !== selectedCategory
        ) {
          return false;
        }
        if (
          selectedDifficulty !== 'All' &&
          offer.difficulty !== selectedDifficulty
        ) {
          return false;
        }
        if (query) {
          const matchesTitle = offer.title.toLowerCase().includes(query);
          const matchesMentor = (mentor?.name ?? '')
            .toLowerCase()
            .includes(query);
          if (!matchesTitle && !matchesMentor) return false;
        }
        return true;
      });

    enriched.sort((a, b) => {
      if (sortBy === 'cost-asc') {
        return a.offer.creditCost - b.offer.creditCost;
      }
      if (sortBy === 'cost-desc') {
        return b.offer.creditCost - a.offer.creditCost;
      }
      if (sortBy === 'availability-desc') {
        return b.availableCount - a.availableCount;
      }
      if (b.offer.ratingAverage !== a.offer.ratingAverage) {
        return b.offer.ratingAverage - a.offer.ratingAverage;
      }
      if (b.offer.ratingCount !== a.offer.ratingCount) {
        return b.offer.ratingCount - a.offer.ratingCount;
      }
      return b.availableCount - a.availableCount;
    });

    return enriched;
  }, [
    membersById,
    searchQuery,
    selectedCategory,
    selectedDifficulty,
    sortBy,
    state,
  ]);

  return (
    <div className="space-y-6">
      {/* Mission Board Header */}
      <section className="rounded-2xl border border-indigo-400/30 bg-[#151C2B]/90 px-5 py-4 text-[#F8FAFC] shadow-lg shadow-slate-950/20">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-500/20 text-[#38BDF8] ring-1 ring-sky-400/30">
              <Compass className="h-4.5 w-4.5" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-[#F8FAFC]">
                Mission Board · Skill Marketplace
              </h2>
              <p className="text-xs text-slate-300">
                Choose a peer-led skill mission and reserve an available time
                slot
              </p>
            </div>
          </div>
          <span className="rounded-full border border-slate-700 bg-[#101827] px-3 py-1 text-xs font-medium text-sky-200">
            {state.offers.length} total missions
          </span>
        </div>
      </section>

      {/* Search, Filters & Sort Controls */}
      <section className="rounded-2xl border border-slate-200/80 bg-[#F8FAFC]/95 p-4 text-slate-900 shadow-lg shadow-slate-950/15 sm:p-5">
        <div className="grid gap-3 md:grid-cols-12">
          <div className="relative md:col-span-5">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search skills or mentors..."
              aria-label="Search skill offers"
              className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pr-3 pl-9 text-sm text-slate-900 transition-colors placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none"
            />
          </div>

          <div className="md:col-span-2">
            <select
              value={selectedCategory}
              onChange={(e) =>
                setSelectedCategory(e.target.value as 'All' | SkillCategory)
              }
              aria-label="Filter by category"
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-800 transition-colors focus:border-indigo-500 focus:outline-none"
            >
              <option value="All">All Categories</option>
              {VALID_CATEGORIES.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2">
            <select
              value={selectedDifficulty}
              onChange={(e) =>
                setSelectedDifficulty(
                  e.target.value as 'All' | DifficultyLevel
                )
              }
              aria-label="Filter by difficulty"
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-800 transition-colors focus:border-indigo-500 focus:outline-none"
            >
              <option value="All">All Levels</option>
              {VALID_DIFFICULTIES.map((difficulty) => (
                <option key={difficulty} value={difficulty}>
                  {difficulty}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-3">
            <div className="relative flex items-center">
              <SlidersHorizontal className="pointer-events-none absolute left-3 h-4 w-4 text-slate-400" />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                aria-label="Sort offers"
                className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pr-3 pl-9 text-sm text-slate-800 transition-colors focus:border-indigo-500 focus:outline-none"
              >
                <option value="rating-desc">Sort: Highest Rating</option>
                <option value="cost-asc">Sort: Lowest Credits</option>
                <option value="cost-desc">Sort: Highest Credits</option>
                <option value="availability-desc">
                  Sort: Most Open Slots
                </option>
              </select>
            </div>
          </div>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-200/80 pt-3 text-xs text-slate-500">
          <span>
            Showing{' '}
            <strong className="text-slate-800">{filteredOffers.length}</strong>{' '}
            of {state.offers.length} skill offers
          </span>
          {hasActiveFilters ? (
            <button
              type="button"
              onClick={clearFilters}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 transition-all duration-150 hover:bg-slate-100 active:scale-[0.98]"
            >
              <RotateCcw className="h-3 w-3" />
              Clear filters
            </button>
          ) : null}
        </div>
      </section>

      {/* Offer Grid */}
      {filteredOffers.length === 0 ? (
        <EmptyState
          icon={Search}
          title="No matching skill offers"
          description="Try clearing your search or broadening your category and level filters."
          action={
            <button
              type="button"
              onClick={clearFilters}
              className="rounded-xl bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition-all duration-150 hover:bg-indigo-700 active:scale-[0.98]"
            >
              Clear Filters
            </button>
          }
        />
      ) : (
        <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {filteredOffers.map(({ offer, mentor, availableCount }) => (
            <OfferCard
              key={offer.id}
              offer={offer}
              mentor={mentor}
              availableSlotsCount={availableCount}
              isOwnOffer={offer.mentorId === activeMember.id}
              onBook={() => setBookingOffer(offer)}
            />
          ))}
        </section>
      )}

      <BookingModal
        offer={bookingOffer}
        mentor={
          bookingOffer ? membersById.get(bookingOffer.mentorId) : undefined
        }
        onClose={() => setBookingOffer(null)}
      />
    </div>
  );
}
