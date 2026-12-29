"use client";
import { useState } from "react";
import { isIndianPincode, nameToIsoCode } from "@/utils/helper";

import { LOCATION_SELECT_CLASS } from "@/constants/constants";
import { Country, State, City } from "country-state-city";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { useTranslation } from "@/context/TranslationContext";
import { cn } from "@/lib/utils";

interface LocationValues {
  country: string;
  state: string;
  city: string;
  zipCode: string;
}

interface LocationErrors {
  country?: string;
  state?: string;
  city?: string;
  zipCode?: string;
}

interface LocationSelectorProps {
  values: LocationValues;
  onChange: (field: keyof LocationValues, value: string) => void;
  errors?: LocationErrors;
  labelClassName?: string;
  /** Restrict the country dropdown to these country names. A single entry
   *  locks the country (disabled select). */
  allowedCountries?: string[];
  /** Hides the country field (the value is still kept by the parent). */
  hideCountry?: boolean;
  /** Lays state, city and pin code out in one row. */
  inlineRow?: boolean;
}

export function LocationSelector({
  values,
  onChange,
  errors,
  labelClassName = "text-xs font-bold uppercase tracking-widest",
  allowedCountries,
  hideCountry = false,
  inlineRow = false,
}: LocationSelectorProps) {
  const { t } = useTranslation();
  const [zipBlurred, setZipBlurred] = useState(false);
  const allCountries = Country.getAllCountries();
  const countryOptions = allowedCountries
    ? allCountries.filter((c) => allowedCountries.includes(c.name))
    : allCountries;
  const lockCountry = allowedCountries?.length === 1;

  const countryIso = nameToIsoCode(allCountries, values.country);
  const allStates = countryIso ? State.getStatesOfCountry(countryIso) : [];
  const stateIso = nameToIsoCode(allStates, values.state);
  const allCities = countryIso && stateIso
    ? City.getCitiesOfState(countryIso, stateIso)
    : [];

  const isIndia = countryIso === "IN";
  const showInvalidPincode =
    isIndia && !!values.zipCode && !isIndianPincode(values.zipCode) && (zipBlurred || values.zipCode.length >= 6);
  const zipError = showInvalidPincode ? t("shop.product.details.pincode.invalid") : errors?.zipCode;

  const handleCountryChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const name = e.target.value;
    onChange("country", name);
    onChange("state", "");
    onChange("city", "");
    onChange("zipCode", "");
  };

  const handleStateChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const name = e.target.value;
    onChange("state", name);
    onChange("city", "");
    onChange("zipCode", "");
  };

  const handleCityChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    onChange("city", e.target.value);
  };

  const zipField = (
      <div className={cn("space-y-2", inlineRow && "col-span-2 sm:col-span-1")}>
        <Label className={labelClassName}>{t("common.location.zipCode")}</Label>
        <Input
          placeholder={t("common.location.enterZip")}
          value={values.zipCode}
          onChange={(e) =>
            onChange("zipCode", isIndia ? e.target.value.replace(/\D/g, "").slice(0, 6) : e.target.value)
          }
          onBlur={() => setZipBlurred(true)}
          inputMode={isIndia ? "numeric" : undefined}
          aria-invalid={!!zipError}
          className="h-10 border-muted-foreground/20"
        />
        {zipError && <p className="text-xs text-destructive">{zipError}</p>}
      </div>
  );

  return (
    <div className="space-y-4">
      {/* Country */}
      {!hideCountry && (
        <div className="space-y-2">
          <Label className={labelClassName}>{t("common.location.country")}</Label>
          <div className="relative">
            <select
              className={LOCATION_SELECT_CLASS}
              value={values.country}
              onChange={handleCountryChange}
              disabled={lockCountry}
            >
              {!lockCountry && <option value="">{t("common.location.selectCountry")}</option>}
              {countryOptions.map((c) => (
                <option key={c.isoCode} value={c.name}>{c.name}</option>
              ))}
            </select>
            <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground text-xs">▾</span>
          </div>
          {errors?.country && <p className="text-xs text-destructive">{errors.country}</p>}
        </div>
      )}

      {/* State */}
      <div className={cn("grid grid-cols-2 gap-4", inlineRow && "sm:grid-cols-3")}>
        <div className="space-y-2">
          <Label className={labelClassName}>{t("common.location.state")}</Label>
          <div className="relative">
            {allStates.length > 0 ? (
              <>
                <select
                  className={LOCATION_SELECT_CLASS}
                  value={values.state}
                  onChange={handleStateChange}
                  disabled={!countryIso}
                  aria-invalid={!!errors?.state}
                >
                  <option value="">{t("common.location.selectState")}</option>
                  {allStates.map((s) => (
                    <option key={s.isoCode} value={s.name}>{s.name}</option>
                  ))}
                </select>
                <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground text-xs">▾</span>
              </>
            ) : (
              <Input
                placeholder={t("common.location.enterState")}
                value={values.state}
                onChange={(e) => onChange("state", e.target.value)}
                className="h-10 border-muted-foreground/20"
              />
            )}
          </div>
          {errors?.state && <p className="text-xs text-destructive">{errors.state}</p>}
        </div>

        {/* City - always a dropdown; disabled until a state is chosen. */}
        <div className="space-y-2">
          <Label className={labelClassName}>{t("common.location.city")}</Label>
          <div className="relative">
            <select
              className={LOCATION_SELECT_CLASS}
              value={values.city}
              onChange={handleCityChange}
              disabled={!stateIso}
              aria-invalid={!!errors?.city}
            >
              <option value="">
                {stateIso ? t("common.location.selectCity") : t("common.location.selectStateFirst")}
              </option>
              {allCities.map((c, i) => (
                <option key={`${c.name}-${i}`} value={c.name}>{c.name}</option>
              ))}
            </select>
            <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground text-xs">▾</span>
          </div>
          {errors?.city && <p className="text-xs text-destructive">{errors.city}</p>}
        </div>

        {inlineRow && zipField}
      </div>

      {!inlineRow && zipField}
    </div>
  );
}
