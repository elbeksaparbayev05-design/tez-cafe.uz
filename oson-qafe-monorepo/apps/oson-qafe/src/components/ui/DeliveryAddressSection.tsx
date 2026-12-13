import React, { useEffect, useId, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  Briefcase,
  Check,
  CheckCircle2,
  Home,
  MapPin,
  Palmtree,
  Plus,
  Save,
  Trash2,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';

const QUICK_PRESETS = [
  { label: 'Uy', placeholder: 'Uy manzilini kiriting (ko‘cha, uy, xonadon)...', icon: Home },
  { label: 'Ofis', placeholder: 'Ofis manzilini kiriting (bino, qavat, xona)...', icon: Briefcase },
  {
    label: 'Dam olish uyi',
    placeholder: 'Dam olish uyi manzilini kiriting...',
    icon: Palmtree,
  },
] as const;

interface DeliveryAddressSectionProps {
  compact?: boolean;
  onSaved?: () => void;
  onDraftChange?: (draft: { label: string; street: string }) => void;
}

export const DeliveryAddressSection: React.FC<DeliveryAddressSectionProps> = ({
  compact = false,
  onSaved,
  onDraftChange,
}) => {
  const {
    addresses,
    selectedAddressId,
    setSelectedAddressId,
    upsertAddress,
    removeAddress,
  } = useApp();

  const inputId = useId();
  const customLabelId = useId();
  const inputRef = useRef<HTMLInputElement>(null);

  const selectedAddress = useMemo(
    () => addresses.find((a) => a.id === selectedAddressId) ?? null,
    [addresses, selectedAddressId],
  );

  const [activeLabel, setActiveLabel] = useState<string>(() => selectedAddress?.label || 'Uy');
  const [customMode, setCustomMode] = useState(false);
  const [customLabel, setCustomLabel] = useState('');
  const [streetInput, setStreetInput] = useState<string>(() => selectedAddress?.street || '');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [justSaved, setJustSaved] = useState(false);

  useEffect(() => {
    onDraftChange?.({
      label: customMode ? customLabel.trim() || 'Boshqa' : activeLabel,
      street: streetInput,
    });
  }, [activeLabel, customMode, customLabel, streetInput, onDraftChange]);

  const effectiveLabel = customMode ? customLabel.trim() || 'Boshqa' : activeLabel;

  const activePlaceholder = useMemo(() => {
    if (customMode) {
      return 'Manzilni kiriting (ko‘cha, uy yoki mo‘ljal)...';
    }
    const preset = QUICK_PRESETS.find((p) => p.label === activeLabel);
    return preset?.placeholder ?? 'Ko‘cha, uy yoki mo‘ljalni kiriting...';
  }, [activeLabel, customMode]);

  const customSavedAddresses = useMemo(
    () =>
      addresses.filter(
        (addr) => !QUICK_PRESETS.some((p) => p.label.toLowerCase() === addr.label.toLowerCase()),
      ),
    [addresses],
  );

  const handleSelectPreset = (presetLabel: string) => {
    setCustomMode(false);
    setErrorMsg(null);
    setJustSaved(false);
    setActiveLabel(presetLabel);

    const existing = addresses.find(
      (a) => a.label.toLowerCase() === presetLabel.toLowerCase(),
    );
    if (existing) {
      setSelectedAddressId(existing.id);
      setStreetInput(existing.street);
    } else {
      const wasShowingOtherSaved =
        selectedAddress && streetInput.trim() === selectedAddress.street.trim();
      if (wasShowingOtherSaved) {
        setStreetInput('');
      }
      window.setTimeout(() => inputRef.current?.focus(), 20);
    }
  };

  const handleSelectCustomSaved = (addrId: string, label: string, street: string) => {
    setCustomMode(false);
    setErrorMsg(null);
    setJustSaved(false);
    setActiveLabel(label);
    setSelectedAddressId(addrId);
    setStreetInput(street);
  };

  const handleEnableCustomMode = () => {
    setCustomMode(true);
    setErrorMsg(null);
    setJustSaved(false);
    setCustomLabel('');
    if (selectedAddress && streetInput.trim() === selectedAddress.street.trim()) {
      setStreetInput('');
    }
    window.setTimeout(() => inputRef.current?.focus(), 20);
  };

  const handleSaveAddress = (e?: React.FormEvent) => {
    e?.preventDefault();
    const cleanedStreet = streetInput.trim();
    if (cleanedStreet.length < 3) {
      setJustSaved(false);
      setErrorMsg('Iltimos, yetkazib berish manzilini kiriting (kamida 3 ta belgi).');
      inputRef.current?.focus();
      return;
    }

    const saved = upsertAddress(effectiveLabel, cleanedStreet);
    setActiveLabel(saved.label);
    setCustomMode(false);
    setErrorMsg(null);
    setJustSaved(true);
    onSaved?.();
  };

  const handleDeleteAddress = (e: React.MouseEvent, id: string, wasActive: boolean) => {
    e.stopPropagation();
    removeAddress(id);
    setJustSaved(false);
    if (wasActive) {
      setStreetInput('');
      window.setTimeout(() => inputRef.current?.focus(), 20);
    }
  };

  return (
    <div
      className={
        compact
          ? 'space-y-4'
          : 'rounded-3xl bg-white dark:bg-[#171B20] border border-[#EAECEF] dark:border-white/[0.06] p-5 space-y-4 shadow-xs'
      }
    >
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-display text-base font-bold text-[#111318] dark:text-white flex items-center gap-2">
          <MapPin size={17} className="text-[#D97706] dark:text-[#FFC107] shrink-0" />
          <span>Yetkazib berish manzili</span>
        </h2>

        {justSaved ? (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#DCFCE7] dark:bg-[#75B943]/15 border border-[#BBF7D0] dark:border-[#75B943]/30 px-2.5 py-1 text-[11px] font-bold text-[#15803D] dark:text-[#75B943]">
            <CheckCircle2 size={13} />
            <span>Manzil saqlandi</span>
          </span>
        ) : selectedAddress ? (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FFFDF5] dark:bg-[#FFC107]/12 border border-[#FFC107]/50 px-2.5 py-1 text-[11px] font-bold text-[#B45309] dark:text-[#FFC107]">
            <Check size={12} strokeWidth={3} />
            <span>Tanlangan: {selectedAddress.label}</span>
          </span>
        ) : null}
      </div>

      {/* Address Input + Save Action */}
      <div className="space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <label
            htmlFor={inputId}
            className="text-xs font-semibold text-[#6B7280] dark:text-[#A0A5AD]"
          >
            Manzilni kiriting
          </label>
          <span className="text-[11px] font-semibold text-[#D97706] dark:text-[#FFC107]">
            Turi: {effectiveLabel}
          </span>
        </div>

        {customMode && (
          <div>
            <label htmlFor={customLabelId} className="sr-only">
              Manzil nomi
            </label>
            <input
              id={customLabelId}
              type="text"
              value={customLabel}
              onChange={(e) => {
                setCustomLabel(e.target.value);
                setErrorMsg(null);
              }}
              placeholder="Manzil nomi (masalan: Sport zal, O‘qish)..."
              className="w-full rounded-xl bg-[#F8F9FB] dark:bg-[#111418] border border-[#EAECEF] dark:border-white/10 focus:border-[#FFC107] px-3.5 py-2 text-xs text-[#111318] dark:text-white placeholder-[#9CA3AF] focus:outline-none"
            />
          </div>
        )}

        <div className="flex flex-col sm:flex-row gap-2.5">
          <input
            ref={inputRef}
            id={inputId}
            type="text"
            value={streetInput}
            onChange={(e) => {
              setStreetInput(e.target.value);
              if (errorMsg) setErrorMsg(null);
              if (justSaved) setJustSaved(false);
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                handleSaveAddress();
              }
            }}
            placeholder={activePlaceholder}
            className="flex-1 min-w-0 rounded-2xl bg-[#F8F9FB] dark:bg-[#111418] border border-[#EAECEF] dark:border-white/10 focus:border-[#FFC107] px-4 py-2.5 text-sm text-[#111318] dark:text-white placeholder-[#9CA3AF] focus:outline-none transition-colors"
          />

          <button
            type="button"
            onClick={() => handleSaveAddress()}
            className="h-10.5 sm:h-auto px-4 rounded-2xl bg-[#FFC107] hover:bg-[#FFB300] text-[#111318] text-xs font-extrabold inline-flex items-center justify-center gap-1.5 shrink-0 shadow-xs transition-colors cursor-pointer"
          >
            <Save size={14} />
            <span>Manzilni saqlash</span>
          </button>
        </div>

        {errorMsg && (
          <p
            role="alert"
            className="text-xs font-semibold text-red-600 dark:text-red-400 flex items-center gap-1.5"
          >
            <AlertCircle size={14} className="shrink-0" />
            <span>{errorMsg}</span>
          </p>
        )}
      </div>

      {/* Quick Preset & Saved Address Chips */}
      <div className="space-y-2 pt-1">
        <p className="text-[11px] font-medium text-[#6B7280] dark:text-[#A0A5AD]">
          Tezkor tanlash:
        </p>
        <div className="flex flex-wrap items-center gap-2">
          {QUICK_PRESETS.map((preset) => {
            const Icon = preset.icon;
            const saved = addresses.find(
              (a) => a.label.toLowerCase() === preset.label.toLowerCase(),
            );
            const isActive =
              !customMode &&
              (saved
                ? saved.id === selectedAddress?.id
                : activeLabel.toLowerCase() === preset.label.toLowerCase());

            return (
              <div
                key={preset.label}
                className={`inline-flex items-center rounded-2xl border transition-all max-w-full ${
                  isActive
                    ? 'bg-[#FFFDF5] dark:bg-[#FFC107]/12 border-[#FFC107] ring-1 ring-[#FFC107] text-[#111318] dark:text-white'
                    : 'bg-[#F8F9FB] dark:bg-[#111418] border-[#EAECEF] dark:border-white/[0.08] text-[#6B7280] dark:text-[#A0A5AD] hover:border-[#D1D5DB] dark:hover:border-white/20 hover:text-[#111318] dark:hover:text-white'
                }`}
              >
                <button
                  type="button"
                  onClick={() => handleSelectPreset(preset.label)}
                  title={saved ? saved.street : `${preset.label} manzilini kiritish`}
                  className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-bold cursor-pointer min-w-0"
                >
                  <Icon
                    size={13}
                    className={
                      isActive
                        ? 'text-[#D97706] dark:text-[#FFC107] shrink-0'
                        : 'shrink-0'
                    }
                  />
                  <span className="shrink-0">{preset.label}</span>
                  {saved && (
                    <span className="text-[10.5px] font-medium opacity-75 truncate max-w-[115px] sm:max-w-[150px]">
                      • {saved.street}
                    </span>
                  )}
                </button>
                {saved && (
                  <button
                    type="button"
                    onClick={(e) => handleDeleteAddress(e, saved.id, isActive)}
                    aria-label={`${preset.label} manzilini o‘chirish`}
                    title="Manzilni o‘chirish"
                    className="pr-2.5 pl-1 py-2 text-[#9CA3AF] hover:text-[#EF4444] transition-colors cursor-pointer shrink-0"
                  >
                    <Trash2 size={12} />
                  </button>
                )}
              </div>
            );
          })}

          {customSavedAddresses.map((addr) => {
            const isActive = !customMode && addr.id === selectedAddress?.id;
            return (
              <div
                key={addr.id}
                className={`inline-flex items-center rounded-2xl border transition-all max-w-full ${
                  isActive
                    ? 'bg-[#FFFDF5] dark:bg-[#FFC107]/12 border-[#FFC107] ring-1 ring-[#FFC107] text-[#111318] dark:text-white'
                    : 'bg-[#F8F9FB] dark:bg-[#111418] border-[#EAECEF] dark:border-white/[0.08] text-[#6B7280] dark:text-[#A0A5AD] hover:border-[#D1D5DB] dark:hover:border-white/20 hover:text-[#111318] dark:hover:text-white'
                }`}
              >
                <button
                  type="button"
                  onClick={() => handleSelectCustomSaved(addr.id, addr.label, addr.street)}
                  title={addr.street}
                  className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-bold cursor-pointer min-w-0"
                >
                  <MapPin
                    size={13}
                    className={
                      isActive
                        ? 'text-[#D97706] dark:text-[#FFC107] shrink-0'
                        : 'shrink-0'
                    }
                  />
                  <span className="shrink-0">{addr.label}</span>
                  <span className="text-[10.5px] font-medium opacity-75 truncate max-w-[115px] sm:max-w-[150px]">
                    • {addr.street}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={(e) => handleDeleteAddress(e, addr.id, isActive)}
                  aria-label={`${addr.label} manzilini o‘chirish`}
                  title="Manzilni o‘chirish"
                  className="pr-2.5 pl-1 py-2 text-[#9CA3AF] hover:text-[#EF4444] transition-colors cursor-pointer shrink-0"
                >
                  <Trash2 size={12} />
                </button>
              </div>
            );
          })}

          <button
            type="button"
            onClick={handleEnableCustomMode}
            className={`inline-flex items-center gap-1 rounded-2xl border px-3 py-2 text-xs font-bold transition-all cursor-pointer ${
              customMode
                ? 'bg-[#FFFDF5] dark:bg-[#FFC107]/12 border-[#FFC107] ring-1 ring-[#FFC107] text-[#111318] dark:text-white'
                : 'bg-[#F8F9FB] dark:bg-[#111418] border-dashed border-[#D1D5DB] dark:border-white/15 text-[#6B7280] dark:text-[#A0A5AD] hover:border-[#FFC107] hover:text-[#111318] dark:hover:text-white'
            }`}
          >
            <Plus size={13} />
            <span>Boshqa</span>
          </button>
        </div>
      </div>
    </div>
  );
};
