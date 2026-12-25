import { useEffect, useState, type FormEvent } from 'react';
import { Check, Minus, Plus, X } from 'lucide-react';
import { formatDishSummary } from '@/src/data/foodStudio';
import {
  DINING_SPACES,
  RESTAURANT_PROFILE,
  TIME_SLOTS,
} from '@/src/data/restaurant';
import type {
  DiningMode,
  DishCustomization,
  ReservationDraft,
} from '@/src/types/restaurant';

interface ReservationDrawerProps {
  open: boolean;
  onClose: () => void;
  attachedDish: DishCustomization | null;
  onDetachDish: () => void;
  savedReservation: ReservationDraft | null;
  onSaveReservation: (draft: ReservationDraft) => void;
  onClearReservation: () => void;
}

function getDefaultDate(): string {
  const date = new Date();
  date.setDate(date.getDate() + 1);
  return date.toISOString().split('T')[0];
}

function generateReferenceCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let suffix = '';
  for (let i = 0; i < 4; i++) {
    suffix += chars[Math.floor(Math.random() * chars.length)];
  }
  return `ODB-${suffix}`;
}

export default function ReservationDrawer({
  open,
  onClose,
  attachedDish,
  onDetachDish,
  savedReservation,
  onSaveReservation,
  onClearReservation,
}: ReservationDrawerProps) {
  const [diningMode, setDiningMode] = useState<DiningMode>('main-dining');
  const [date, setDate] = useState<string>(getDefaultDate);
  const [timeSlot, setTimeSlot] = useState<string>('07:30 PM');
  const [guests, setGuests] = useState<number>(4);
  const [fullName, setFullName] = useState<string>('');
  const [phone, setPhone] = useState<string>('');
  const [email, setEmail] = useState<string>('');
  const [notes, setNotes] = useState<string>('');
  const [error, setError] = useState<string>('');
  const [copied, setCopied] = useState(false);

  // Sync focus escape and body scroll lock when drawer is open
  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open, onClose]);

  if (!open) return null;

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError('');

    const trimmedName = fullName.trim();
    const trimmedEmail = email.trim();
    const trimmedPhone = phone.trim();

    if (trimmedName.length < 2) {
      setError('Please enter your full name.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setError('Please provide a valid email address.');
      return;
    }
    if (trimmedPhone.replace(/\D/g, '').length < 8) {
      setError('Please enter a valid phone or WhatsApp number.');
      return;
    }
    if (!date) {
      setError('Please choose a preferred dining date.');
      return;
    }

    const draft: ReservationDraft = {
      id: `res-${Date.now()}`,
      referenceCode: generateReferenceCode(),
      diningMode,
      date,
      timeSlot,
      guests,
      fullName: trimmedName,
      phone: trimmedPhone,
      email: trimmedEmail,
      notes: notes.trim(),
      attachedDish,
      submittedAt: new Date().toLocaleString(),
    };
    onSaveReservation(draft);
  }

  async function handleCopySummary(draft: ReservationDraft) {
    const spaceLabel =
      DINING_SPACES.find((d) => d.id === draft.diningMode)?.label ?? draft.diningMode;
    const lines = [
      `Ocean Dynasty Bali — Concept Request (${draft.referenceCode})`,
      `Experience: ${spaceLabel}`,
      `Date: ${draft.date} at ${draft.timeSlot}`,
      `Guests: ${draft.guests}`,
      `Name: ${draft.fullName}`,
      `Phone: ${draft.phone}`,
      `Email: ${draft.email}`,
      draft.attachedDish ? `Custom Dish: ${formatDishSummary(draft.attachedDish)}` : '',
      draft.notes ? `Notes: ${draft.notes}` : '',
    ]
      .filter(Boolean)
      .join('\n');

    try {
      await navigator.clipboard.writeText(lines);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  const maxGuests = diningMode === 'main-dining' ? 12 : 24;

  return (
    <div
      className="animate-drawer-backdrop fixed inset-0 z-50 flex justify-end bg-canvas/80 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="reservation-drawer-title"
    >
      <div
        className="flex-1"
        onClick={onClose}
        aria-hidden="true"
      />
      <aside className="animate-drawer-panel flex h-full w-full max-w-lg flex-col border-l border-hairline bg-surface">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-hairline px-6 py-5">
          <div>
            <p className="text-xs text-brass">Table Inquiry</p>
            <h2
              id="reservation-drawer-title"
              className="mt-0.5 font-display text-2xl font-normal text-ivory sm:text-3xl"
            >
              Reserve Your Evening
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close reservation drawer"
            className="inline-flex h-10 w-10 cursor-pointer items-center justify-center border border-hairline text-ivory transition-colors hover:border-brass"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {/* Scrollable body */}
        <div className="flex-1 overflow-y-auto px-6 py-6">
          {savedReservation ? (
            <div className="animate-editorial-in space-y-6">
              <div className="border border-jade/50 bg-jade/10 p-5">
                <div className="flex items-center gap-2 text-xs font-medium text-ivory">
                  <Check className="h-4 w-4 text-brass" aria-hidden="true" />
                  <span>Concept Reservation Recorded</span>
                </div>
                <p className="mt-2 font-display text-3xl text-ivory tabular-nums">
                  {savedReservation.referenceCode}
                </p>
                <p className="mt-2 text-xs leading-relaxed text-sand">
                  Saved locally in your browser for this unofficial redesign concept. To
                  book an actual table, contact Ocean Dynasty Bali directly at{' '}
                  <span className="text-ivory">{RESTAURANT_PROFILE.phone}</span>.
                </p>
              </div>

              <dl className="divide-y divide-hairline-subtle border-y border-hairline-subtle text-sm">
                <div className="flex justify-between gap-4 py-3">
                  <dt className="text-sand">Experience</dt>
                  <dd className="text-right text-ivory">
                    {DINING_SPACES.find((s) => s.id === savedReservation.diningMode)
                      ?.label ?? savedReservation.diningMode}
                  </dd>
                </div>
                <div className="flex justify-between gap-4 py-3">
                  <dt className="text-sand">Date &amp; Time</dt>
                  <dd className="text-right text-ivory tabular-nums">
                    {savedReservation.date} · {savedReservation.timeSlot}
                  </dd>
                </div>
                <div className="flex justify-between gap-4 py-3">
                  <dt className="text-sand">Party Size</dt>
                  <dd className="text-right text-ivory tabular-nums">
                    {savedReservation.guests} Guests
                  </dd>
                </div>
                <div className="flex justify-between gap-4 py-3">
                  <dt className="text-sand">Guest</dt>
                  <dd className="text-right text-ivory">{savedReservation.fullName}</dd>
                </div>
                {savedReservation.attachedDish && (
                  <div className="flex flex-col gap-1 py-3">
                    <dt className="text-sand">Attached Dish Specification</dt>
                    <dd className="text-xs text-brass">
                      {formatDishSummary(savedReservation.attachedDish)}
                    </dd>
                  </div>
                )}
              </dl>

              <div className="flex flex-col gap-3 sm:flex-row">
                <button
                  type="button"
                  onClick={() => handleCopySummary(savedReservation)}
                  className="flex-1 cursor-pointer border border-brass bg-brass px-4 py-3 text-xs font-semibold text-canvas transition-colors hover:bg-brass-hover"
                >
                  {copied ? 'Summary Copied' : 'Copy Inquiry Details'}
                </button>
                <button
                  type="button"
                  onClick={onClearReservation}
                  className="cursor-pointer border border-hairline px-4 py-3 text-xs font-medium text-ivory transition-colors hover:border-brass"
                >
                  Edit Request
                </button>
              </div>
            </div>
          ) : (
            <form id="reservation-form" onSubmit={handleSubmit} className="space-y-6" noValidate>
              {/* Attached Food Studio dish banner */}
              {attachedDish && (
                <div className="flex items-start justify-between gap-4 border border-hairline bg-surface-elevated p-4">
                  <div className="min-w-0">
                    <p className="text-[11px] font-medium text-brass">
                      Attached Signature Dish
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-ivory">
                      {formatDishSummary(attachedDish)}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={onDetachDish}
                    className="cursor-pointer whitespace-nowrap text-xs text-sand hover:text-ivory"
                  >
                    Remove
                  </button>
                </div>
              )}

              {/* Dining setting selector */}
              <div>
                <p className="mb-2 text-xs font-medium text-sand">Dining Setting</p>
                <div className="grid grid-cols-1 gap-2">
                  {DINING_SPACES.map((space) => {
                    const active = diningMode === space.id;
                    return (
                      <button
                        key={space.id}
                        type="button"
                        onClick={() => {
                          setDiningMode(space.id);
                          if (space.id === 'main-dining' && guests > 12) {
                            setGuests(12);
                          }
                        }}
                        aria-pressed={active}
                        className={`cursor-pointer border px-4 py-3 text-left transition-colors ${
                          active
                            ? 'border-brass bg-surface-elevated'
                            : 'border-hairline-subtle hover:border-hairline'
                        }`}
                      >
                        <div className="flex items-baseline justify-between gap-3">
                          <span className="text-sm font-medium text-ivory">
                            {space.label}
                          </span>
                          <span className="text-xs text-brass tabular-nums">
                            {space.capacity}
                          </span>
                        </div>
                        <p className="mt-0.5 text-xs text-sand">{space.setting}</p>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Date + guest count */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="res-date"
                    className="mb-1.5 block text-xs font-medium text-sand"
                  >
                    Date
                  </label>
                  <input
                    id="res-date"
                    type="date"
                    value={date}
                    min={new Date().toISOString().split('T')[0]}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full border border-hairline bg-canvas px-3.5 py-2.5 text-sm text-ivory tabular-nums focus:border-brass focus:outline-none"
                    required
                  />
                </div>
                <div>
                  <span className="mb-1.5 block text-xs font-medium text-sand">
                    Guests
                  </span>
                  <div className="flex items-center justify-between border border-hairline bg-canvas px-2 py-1.5">
                    <button
                      type="button"
                      onClick={() => setGuests((g) => Math.max(1, g - 1))}
                      aria-label="Decrease guest count"
                      className="inline-flex h-8 w-8 cursor-pointer items-center justify-center text-ivory hover:text-brass"
                    >
                      <Minus className="h-4 w-4" aria-hidden="true" />
                    </button>
                    <span className="text-sm font-medium text-ivory tabular-nums">
                      {guests} {guests === 1 ? 'Guest' : 'Guests'}
                    </span>
                    <button
                      type="button"
                      onClick={() => setGuests((g) => Math.min(maxGuests, g + 1))}
                      aria-label="Increase guest count"
                      className="inline-flex h-8 w-8 cursor-pointer items-center justify-center text-ivory hover:text-brass"
                    >
                      <Plus className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </div>

              {/* Time slots */}
              <div>
                <span className="mb-2 block text-xs font-medium text-sand">
                  Preferred Seating (Open 10:00 AM – 10:00 PM)
                </span>
                <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
                  {TIME_SLOTS.map((slot) => (
                    <button
                      key={slot}
                      type="button"
                      onClick={() => setTimeSlot(slot)}
                      aria-pressed={timeSlot === slot}
                      className={`cursor-pointer border py-2 text-xs tabular-nums transition-colors ${
                        timeSlot === slot
                          ? 'border-brass bg-brass font-semibold text-canvas'
                          : 'border-hairline-subtle text-sand hover:border-hairline hover:text-ivory'
                      }`}
                    >
                      {slot}
                    </button>
                  ))}
                </div>
              </div>

              {/* Contact fields */}
              <div className="space-y-4">
                <div>
                  <label
                    htmlFor="res-name"
                    className="mb-1.5 block text-xs font-medium text-sand"
                  >
                    Full Name
                  </label>
                  <input
                    id="res-name"
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Your name"
                    autoComplete="name"
                    className="w-full border border-hairline bg-canvas px-3.5 py-2.5 text-sm text-ivory placeholder:text-sand-dim focus:border-brass focus:outline-none"
                    required
                  />
                </div>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="res-phone"
                      className="mb-1.5 block text-xs font-medium text-sand"
                    >
                      Phone / WhatsApp
                    </label>
                    <input
                      id="res-phone"
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+62 ..."
                      autoComplete="tel"
                      className="w-full border border-hairline bg-canvas px-3.5 py-2.5 text-sm text-ivory placeholder:text-sand-dim focus:border-brass focus:outline-none"
                      required
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="res-email"
                      className="mb-1.5 block text-xs font-medium text-sand"
                    >
                      Email
                    </label>
                    <input
                      id="res-email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      autoComplete="email"
                      className="w-full border border-hairline bg-canvas px-3.5 py-2.5 text-sm text-ivory placeholder:text-sand-dim focus:border-brass focus:outline-none"
                      required
                    />
                  </div>
                </div>
                <div>
                  <label
                    htmlFor="res-notes"
                    className="mb-1.5 block text-xs font-medium text-sand"
                  >
                    Occasion or Dietary Notes (Optional)
                  </label>
                  <textarea
                    id="res-notes"
                    rows={3}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Allergies, preferred room setup, or celebration notes"
                    className="w-full resize-none border border-hairline bg-canvas px-3.5 py-2.5 text-sm text-ivory placeholder:text-sand-dim focus:border-brass focus:outline-none"
                  />
                </div>
              </div>

              {error && (
                <p
                  role="alert"
                  className="border border-[#a3351d] bg-[#a3351d]/15 px-3.5 py-2.5 text-xs text-ivory"
                >
                  {error}
                </p>
              )}

              <p className="text-[11px] leading-relaxed text-sand-dim">
                Demo concept notice: submitting records a local confirmation card in your
                browser and does not send a live reservation to Ocean Dynasty Bali.
              </p>
            </form>
          )}
        </div>

        {/* Sticky submit footer */}
        {!savedReservation && (
          <div className="border-t border-hairline px-6 py-4">
            <button
              type="submit"
              form="reservation-form"
              className="w-full cursor-pointer border border-brass bg-brass py-3.5 text-xs font-semibold tracking-[0.06em] text-canvas transition-colors hover:bg-brass-hover"
            >
              Confirm Concept Request
            </button>
          </div>
        )}
      </aside>
    </div>
  );
}
