import { useState } from "react";
import { EMPTY_LISTING } from "../constants/propertyOptions";

// State and setters shared by the "list a property" and "edit listing" pages
export function useListingForm() {
  const [form, setForm] = useState(EMPTY_LISTING);
  const [errors, setErrors] = useState({});
  const [addRule, setAddRule] = useState("");

  const set = (k, v) => {
    setForm((f) => ({ ...f, [k]: v }));
    if (errors[k]) setErrors((e) => ({ ...e, [k]: "" }));
  };

  const setRule = (k, v) =>
    setForm((f) => ({ ...f, rules: { ...f.rules, [k]: v } }));

  const addAdditionalRule = () => {
    if (!addRule.trim()) return;
    setForm((f) => ({
      ...f,
      rules: {
        ...f.rules,
        additionalRules: [...f.rules.additionalRules, addRule.trim()],
      },
    }));
    setAddRule("");
  };

  const removeAdditionalRule = (i) =>
    setForm((f) => ({
      ...f,
      rules: {
        ...f.rules,
        additionalRules: f.rules.additionalRules.filter((_, idx) => idx !== i),
      },
    }));

  const toggleAmenity = (v) =>
    setForm((f) => ({
      ...f,
      amenities: f.amenities.includes(v)
        ? f.amenities.filter((x) => x !== v)
        : [...f.amenities, v],
    }));

  return {
    form,
    setForm,
    errors,
    setErrors,
    set,
    setRule,
    addRule,
    setAddRule,
    addAdditionalRule,
    removeAdditionalRule,
    toggleAmenity,
  };
}
