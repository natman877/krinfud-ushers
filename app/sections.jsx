"use client";

import { useEffect, useRef, useState } from "react";

export const DEMO_EMAIL = "admin@example.com";
export const DEMO_PASSWORD = "DemoOnly!2026";
export const DEMO_ADMIN_ID = "admin-owner";

const STATUSES = [
  "Submitted",
  "Under review",
  "Shortlisted",
  "Approved",
  "Rejected",
  "Withdrawn",
];

export const ADMIN_ROLES = ["Super admin", "Recruiter", "Viewer"];

export function availabilityText(draft) {
  if (draft.fullEvent) return "Full event — start to finish";

  if (!draft.availableFrom || !draft.availableUntil) {
    return "Not selected";
  }

  return `${draft.availableFrom} – ${draft.availableUntil}${
    draft.availableUntil < draft.availableFrom
      ? " (ends next day)"
      : ""
  }`;
}

function downloadText(
  text,
  filename,
  type = "text/plain;charset=utf-8"
) {
  const url = URL.createObjectURL(new Blob([text], { type }));
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function ReviewGroup({ title, step, values, onEdit }) {
  return (
    <section className="review-group">
      <div className="panel-heading">
        <h2>{title}</h2>
        <button
          type="button"
          className="text-button"
          onClick={() => onEdit(step)}
          aria-label={`Edit ${title.toLowerCase()}`}
        >
          Edit
        </button>
      </div>

      <dl>
        {values.map(([label, value]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{value || "Not provided"}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

export function ReviewApplication({
  draft,
  files,
  onEdit,
  confirmed,
  onConfirm,
  error,
}) {
  const languages = draft.languages.map((language) =>
    language === "Other" ? draft.otherLanguage : language
  );

  return (
    <>
      <div className="review-groups">
        <ReviewGroup
          title="Personal information"
          step={0}
          onEdit={onEdit}
          values={[
            ["Full name", draft.fullName],
            ["Email", draft.email],
            ["Phone", draft.phone],
            ["Date of birth", draft.birth],
            ["Gender", draft.gender],
            ["Subcity", draft.subcity],
            ["Emergency contact", draft.emergencyName],
            ["Emergency phone", draft.emergencyPhone],
          ]}
        />

        <ReviewGroup
          title="Experience"
          step={1}
          onEdit={onEdit}
          values={[
            ["Ushering experience", draft.experience],
            ...(draft.experience === "Yes"
              ? [["Experience details", draft.experienceDetails]]
              : []),
            ["Education", draft.education],
            ["Occupation", draft.occupation],
            ["Languages", languages.join(", ")],
            ["Skills", draft.skills.join(", ")],
            ["Motivation", draft.motivation],
          ]}
        />

        <ReviewGroup
          title="Availability"
          step={2}
          onEdit={onEdit}
          values={[
            ["Available time", availabilityText(draft)],
            ["Preferred shifts", draft.shifts.join(", ")],
            ["Orientation", draft.orientation],
            ["Additional notes", draft.notes],
          ]}
        />

        <ReviewGroup
          title="Documents & consent"
          step={3}
          onEdit={onEdit}
          values={[
            ...[
              ["photo", "Photo"],
              ["id", "ID"],
              ["cv", "CV"],
              ["proof", "Proof of experience"],
            ].map(([key, label]) => [
              label,
              files[key]
                ? `${files[key].name} · ${(
                    files[key].size / 1024
                  ).toFixed(0)} KB · selected locally`
                : "Not selected",
            ]),
            [
              "Privacy notice",
              draft.privacy ? "Accepted" : "Not accepted",
            ],
            [
              "Information accuracy",
              draft.accuracy ? "Confirmed" : "Not confirmed",
            ],
          ]}
        />
      </div>

      <div className="consents review-confirmation">
        <label>
          <input
            type="checkbox"
            checked={confirmed}
            onChange={(event) => onConfirm(event.target.checked)}
            aria-invalid={Boolean(error)}
            aria-describedby={error ? "review-error" : undefined}
          />
          <span>
            I have reviewed my details and am ready to complete this
            preview.
          </span>
        </label>

        {error && (
          <p className="error" id="review-error" role="alert">
            {error}
          </p>
        )}
      </div>

      <p className="helper space-top">
        This is a front-end preview. Completing it does not send your
        application or upload your files.
      </p>
    </>
  );
}

export function ApplicationComplete({ receipt, onHome, onRestart }) {
  if (!receipt) return null;

  function saveSummary() {
    downloadText(
      [
        "KRINFUD USHERS — APPLICATION PREVIEW",
        "This is a demo receipt, not a submitted application.",
        "",
        `Demo reference: ${receipt.reference}`,
        `Name: ${receipt.name}`,
        `Available time: ${receipt.availability}`,
        `Preferred shifts: ${receipt.shifts}`,
        `Created: ${receipt.createdAt}`,
        "",
        "No data or files were sent to the recruitment team. This reference cannot be used to track a real application.",
      ].join("\n"),
      `${receipt.reference}.txt`
    );
  }

  return (
    <main className="completion-page">
      <div className="completion-card">
        <div className="success-icon" aria-hidden="true">
          ✓
        </div>
        <p className="completion-eyebrow">KRINFUD USHERS</p>
        <h1>Application preview complete</h1>
        <p>
          Thank you, {receipt.name}. You have completed every step.
        </p>

        <div className="reference-card">
          <span>Your demo reference</span>
          <strong>{receipt.reference}</strong>
          <small>For this preview only</small>
        </div>

        <div className="completion-notice">
          Nothing has been submitted. Your application details and files
          have not been sent to a recruitment team.
        </div>

        <section className="next-steps">
          <h2>What happens next?</h2>
          <p>
            When a recruitment service is connected, the process will be:
          </p>
          <ol>
            <li>
              <strong>Application review</strong>
              <span>
                The recruitment team reviews your information.
              </span>
            </li>
            <li>
              <strong>Shortlist notification</strong>
              <span>
                Selected applicants receive contact and next-step
                details.
              </span>
            </li>
            <li>
              <strong>Orientation</strong>
              <span>
                Confirmed ushers receive their briefing and event
                schedule.
              </span>
            </li>
          </ol>
        </section>

        <div className="completion-actions">
          <button className="button primary" onClick={onHome}>
            Back to website
          </button>
          <button className="button outline" onClick={saveSummary}>
            Download demo receipt
          </button>
        </div>

        <button
          className="text-button completion-restart"
          onClick={onRestart}
        >
          Start another preview
        </button>
      </div>
    </main>
  );
}

export function AdminLogin({ onLogin, onHome }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [visible, setVisible] = useState(false);
  const [error, setError] = useState("");
  const [help, setHelp] = useState(false);

  const emailInput = useRef(null);
  const heading = useRef(null);

  useEffect(() => {
    heading.current?.focus();
  }, []);

  function submit(event) {
    event.preventDefault();

    if (
      email.trim().toLowerCase() !== DEMO_EMAIL ||
      password !== DEMO_PASSWORD
    ) {
      setError("Use the sample credentials below to enter this demo.");
      emailInput.current?.focus();
      return;
    }

    setPassword("");
    onLogin();
  }

  return (
    <main className="login-page">
      <button className="back-link login-back" onClick={onHome}>
        ← Back to Krinfud Ushers
      </button>

      <section className="login-card" aria-labelledby="login-heading">
        <div className="login-mark" aria-hidden="true">
          K
        </div>
        <p className="completion-eyebrow">TCA ADMIN</p>
        <h1 id="login-heading" ref={heading} tabIndex={-1}>
          Admin login
        </h1>
        <p className="login-intro">Access the recruitment dashboard.</p>

        <form onSubmit={submit} noValidate>
          <div className="field">
            <label htmlFor="admin-email">Email</label>
            <input
              ref={emailInput}
              id="admin-email"
              type="email"
              value={email}
              autoComplete="off"
              spellCheck={false}
              onChange={(event) => {
                setEmail(event.target.value);
                setError("");
              }}
              placeholder={DEMO_EMAIL}
              aria-invalid={Boolean(error)}
              aria-describedby={error ? "login-error" : "demo-login-info"}
            />
          </div>

          <div className="field">
            <label htmlFor="admin-password">Password</label>
            <div className="password-input">
              <input
                id="admin-password"
                type={visible ? "text" : "password"}
                autoComplete="off"
                value={password}
                onChange={(event) => {
                  setPassword(event.target.value);
                  setError("");
                }}
                placeholder="Use the demo password"
                aria-invalid={Boolean(error)}
                aria-describedby={
                  error ? "login-error" : "demo-login-info"
                }
              />
              <button
                type="button"
                onClick={() => setVisible(!visible)}
                aria-label={
                  visible ? "Hide demo password" : "Show demo password"
                }
                aria-pressed={visible}
              >
                {visible ? "Hide" : "Show"}
              </button>
            </div>
          </div>

          <button
            className="text-button login-help"
            type="button"
            onClick={() => setHelp(!help)}
            aria-expanded={help}
          >
            Forgot password?
          </button>

          {help && (
            <p className="login-message" role="status">
              Password reset is not connected in this front-end demo.
              Select “Use demo details” below.
            </p>
          )}

          {error && (
            <p id="login-error" className="error" role="alert">
              {error}
            </p>
          )}

          <button type="submit" className="button primary login-submit">
            Sign in to demo
          </button>
        </form>

        <aside id="demo-login-info" className="demo-credentials">
          <strong>Front-end demo only</strong>
          <p>
            This screen does not provide real authentication. Use these
            sample details, not a real password.
          </p>
          <dl>
            <dt>Email</dt>
            <dd>{DEMO_EMAIL}</dd>
            <dt>Password</dt>
            <dd>{DEMO_PASSWORD}</dd>
          </dl>
          <button
            className="button outline"
            onClick={() => {
              setEmail(DEMO_EMAIL);
              setPassword(DEMO_PASSWORD);
              setError("");
            }}
          >
            Use demo details
          </button>
        </aside>
      </section>
    </main>
  );
}

export function ActivityHistory({ history = [] }) {
  return (
    <section className="dashboard-panel activity-panel">
      <h2>Application history</h2>
      <p className="helper">
        Status changes and note edits in this preview.
      </p>

      <ol className="activity-list">
        {[...history].reverse().map((item) => (
          <li key={item.id}>
            <strong>{item.action}</strong>
            <span>{item.actor || "Demo admin"}</span>
            <time dateTime={item.at}>
              {new Date(item.at).toLocaleString("en-GB", {
                dateStyle: "medium",
                timeStyle: "short",
              })}
            </time>
          </li>
        ))}
      </ol>
    </section>
  );
}

export function demoAdmins() {
  return [
    {
      id: DEMO_ADMIN_ID,
      name: "Demo administrator",
      email: DEMO_EMAIL,
      role: "Super admin",
      active: true,
      created: "2026-11-01",
      lastLogin: "Current demo session",
      forceReset: false,
    },
    {
      id: "admin-recruiter",
      name: "Recruitment coordinator",
      email: "recruiter@example.com",
      role: "Recruiter",
      active: true,
      created: "2026-11-02",
      lastLogin: "2026-11-10",
      forceReset: true,
    },
    {
      id: "admin-viewer",
      name: "Reports reviewer",
      email: "viewer@example.com",
      role: "Viewer",
      active: false,
      created: "2026-11-03",
      lastLogin: "Never",
      forceReset: true,
    },
  ];
}

export function validateAdminChange(users, draft, editingId = null) {
  const errors = {};

  if (!draft.name.trim()) {
    errors.name = "Enter the administrator’s name.";
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(draft.email.trim())) {
    errors.email = "Enter a valid email address.";
  } else if (
    users.some(
      (user) =>
        user.id !== editingId &&
        user.email.toLowerCase() === draft.email.trim().toLowerCase()
    )
  ) {
    errors.email = "An administrator with this email already exists.";
  }

  if (!ADMIN_ROLES.includes(draft.role)) {
    errors.role = "Choose a role.";
  }

  if (editingId === DEMO_ADMIN_ID && !draft.active) {
    errors.active = "The current demo administrator must remain active.";
  }

  const otherSuperAdmin = users.some(
    (user) =>
      user.id !== editingId &&
      user.active &&
      user.role === "Super admin"
  );

  if (
    !otherSuperAdmin &&
    !(draft.active && draft.role === "Super admin")
  ) {
    errors.role = "Keep at least one active super admin.";
  }

  if (
    !editingId &&
    (!draft.password || draft.password.length < 8)
  ) {
    errors.password = "Use a sample password of at least 8 characters.";
  }

  return errors;
}

export function AdminUsers({ users, onChange }) {
  const emptyAdmin = () => ({
    name: "",
    email: "",
    role: "Recruiter",
    active: true,
    password: "",
    forceReset: true,
  });

  const [draft, setDraft] = useState(emptyAdmin);
  const [editingId, setEditingId] = useState(null);
  const [query, setQuery] = useState("");
  const [role, setRole] = useState("");
  const [errors, setErrors] = useState({});
  const [notice, setNotice] = useState("");

  const form = useRef(null);
  const nameInput = useRef(null);
  const focusErrors = useRef(false);

  useEffect(() => {
    if (focusErrors.current) {
      focusErrors.current = false;
      form.current?.querySelector('[aria-invalid="true"]')?.focus();
    }
  }, [errors]);

  const filtered = users.filter(
    (user) =>
      (!role || user.role === role) &&
      `${user.name} ${user.email}`
        .toLowerCase()
        .includes(query.trim().toLowerCase())
  );

  function update(key, value) {
    setDraft((previous) => ({ ...previous, [key]: value }));
    setErrors((previous) => ({ ...previous, [key]: undefined }));
  }

  function reset() {
    setDraft(emptyAdmin());
    setEditingId(null);
    setErrors({});
  }

  function startNew() {
    reset();
    nameInput.current?.focus();
    form.current?.scrollIntoView({
      behavior: "auto",
      block: "center",
    });
  }

  function edit(user) {
    setDraft({ ...user, password: "" });
    setEditingId(user.id);
    setErrors({});
    nameInput.current?.focus();
    form.current?.scrollIntoView({
      behavior: "auto",
      block: "center",
    });
  }

  function save(event) {
    event.preventDefault();
    const found = validateAdminChange(users, draft, editingId);

    if (Object.keys(found).length) {
      focusErrors.current = true;
      setErrors(found);
      return;
    }

    const entry = {
      id: editingId || crypto.randomUUID(),
      name: draft.name.trim(),
      email: draft.email.trim().toLowerCase(),
      role: draft.role,
      active: draft.active,
      forceReset: draft.forceReset,
      created: editingId
        ? users.find((user) => user.id === editingId).created
        : new Date().toISOString().slice(0, 10),
      lastLogin: editingId
        ? users.find((user) => user.id === editingId).lastLogin
        : "Never",
    };

    onChange(
      editingId
        ? users.map((user) => (user.id === editingId ? entry : user))
        : [...users, entry]
    );

    setNotice(
      `${entry.name} ${
        editingId ? "updated" : "added"
      } in this preview. No account or invitation was created.`
    );

    reset();
  }

  function toggle(user) {
    const next = { ...user, active: !user.active };
    const found = validateAdminChange(users, next, user.id);

    if (Object.keys(found).length) {
      setNotice(Object.values(found)[0]);
      return;
    }

    onChange(users.map((item) => (item.id === user.id ? next : item)));

    if (editingId === user.id) {
      setDraft((previous) => ({ ...previous, active: next.active }));
    }

    setNotice(
      `${user.name} is now ${
        next.active ? "active" : "inactive"
      } in this preview.`
    );
  }

  const input = (key, label, type = "text", placeholder = "") => (
    <div className="field">
      <label htmlFor={`user-${key}`}>{label}</label>
      <input
        ref={key === "name" ? nameInput : undefined}
        id={`user-${key}`}
        type={type}
        value={draft[key]}
        onChange={(event) => update(key, event.target.value)}
        maxLength={key === "email" ? 254 : 100}
        placeholder={placeholder}
        autoComplete="off"
        aria-invalid={Boolean(errors[key])}
        aria-describedby={errors[key] ? `user-${key}-error` : undefined}
      />
      {errors[key] && (
        <p className="error" id={`user-${key}-error`}>
          {errors[key]}
        </p>
      )}
    </div>
  );

  return (
    <>
      <div className="list-heading">
        <p>
          {users.length} sample administrators ·{" "}
          {users.filter((user) => user.active).length} active
        </p>
        <button className="button yellow" onClick={startNew}>
          + Add admin
        </button>
      </div>

      {notice && (
        <p className="dashboard-notice" role="status">
          {notice}
        </p>
      )}

      <div className="admin-user-filters">
        <label className="filter-label">
          <span>Search administrators</span>
          <input
            type="search"
            placeholder="Search name or email"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
        </label>

        <label className="filter-label">
          <span>Role</span>
          <select
            value={role}
            onChange={(event) => setRole(event.target.value)}
          >
            <option value="">All roles</option>
            {ADMIN_ROLES.map((item) => (
              <option key={item}>{item}</option>
            ))}
          </select>
        </label>
      </div>

      <div className="table-wrapper">
        <table className="admin-users-table">
          <thead>
            <tr>
              {[
                "Name",
                "Email",
                "Role",
                "Status",
                "Last login",
                "Created",
                "Actions",
              ].map((title) => (
                <th key={title} scope="col">
                  {title}
                </th>
              ))}
            </tr>
          </thead>

          <tbody>
            {filtered.length ? (
              filtered.map((user) => (
                <tr key={user.id}>
                  <td>
                    <span className="admin-name">
                      <span className="table-avatar" aria-hidden="true">
                        {user.name
                          .split(" ")
                          .map((word) => word[0])
                          .slice(0, 2)
                          .join("")}
                      </span>
                      {user.name}
                      {user.id === DEMO_ADMIN_ID && <small>(you)</small>}
                    </span>
                  </td>
                  <td>{user.email}</td>
                  <td>{user.role}</td>
                  <td>
                    <span
                      className={
                        user.active ? "verified-label" : "pending-label"
                      }
                    >
                      {user.active ? "Active" : "Inactive"}
                    </span>
                  </td>
                  <td>{user.lastLogin}</td>
                  <td>{user.created}</td>
                  <td>
                    <div className="user-actions">
                      <button
                        className="text-button"
                        onClick={() => edit(user)}
                        aria-label={`Edit ${user.name}`}
                      >
                        Edit
                      </button>
                      <button
                        className="text-button"
                        disabled={user.id === DEMO_ADMIN_ID}
                        onClick={() => toggle(user)}
                        aria-label={`${
                          user.active ? "Deactivate" : "Activate"
                        } ${user.name}`}
                      >
                        {user.active ? "Deactivate" : "Activate"}
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={7} className="empty-table">
                  No administrators match your search.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="admin-editor-grid">
        <form
          ref={form}
          onSubmit={save}
          noValidate
          className="dashboard-panel admin-editor"
        >
          <h2>
            {editingId ? "Edit administrator" : "Add administrator"}
          </h2>
          <p className="helper">
            Sample profiles only. Changes clear when you leave the
            dashboard or refresh.
          </p>

          {input("name", "Full name", "text", "Administrator name")}
          {input("email", "Email", "email", "name@example.com")}

          <div className="field">
            <label htmlFor="user-role">Role</label>
            <select
              id="user-role"
              value={draft.role}
              onChange={(event) => update("role", event.target.value)}
              aria-invalid={Boolean(errors.role)}
              aria-describedby={
                errors.role ? "user-role-error" : undefined
              }
            >
              {ADMIN_ROLES.map((item) => (
                <option key={item}>{item}</option>
              ))}
            </select>
            {errors.role && (
              <p className="error" id="user-role-error">
                {errors.role}
              </p>
            )}
          </div>

          {!editingId && (
            <>
              {input(
                "password",
                "Temporary password (demo only)",
                "password",
                "Use a sample, not a real password"
              )}
              <p className="helper">
                This value is checked for length, then discarded. It
                does not create a login.
              </p>
            </>
          )}

          <label className="inline-check">
            <input
              type="checkbox"
              checked={draft.forceReset}
              onChange={(event) =>
                update("forceReset", event.target.checked)
              }
            />
            Require password change at first login (illustrative)
          </label>

          <label className="inline-check">
            <input
              type="checkbox"
              checked={draft.active}
              disabled={editingId === DEMO_ADMIN_ID}
              onChange={(event) => update("active", event.target.checked)}
              aria-invalid={Boolean(errors.active)}
              aria-describedby={
                errors.active ? "user-active-error" : undefined
              }
            />
            Active administrator
          </label>

          {errors.active && (
            <p className="error" id="user-active-error">
              {errors.active}
            </p>
          )}

          <div className="editor-actions">
            <button className="button primary" type="submit">
              {editingId ? "Save changes" : "Add to preview"}
            </button>
            <button
              className="button outline"
              type="button"
              onClick={reset}
            >
              Cancel
            </button>
          </div>
        </form>

        <aside className="dashboard-panel permissions-panel">
          <h2>Role and access guide</h2>
          <p className="helper">
            Intended permissions for a future connected system.
          </p>
          <dl>
            <dt>Super admin</dt>
            <dd>
              Manage administrators, applications, documents and reports.
            </dd>
            <dt>Recruiter</dt>
            <dd>
              Review applications, update statuses and add internal notes.
            </dd>
            <dt>Viewer</dt>
            <dd>
              View recruitment information and reports without editing
              records.
            </dd>
          </dl>
          <p className="role-disclaimer">
            Roles are displayed for design review. This front end does
            not enforce access permissions.
          </p>
        </aside>
      </div>
    </>
  );
}

function weekStart(value) {
  const date = new Date(`${value}T00:00:00Z`);
  if (Number.isNaN(date.valueOf())) return "Unknown";

  date.setUTCDate(
    date.getUTCDate() - ((date.getUTCDay() + 6) % 7)
  );

  return date.toISOString().slice(0, 10);
}

export function getReportData(applications) {
  const group = (getValues) => {
    const counts = new Map();

    applications.forEach((applicant) =>
      [...new Set(getValues(applicant))].forEach((value) =>
        counts.set(value, (counts.get(value) || 0) + 1)
      )
    );

    return [...counts].map(([label, value]) => ({ label, value }));
  };

  const total = applications.length;
  const rate = (count) => (total ? Math.round((count / total) * 100) : 0);

  const approved = applications.filter(
    (applicant) => applicant.status === "Approved"
  ).length;

  const rejected = applications.filter(
    (applicant) => applicant.status === "Rejected"
  ).length;

  const complete = applications.filter(
    (applicant) => applicant.documents?.photo && applicant.documents?.id
  ).length;

  return {
    total,
    approved,
    rejected,
    complete,
    approvalRate: rate(approved),
    rejectionRate: rate(rejected),
    completionRate: rate(complete),
    status: STATUSES.map((label) => ({
      label,
      value: applications.filter(
        (applicant) => applicant.status === label
      ).length,
    })),
    city: group((applicant) => [applicant.city]).sort(
      (a, b) => b.value - a.value
    ),
    week: group((applicant) => [
      weekStart(applicant.submitted),
    ]).sort((a, b) => a.label.localeCompare(b.label)),
    language: group((applicant) => applicant.languages).sort(
      (a, b) => b.value - a.value
    ),
    availability: group((applicant) => [applicant.shift]),
    experience: [
      {
        label: "With experience",
        value: applications.filter((applicant) => applicant.experience)
          .length,
      },
      {
        label: "Without experience",
        value: applications.filter((applicant) => !applicant.experience)
          .length,
      },
    ],
  };
}

export function selectReportRows(
  applications,
  filteredApplications,
  scope,
  from,
  until,
  shift = ""
) {
  const base =
    scope === "filtered" ? filteredApplications : applications;

  return base.filter(
    (applicant) =>
      (!from || applicant.submitted >= from) &&
      (!until || applicant.submitted <= until) &&
      (!STATUSES.includes(scope) || applicant.status === scope) &&
      (scope !== "availability" || !shift || applicant.shift === shift)
  );
}

const EXPORT_COLUMNS = [
  ["id", "Reference"],
  ["name", "Name"],
  ["phone", "Phone"],
  ["email", "Email"],
  ["city", "City"],
  ["status", "Status"],
  ["submitted", "Submission date"],
  ["availability", "Availability"],
  ["languages", "Languages"],
];

function exportValue(applicant, key) {
  if (key === "availability") {
    return applicant.fullEvent
      ? "Full event"
      : `${applicant.from} – ${applicant.until}${
          applicant.until < applicant.from ? " (next day)" : ""
        }`;
  }

  if (key === "languages") return applicant.languages.join(", ");
  return String(applicant[key] ?? "");
}

export function buildReportExport(applications, columns, format) {
  const chosen = EXPORT_COLUMNS.filter(([key]) =>
    columns.includes(key)
  );

  if (!chosen.length) {
    throw new Error("Select at least one export column.");
  }

  if (format === "json") {
    return JSON.stringify(
      applications.map((applicant) =>
        Object.fromEntries(
          chosen.map(([key, title]) => [
            title,
            exportValue(applicant, key),
          ])
        )
      ),
      null,
      2
    );
  }

  const cell = (value) => {
    const safe = /^(?:\s*[=+\-@]|[\t\r\n])/.test(value)
      ? "'" + value
      : value;
    return `"${safe.replaceAll('"', '""')}"`;
  };

  const rows = [
    chosen.map(([, title]) => title),
    ...applications.map((applicant) =>
      chosen.map(([key]) => exportValue(applicant, key))
    ),
  ];

  return (
    "\uFEFF" +
    rows.map((row) => row.map(cell).join(",")).join("\r\n")
  );
}

function Breakdown({ title, rows, note }) {
  const max = Math.max(1, ...rows.map((row) => row.value));

  return (
    <section className="dashboard-panel breakdown-panel">
      <h2>{title}</h2>

      {rows.length ? (
        <ul className="breakdown-list">
          {rows.map(({ label, value }, index) => (
            <li key={label}>
              <div>
                <span>{label}</span>
                <strong>{value}</strong>
              </div>
              <div className="breakdown-track" aria-hidden="true">
                <span
                  className={index % 3 === 2 ? "yellow-bar" : ""}
                  style={{ width: `${(value / max) * 100}%` }}
                />
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <p className="helper">No applications in this period.</p>
      )}

      {note && <p className="helper chart-note">{note}</p>}
    </section>
  );
}

export function ReportsAnalytics({
  applications,
  filteredApplications,
}) {
  const [from, setFrom] = useState("");
  const [until, setUntil] = useState("");
  const [scope, setScope] = useState("all");
  const [shift, setShift] = useState("");
  const [format, setFormat] = useState("csv");
  const [columns, setColumns] = useState([
    "id",
    "name",
    "phone",
    "email",
    "city",
    "status",
  ]);
  const [notice, setNotice] = useState("");

  const invalidRange = Boolean(from && until && from > until);

  const inPeriod = invalidRange
    ? []
    : selectReportRows(
        applications,
        applications,
        "all",
        from,
        until
      );

  const data = getReportData(inPeriod);

  const exportRows = invalidRange
    ? []
    : selectReportRows(
        applications,
        filteredApplications,
        scope,
        from,
        until,
        shift
      );

  function exportData() {
    if (invalidRange || !columns.length || !exportRows.length) return;

    downloadText(
      buildReportExport(exportRows, columns, format),
      `krinfud-demo-report.${format}`,
      format === "csv"
        ? "text/csv;charset=utf-8;"
        : "application/json"
    );

    setNotice(
      `Downloaded ${exportRows.length} sample ${
        exportRows.length === 1 ? "application" : "applications"
      } with ${columns.length} columns.`
    );
  }

  return (
    <>
      <div className="report-period">
        <div>
          <p>Recruitment performance</p>
          <span>
            Calculated from the sample applications in this dashboard.
          </span>
        </div>

        <label className="filter-label">
          <span>Submitted from</span>
          <input
            type="date"
            value={from}
            onChange={(event) => setFrom(event.target.value)}
            aria-invalid={invalidRange}
            aria-describedby={
              invalidRange ? "report-date-error" : undefined
            }
          />
        </label>

        <label className="filter-label">
          <span>Submitted to</span>
          <input
            type="date"
            value={until}
            onChange={(event) => setUntil(event.target.value)}
            aria-invalid={invalidRange}
            aria-describedby={
              invalidRange ? "report-date-error" : undefined
            }
          />
        </label>

        <button
          className="text-button"
          onClick={() => {
            setFrom("");
            setUntil("");
          }}
        >
          All dates
        </button>
      </div>

      {invalidRange && (
        <p
          id="report-date-error"
          className="error space-bottom"
          role="alert"
        >
          Choose an end date on or after the start date.
        </p>
      )}

      <div className="report-metrics">
        {[
          ["Total applications", data.total, "In the selected period"],
          [
            "Approval rate",
            `${data.approvalRate}%`,
            `${data.approved} approved / ${data.total} total`,
          ],
          [
            "Rejection rate",
            `${data.rejectionRate}%`,
            `${data.rejected} rejected / ${data.total} total`,
          ],
          [
            "Documents complete",
            `${data.completionRate}%`,
            `${data.complete} with both required files: photo and ID`,
          ],
        ].map(([title, value, description]) => (
          <section className="report-metric" key={title}>
            <h2>{title}</h2>
            <strong>{value}</strong>
            <p>{description}</p>
          </section>
        ))}
      </div>

      <div className="report-chart-grid">
        <Breakdown title="By status" rows={data.status} />
        <Breakdown title="By city" rows={data.city} />
        <Breakdown
          title="By submission week"
          rows={data.week.map((row) => ({
            ...row,
            label: `Week of ${row.label}`,
          }))}
          note="Weeks begin on Monday."
        />
        <Breakdown
          title="Languages"
          rows={data.language}
          note="Applicants can speak more than one language."
        />
        <Breakdown
          title="Availability"
          rows={data.availability}
          note="Preferred shift; exact times are available in applicant details."
        />
        <Breakdown title="Experience" rows={data.experience} />
      </div>

      <section className="dashboard-panel export-panel">
        <h2>Export data</h2>
        <p className="helper space-bottom">
          Download the sample data you need. Your selected submission
          dates also apply to exports.
        </p>

        <fieldset>
          <legend>Applications to include</legend>
          <div className="export-scopes">
            {[
              ["all", "All applications"],
              ["filtered", "Current application filters"],
              ["Shortlisted", "Shortlisted"],
              ["Approved", "Approved"],
              ["Rejected", "Rejected"],
              ["Submitted", "Submitted"],
              ["Under review", "Under review"],
              ["Withdrawn", "Withdrawn"],
              ["availability", "By availability"],
            ].map(([value, label]) => (
              <label className="inline-check" key={value}>
                <input
                  type="radio"
                  name="export-scope"
                  value={value}
                  checked={scope === value}
                  onChange={() => {
                    setScope(value);
                    setNotice("");
                  }}
                />
                {label}
              </label>
            ))}
          </div>
        </fieldset>

        {scope === "filtered" && (
          <p className="helper space-bottom">
            Uses the search and filters last selected on the Applications
            screen ({filteredApplications.length} matches before the
            report date filter).
          </p>
        )}

        {scope === "availability" && (
          <label className="filter-label export-shift">
            <span>Preferred shift</span>
            <select
              value={shift}
              onChange={(event) => setShift(event.target.value)}
            >
              <option value="">All shifts</option>
              {[
                "Morning",
                "Afternoon",
                "Evening",
                "No preference",
              ].map((value) => (
                <option key={value}>{value}</option>
              ))}
            </select>
          </label>
        )}

        <fieldset>
          <legend>Format</legend>
          <div className="choices">
            {[
              ["csv", "CSV · opens in Excel"],
              ["json", "JSON"],
            ].map(([value, title]) => (
              <label key={value} className="radio-choice">
                <input
                  type="radio"
                  name="export-format"
                  checked={format === value}
                  onChange={() => setFormat(value)}
                />
                {title}
              </label>
            ))}
          </div>
        </fieldset>

        <fieldset>
          <legend>Columns</legend>
          <div className="choices">
            {EXPORT_COLUMNS.map(([key, title]) => (
              <label className="chip" key={key}>
                <input
                  type="checkbox"
                  checked={columns.includes(key)}
                  onChange={(event) =>
                    setColumns((previous) =>
                      event.target.checked
                        ? [...previous, key]
                        : previous.filter((value) => value !== key)
                    )
                  }
                />
                <span>{title}</span>
              </label>
            ))}
          </div>
        </fieldset>

        <div className="export-footer">
          <div>
            <strong>
              {exportRows.length} applications · {columns.length} columns
            </strong>
            <p>
              {invalidRange
                ? "Fix the date range to export."
                : !columns.length
                  ? "Select at least one column."
                  : !exportRows.length
                    ? "No applications match this selection."
                    : "Only the selected columns will be downloaded."}
            </p>
          </div>

          <button
            className="button yellow"
            disabled={
              invalidRange || !columns.length || !exportRows.length
            }
            onClick={exportData}
          >
            Export {format.toUpperCase()}
          </button>
        </div>

        {notice && (
          <p className="export-notice" role="status">
            {notice}
          </p>
        )}
      </section>
    </>
  );
}