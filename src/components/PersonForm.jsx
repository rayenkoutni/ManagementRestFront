import React, { useEffect, useMemo, useState } from "react";

function validate(form) {
  const errors = {};

  if (!form.name.trim()) errors.name = "Name is required.";
  if (!form.email.trim()) errors.email = "Email is required.";

  // basic email check (lightweight; not over-strict)
  if (form.email.trim() && !/^\S+@\S+\.\S+$/.test(form.email.trim())) {
    errors.email = "Enter a valid email address.";
  }

  if (form.age === "" || form.age === null || typeof form.age === "undefined") {
    errors.age = "Age is required.";
  } else {
    const n = Number(form.age);
    if (!Number.isFinite(n) || n < 0 || n > 130) errors.age = "Age must be a number between 0 and 130.";
  }

  if (!form.phone.trim()) errors.phone = "Phone is required.";

  return errors;
}

const PersonForm = ({ person, onSave, onClose, busy = false }) => {
  const isEdit = Boolean(person?.id);

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    age: "",
    phone: "",
  });

  const [touched, setTouched] = useState({});
  const [submitError, setSubmitError] = useState("");

  useEffect(() => {
    if (person) {
      setFormData({
        name: person.name ?? "",
        email: person.email ?? "",
        age: person.age ?? "",
        phone: person.phone ?? "",
      });
    } else {
      setFormData({ name: "", email: "", age: "", phone: "" });
    }
    setTouched({});
    setSubmitError("");
  }, [person]);

  const errors = useMemo(() => validate(formData), [formData]);
  const canSubmit = Object.keys(errors).length === 0 && !busy;

  const onFieldChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const onFieldBlur = (e) => {
    setTouched((prev) => ({ ...prev, [e.target.name]: true }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitError("");

    const nextTouched = { name: true, email: true, age: true, phone: true };
    setTouched(nextTouched);

    const nextErrors = validate(formData);
    if (Object.keys(nextErrors).length > 0) return;

    const payload = {
      ...formData,
      age: Number.parseInt(String(formData.age), 10),
    };

    if (isEdit) payload.id = person.id;

    try {
      await onSave(payload);
    } catch (err) {
      setSubmitError(err?.message || "Something went wrong while saving.");
    }
  };

  return (
    <div
      className="pm-overlay"
      role="dialog"
      aria-modal="true"
      aria-label={isEdit ? "Edit person" : "Add person"}
      onMouseDown={(e) => {
        // Click outside drawer to close (only if the backdrop itself is clicked)
        if (e.target.classList.contains("pm-overlay")) onClose();
      }}
    >
      <div className="pm-drawer">
        <div className="pm-drawerhead">
          <div>
            <h2>{isEdit ? "Edit person" : "Add person"}</h2>
            <p>
              {isEdit ? "Update the profile details and save." : "Create a new person profile in your workspace."}
            </p>
          </div>

          <button type="button" className="pm-btn pm-btn-ghost" onClick={onClose} aria-label="Close">
            ✕
          </button>
        </div>

        <form className="pm-form" onSubmit={handleSubmit}>
          <div className="pm-field">
            <label htmlFor="name">Name</label>
            <input
              id="name"
              name="name"
              placeholder="e.g. Maya Patel"
              value={formData.name}
              onChange={onFieldChange}
              onBlur={onFieldBlur}
              autoFocus
              autoComplete="name"
            />
            {touched.name && errors.name && <div className="pm-error">{errors.name}</div>}
          </div>

          <div className="pm-field">
            <label htmlFor="email">Email</label>
            <input
              id="email"
              name="email"
              placeholder="maya@company.com"
              value={formData.email}
              onChange={onFieldChange}
              onBlur={onFieldBlur}
              autoComplete="email"
            />
            {touched.email && errors.email && <div className="pm-error">{errors.email}</div>}
          </div>

          <div className="pm-grid2">
            <div className="pm-field">
              <label htmlFor="age">Age</label>
              <input
                id="age"
                name="age"
                type="number"
                placeholder="e.g. 28"
                value={formData.age}
                onChange={onFieldChange}
                onBlur={onFieldBlur}
                min="0"
                max="130"
              />
              {touched.age && errors.age && <div className="pm-error">{errors.age}</div>}
            </div>

            <div className="pm-field">
              <label htmlFor="phone">Phone</label>
              <input
                id="phone"
                name="phone"
                placeholder="e.g. +1 555 123 4567"
                value={formData.phone}
                onChange={onFieldChange}
                onBlur={onFieldBlur}
                autoComplete="tel"
              />
              {touched.phone && errors.phone && <div className="pm-error">{errors.phone}</div>}
            </div>
          </div>

          <div className="pm-help">
            Tip: keep names consistent — this improves search and deduping later.
          </div>

          {submitError && <div className="pm-error">{submitError}</div>}

          <div className="pm-formactions">
            <button type="button" className="pm-btn" onClick={onClose} disabled={busy}>
              Cancel
            </button>
            <button type="submit" className="pm-btn pm-btn-primary" disabled={!canSubmit}>
              {busy ? "Saving…" : isEdit ? "Save changes" : "Create person"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default PersonForm;
