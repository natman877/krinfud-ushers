"use client";

import { useEffect, useRef, useState } from "react";
import {
  ActivityHistory,
  AdminLogin,
  AdminUsers,
  ApplicationComplete,
  ReportsAnalytics,
  ReviewApplication,
  availabilityText,
  demoAdmins,
} from "./sections";

const STEPS = [
  "Personal",
  "Experience",
  "Availability",
  "Documents & Consent",
  "Review",
];

const LANGUAGES = [
  "Amharic",
  "English",
  "Oromiffa",
  "Tigrinya",
  "Other",
];

const SKILLS = [
  "Customer service",
  "Communication",
  "Crowd management",
  "Teamwork",
];

const EDUCATION = [
  "High school",
  "Certificate / Diploma",
  "Bachelor’s degree",
  "Master’s degree or above",
  "Other",
];

const APPLICATION_STATUSES = [
  "Submitted",
  "Under review",
  "Shortlisted",
  "Approved",
  "Rejected",
  "Withdrawn",
];

const emptyDraft = () => ({
  fullName: "",
  email: "",
  phone: "",
  birth: "",
  gender: "",
  subcity: "",
  emergencyName: "",
  emergencyPhone: "",
  experience: "",
  experienceDetails: "",
  education: "",
  occupation: "",
  languages: [],
  otherLanguage: "",
  skills: [],
  customSkills: [],
  motivation: "",
  availableFrom: "",
  availableUntil: "",
  fullEvent: false,
  shifts: [],
  orientation: "",
  notes: "",
  privacy: false,
  accuracy: false,
});

const emptyFiles = () => ({
  photo: null,
  id: null,
  cv: null,
  proof: null,
});

const statusClass = (value) => value.toLowerCase().replaceAll(" ", "-");

const initials = (name) =>
  name
    .split(" ")
    .map((part) => part[0])
    .slice(0, 2)
    .join("");

function Icon({ name, className = "" }) {
  const paths = {
    users: (
      <>
        <circle cx="9" cy="7" r="4" />
        <path d="M2 21v-2a4 4 0 0 1 4-4h6a4 4 0 0 1 4 4v2M16 3a4 4 0 0 1 0 8M22 21v-2a4 4 0 0 0-3-4" />
      </>
    ),
    handshake: (
      <>
        <path d="m11 5 2-1 8 4v8l-3 1-3 4-9-5-4-1V7l5-3 4 1Z" />
        <path d="m11 5-5 5 3 2 4-3 6 7M14 15l3 3M11 17l3 3" />
      </>
    ),
    shield: (
      <>
        <path d="m12 3 8 3v6c0 5-8 9-8 9s-8-4-8-9V6l8-3Z" />
        <path d="m8 12 3 3 5-6" />
      </>
    ),
    calendar: (
      <>
        <rect x="3" y="5" width="18" height="16" rx="2" />
        <path d="M8 3v4M16 3v4M3 11h18M8 15h1M15 15h1M8 18h1" />
      </>
    ),
    file: (
      <>
        <path d="M14 2H5v20h14V7l-5-5Z" />
        <path d="M14 2v6h5M8 12h8M8 16h6" />
      </>
    ),
    clock: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="M12 7v5l3 2" />
      </>
    ),
    grid: (
      <>
        <rect x="3" y="3" width="7" height="7" />
        <rect x="14" y="3" width="7" height="7" />
        <rect x="3" y="14" width="7" height="7" />
        <rect x="14" y="14" width="7" height="7" />
      </>
    ),
    check: <path d="m5 12 4 4L19 6" />,
    upload: <path d="M12 16V3m-5 5 5-5 5 5M4 16v5h16v-5" />,
    back: <path d="M19 12H5m5-5-5 5 5 5" />,
    chevron: <path d="m6 9 6 6 6-6" />,
    menu: <path d="M4 6h16M4 12h16M4 18h16" />,
    close: <path d="m6 6 12 12M6 18 18 6" />,
    chart: <path d="M4 3v18h17M8 16V9M13 16V5M18 16v-5" />,
  };

  return (
    <svg
      className={`icon ${className}`}
      viewBox="0 0 24 24"
      aria-hidden="true"
    >
      {paths[name] || paths.file}
    </svg>
  );
}

function Field({
  name,
  label,
  value,
  onChange,
  type = "text",
  options,
  optional = false,
  disabled = false,
  placeholder = "",
  error,
}) {
  const props = {
    id: name,
    name,
    value,
    disabled,
    required: !optional && !disabled,
    onChange: (event) => onChange(event.target.value),
    "aria-invalid": Boolean(error),
    "aria-describedby": error ? `${name}-error` : undefined,
  };

  return (
    <div className="field">
      <label htmlFor={name}>
        {label}{" "}
        {optional && <span className="optional">(optional)</span>}
      </label>

      {options ? (
        <select {...props}>
          <option value="">Select an option</option>
          {options.map((option) => (
            <option key={option}>{option}</option>
          ))}
        </select>
      ) : type === "textarea" ? (
        <textarea {...props} placeholder={placeholder} maxLength={2000} />
      ) : (
        <input
          {...props}
          type={type}
          placeholder={placeholder}
          maxLength={type === "email" ? 254 : 150}
        />
      )}

      {error && (
        <p id={`${name}-error`} className="error">
          {error}
        </p>
      )}
    </div>
  );
}

function Choices({
  name,
  label,
  options,
  value,
  onChange,
  radio = false,
  error,
}) {
  return (
    <fieldset>
      <legend>{label}</legend>

      <div className="choices">
        {options.map((option) => (
          <label
            key={option}
            className={radio ? "radio-choice" : "chip"}
          >
            <input
              type={radio ? "radio" : "checkbox"}
              name={name}
              value={option}
              checked={
                radio ? value === option : value.includes(option)
              }
              aria-invalid={Boolean(error)}
              aria-describedby={error ? `${name}-error` : undefined}
              onChange={() =>
                onChange(
                  radio
                    ? option
                    : value.includes(option)
                      ? value.filter((item) => item !== option)
                      : [...value, option]
                )
              }
            />
            <span>{option}</span>
          </label>
        ))}
      </div>

      {error && (
        <p className="error" id={`${name}-error`}>
          {error}
        </p>
      )}
    </fieldset>
  );
}

function FileField({
  name,
  title,
  file,
  onChange,
  optional,
  error,
}) {
  const [preview, setPreview] = useState("");
  const [fileError, setFileError] = useState("");
  const isPhoto = name === "photo";

  useEffect(() => {
    if (!isPhoto || !file) {
      setPreview("");
      return;
    }

    const url = URL.createObjectURL(file);
    setPreview(url);

    return () => URL.revokeObjectURL(url);
  }, [file, isPhoto]);

  function selectFile(event) {
    const selected = event.target.files?.[0];
    if (!selected) return;

    const formats = {
      jpg: "image/jpeg",
      jpeg: "image/jpeg",
      png: "image/png",
      webp: "image/webp",
      pdf: "application/pdf",
    };

    const extension = selected.name.split(".").pop().toLowerCase();
    const allowed = isPhoto
      ? ["jpg", "jpeg", "png", "webp"]
      : ["jpg", "jpeg", "png", "pdf"];

    const valid =
      allowed.includes(extension) &&
      (!selected.type || selected.type === formats[extension]);

    if (
      !valid ||
      selected.size === 0 ||
      selected.size > 5 * 1024 * 1024
    ) {
      setFileError(
        !valid
          ? "Choose a supported file type."
          : "Choose a non-empty file of 5 MB or less."
      );
      event.target.value = "";
      onChange(null);
      return;
    }

    setFileError("");
    onChange(selected);
  }

  return (
    <div>
      <div className={`upload-row ${file ? "selected" : ""}`}>
        <div className="upload-icon">
          {preview ? (
            <img src={preview} alt="Selected photo" />
          ) : (
            <Icon name={file ? "check" : "upload"} />
          )}
        </div>

        <div className="upload-info">
          <h3>
            {title}{" "}
            {optional && <span className="optional">(optional)</span>}
          </h3>
          <p>
            {file
              ? `✓ ${file.name} · ${(file.size / 1024).toFixed(0)} KB · selected`
              : `${isPhoto ? "JPG, PNG or WEBP" : "JPG, PNG or PDF"} · max 5 MB`}
          </p>
        </div>

        <label className="file-button">
          {file ? "Replace" : "Choose file"}
          <input
            type="file"
            name={name}
            aria-label={`Choose ${title}`}
            onChange={selectFile}
            accept={
              isPhoto
                ? "image/jpeg,image/png,image/webp"
                : "image/jpeg,image/png,application/pdf"
            }
            aria-invalid={Boolean(error || fileError)}
            aria-describedby={
              error || fileError ? `${name}-error` : undefined
            }
          />
        </label>
      </div>

      {(fileError || error) && (
        <p className="error" id={`${name}-error`}>
          {fileError || error}
        </p>
      )}
    </div>
  );
}

function Landing({ onApply, onDashboard }) {
  const [menuOpen, setMenuOpen] = useState(false);

  const roles = [
    [
      "users",
      "Welcome guests",
      "Help guests find their way and create a warm welcome.",
    ],
    [
      "handshake",
      "Support Event Operations",
      "Assist with event flow to deliver a smooth experience.",
    ],
    [
      "shield",
      "Handle Practicalities",
      "Help guests find their seats and provide guidance.",
    ],
    [
      "calendar",
      "Be Part of Something Big",
      "Meet great people and be part of an unforgettable event.",
    ],
  ];

  const faq = [
    [
      "Does applying guarantee selection?",
      "Applications will be reviewed, and shortlisted applicants will be contacted by the recruitment team.",
    ],
    [
      "Will I receive training?",
      "Selected ushers will receive an orientation covering their responsibilities and the event schedule.",
    ],
    [
      "Can I edit my application?",
      "Use the Back button or completed steps to review your answers before completing the form.",
    ],
    [
      "Who can I contact?",
      "Contact the official Krinfud page where you received the application link.",
    ],
  ];

  return (
    <>
      <header className="header">
        <div className="container header-inner">
          <a className="logo" href="#top">
            Krinfud Ushers
          </a>

          <button
            type="button"
            className="menu-button"
            aria-label="Toggle navigation"
            aria-controls="main-nav"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen(!menuOpen)}
          >
            <Icon name="menu" />
          </button>

          <nav
            id="main-nav"
            className={`navigation ${menuOpen ? "open" : ""}`}
            aria-label="Main navigation"
          >
            {[
              ["about", "About the Role"],
              ["requirements", "Requirements"],
              ["event", "Event Information"],
              ["faq", "FAQ"],
            ].map(([id, title]) => (
              <a
                key={id}
                href={`#${id}`}
                onClick={() => setMenuOpen(false)}
              >
                {title}
              </a>
            ))}

            <button className="button primary" onClick={onApply}>
              Apply Now
            </button>
          </nav>
        </div>
      </header>

      <main id="top">
        <section className="hero">
          <div className="container">
            <p className="eyebrow">Now recruiting Krinfud Ushers</p>
            <h1>
              Become a Krinfud <span>Usher</span>
            </h1>
            <p className="hero-description">
              Be part of the team behind one of TCA’s most important events.
            </p>
            <button className="button yellow" onClick={onApply}>
              Apply Now
            </button>
          </div>
        </section>

        <div className="container">
          <section id="about" className="role-section">
            <h2 className="section-title">About The Role</h2>
            <div className="role-grid">
              {roles.map(([icon, title, text]) => (
                <article key={title} className="role-card">
                  <Icon name={icon} />
                  <h3>{title}</h3>
                  <p>{text}</p>
                </article>
              ))}
            </div>
          </section>

          <div className="info-grid">
            <section id="requirements" className="info-card">
              <div className="info-title">
                <Icon name="shield" />
                <h2>Requirements</h2>
              </div>
              <ul className="requirements-list">
                {[
                  "Meet the minimum eligible age of 18",
                  "Have good communication skills",
                  "Be punctual and responsible",
                  "Follow instructions and event guidelines",
                ].map((text) => (
                  <li key={text}>
                    <Icon name="check" />
                    {text}
                  </li>
                ))}
              </ul>
            </section>

            <section id="event" className="info-card">
              <div className="info-title">
                <Icon name="file" />
                <h2>Event Information</h2>
              </div>
              <dl className="event-details">
                <dt>Event date</dt>
                <dd>November 28, 2026</dd>
                <dt>Location</dt>
                <dd>Venue to be confirmed</dd>
                <dt>Questions?</dt>
                <dd>Contact the official Krinfud page</dd>
              </dl>
            </section>
          </div>

          <section id="faq" className="faq-section">
            <h2 className="section-title">FAQ</h2>
            {faq.map(([question, answer], index) => (
              <details
                key={question}
                className="faq-item"
                open={index === 0 ? true : undefined}
              >
                <summary>
                  {question}
                  <Icon name="chevron" />
                </summary>
                <p>{answer}</p>
              </details>
            ))}
          </section>
        </div>
      </main>

      <footer className="footer">
        <div className="container footer-inner">
          <div className="footer-logo">Krinfud Ushers</div>
          <div className="footer-copy">
            <h2>
              Ready to Apply? <span>→</span>
            </h2>
            <p>
              Be part of the team behind one of TCA’s most important events.
            </p>
          </div>
          <div className="footer-actions">
            <button className="dashboard-link" onClick={onDashboard}>
              Dashboard preview
            </button>
            <button className="button yellow" onClick={onApply}>
              Apply Now
            </button>
          </div>
        </div>
      </footer>
    </>
  );
}

function demoApplications() {
  const names = [
    "Ayda Mohammed",
    "Samuel Nigussie",
    "Amanuel Tewes",
    "Beka Hailu",
    "Mahi Mohammed",
    "Abenezer Nigussie",
    "Hana Bekele",
    "Yohannes Tesfaye",
    "Rahel Getachew",
    "Dawit Alemu",
    "Sara Kebede",
    "Natnael Girma",
    "Meron Tadesse",
    "Bereket Abebe",
    "Liya Solomon",
    "Kaleb Daniel",
  ];

  const statuses = [
    "Under review",
    "Shortlisted",
    "Approved",
    "Submitted",
    "Under review",
    "Submitted",
    "Under review",
    "Under review",
    "Shortlisted",
    "Approved",
    "Submitted",
    "Rejected",
    "Submitted",
    "Withdrawn",
    "Shortlisted",
    "Submitted",
  ];

  return names.map((name, index) => ({
    id: `TCA-2026-${String(index + 1).padStart(5, "0")}`,
    name,
    email: `applicant${index + 1}@example.com`,
    phone: `+251 9XX XXX ${String(index + 1).padStart(3, "0")}`,
    submitted: `2026-11-${String(
      10 - Math.floor(index / 4)
    ).padStart(2, "0")}`,
    city: [
      "Addis Ababa",
      "Addis Ababa",
      "Adama",
      "Bishoftu",
      "Hawassa",
    ][index % 5],
    status: statuses[index],
    experience: index % 3 !== 0,
    shift: ["Morning", "Afternoon", "Evening", "No preference"][index % 4],
    from: ["08:00", "12:00", "17:00", "08:00"][index % 4],
    until: ["12:00", "17:00", "22:00", "22:00"][index % 4],
    fullEvent: index % 4 === 3,
    languages: index % 2
      ? ["Amharic", "English", "Oromiffa"]
      : ["Amharic", "English"],
    birth: `${1997 + (index % 6)}-04-12`,
    gender: index % 2 ? "Male" : "Female",
    education: index % 2
      ? "Bachelor’s degree"
      : "Certificate / Diploma",
    occupation: index % 2 ? "Event assistant" : "Student",
    orientation: index % 5 !== 0 ? "Yes" : "No",
    emergencyName: "Demo emergency contact",
    emergencyPhone: "+251 9XX XXX XXX",
    relationship: "Family member",
    skills: ["Communication", "Teamwork"],
    notes: "",
    cvVerified: index % 3 === 1,
    documents: {
      photo: true,
      id: index % 4 !== 0,
      cv: true,
      proof: index % 3 !== 0,
    },
    history: [
      {
        id: `initial-${index}`,
        action: `Sample application: ${statuses[index]}`,
        actor: "Demo seed data",
        at: `2026-11-${String(
          10 - Math.floor(index / 4)
        ).padStart(2, "0")}T08:00:00Z`,
      },
    ],
  }));
}

function StatusBadge({ status }) {
  return (
    <span className={`status-badge ${statusClass(status)}`}>
      {status}
    </span>
  );
}

function filterApplications(applications, filters) {
  const query = filters.query.trim().toLowerCase();

  return applications.filter(
    (applicant) =>
      (!query ||
        `${applicant.name} ${applicant.email} ${applicant.phone} ${applicant.id}`
          .toLowerCase()
          .includes(query)) &&
      (!filters.status || applicant.status === filters.status) &&
      (!filters.city || applicant.city === filters.city) &&
      (!filters.experience ||
        applicant.experience === (filters.experience === "Yes")) &&
      (!filters.availability ||
        applicant.shift === filters.availability) &&
      (!filters.language ||
        applicant.languages.includes(filters.language))
  );
}

function csvText(applications) {
  const rows = [
    [
      "Reference",
      "Full name",
      "Email",
      "Phone number",
      "Submission date",
      "City",
      "Available from",
      "Available until",
      "Full event",
      "Preferred shift",
      "Status",
    ],
    ...applications.map((applicant) => [
      applicant.id,
      applicant.name,
      applicant.email,
      applicant.phone,
      applicant.submitted,
      applicant.city,
      applicant.from,
      applicant.until,
      applicant.fullEvent ? "Yes" : "No",
      applicant.shift,
      applicant.status,
    ]),
  ];

  const cell = (value) => {
    const text = String(value);
    const safe = /^[=+\-@\t\r]/.test(text) ? "'" + text : text;
    return `"${safe.replaceAll('"', '""')}"`;
  };

  return (
    "\uFEFF" +
    rows.map((row) => row.map(cell).join(",")).join("\r\n")
  );
}

function ApplicationCharts({ applications }) {
  const cities = [
    ...new Set(applications.map((applicant) => applicant.city)),
  ].map((city) => ({
    city,
    count: applications.filter((applicant) => applicant.city === city)
      .length,
  }));

  const highest = Math.max(1, ...cities.map((item) => item.count));
  const experienced = applications.filter(
    (applicant) => applicant.experience
  ).length;
  const percent = applications.length
    ? Math.round((experienced / applications.length) * 100)
    : 0;

  return (
    <div className="chart-grid">
      <section className="dashboard-panel">
        <h2>Applications by city</h2>
        <div
          className="city-chart"
          role="img"
          aria-label={cities
            .map((item) => `${item.city}: ${item.count}`)
            .join(", ")}
        >
          {cities.map(({ city, count }, index) => (
            <div className="city-column" key={city}>
              <div className="city-bar-track">
                <div
                  className={`city-bar bar-${index % 4}`}
                  style={{ height: `${(count / highest) * 100}%` }}
                >
                  <span>{count}</span>
                </div>
              </div>
              <span className="city-label">{city}</span>
            </div>
          ))}
        </div>
      </section>

      <section className="dashboard-panel">
        <h2>Experience distribution</h2>
        <div className="experience-chart">
          <div
            className="donut-chart"
            role="img"
            aria-label={`${percent}% with ushering experience; ${
              100 - percent
            }% without experience`}
            style={{
              background: `conic-gradient(var(--primary) ${percent}%, #e4a5ac 0)`,
            }}
          >
            <div>
              <strong>{percent}%</strong>
              <span>with experience</span>
            </div>
          </div>
          <div className="chart-legend">
            <p>
              <i />
              With experience <strong>{experienced}</strong>
            </p>
            <p>
              <i />
              Without experience{" "}
              <strong>{applications.length - experienced}</strong>
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}

function ApplicantDetails({
  applicant,
  onBack,
  onStatus,
  onSaveNote,
  onPreview,
}) {
  const [note, setNote] = useState(applicant.notes);
  const [saved, setSaved] = useState(false);

  const details = (title, values) => (
    <section className="detail-section">
      <h2>{title}</h2>
      <dl>
        {values.map(([label, value]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );

  return (
    <>
      <button className="back-link" onClick={onBack}>
        <Icon name="back" />
        Back to applications
      </button>

      <section className="applicant-summary">
        <div className="applicant-avatar">{initials(applicant.name)}</div>
        <div className="applicant-identity">
          <h2>{applicant.name}</h2>
          <p>
            {applicant.id} · Submitted {applicant.submitted}
          </p>
          <p>
            {applicant.phone} · {applicant.email}
          </p>
          <StatusBadge status={applicant.status} />
        </div>

        <div className="applicant-actions">
          <button
            className="button primary"
            disabled={applicant.status === "Shortlisted"}
            onClick={() => onStatus([applicant.id], "Shortlisted")}
          >
            Shortlist
          </button>
          <button
            className="button outline"
            disabled={applicant.status === "Rejected"}
            onClick={() => onStatus([applicant.id], "Rejected")}
          >
            Reject
          </button>
          <label className="status-control">
            Status
            <select
              value={applicant.status}
              onChange={(event) =>
                onStatus([applicant.id], event.target.value)
              }
            >
              {APPLICATION_STATUSES.map((status) => (
                <option key={status}>{status}</option>
              ))}
            </select>
          </label>
        </div>
      </section>

      <div className="applicant-details">
        {details("Personal information", [
          ["Date of birth", applicant.birth],
          ["Gender", applicant.gender],
          ["City", applicant.city],
          ["Emergency contact", applicant.emergencyName],
          ["Contact phone", applicant.emergencyPhone],
          ["Relationship", applicant.relationship],
        ])}
        {details("Experience", [
          [
            "Ushering",
            applicant.experience
              ? "Yes · conferences and award events"
              : "No previous experience",
          ],
          ["Education", applicant.education],
          ["Occupation", applicant.occupation],
          ["Languages", applicant.languages.join(", ")],
          ["Skills", applicant.skills.join(", ")],
        ])}
        {details("Availability", [
          ["Time", `${applicant.from} – ${applicant.until}`],
          ["Preferred shift", applicant.shift],
          ["Full event", applicant.fullEvent ? "Yes" : "No"],
          ["Orientation", applicant.orientation],
        ])}
      </div>

      <section className="dashboard-panel applicant-documents">
        <h2>Documents</h2>
        {[
          ["photo", "Profile photograph", "Verified"],
          [
            "id",
            "ID document",
            applicant.documents.id ? "Pending verification" : "Missing",
          ],
          [
            "proof",
            "Proof of experience (optional)",
            applicant.documents.proof
              ? "Pending verification"
              : "Not provided",
          ],
          [
            "cv",
            "CV",
            applicant.cvVerified ? "Verified" : "Pending verification",
          ],
        ].map(([kind, label, status]) => (
          <div className="document-row" key={kind}>
            <span className="document-icon">
              <Icon name={kind === "photo" ? "users" : "file"} />
            </span>
            <div>
              <h3>{label}</h3>
              <p>
                {kind === "photo" ? "Image" : "Document"} ·{" "}
                <span
                  className={
                    status === "Verified"
                      ? "verified-label"
                      : "pending-label"
                  }
                >
                  {status}
                </span>
              </p>
            </div>
            <button
              className="button outline"
              disabled={!applicant.documents[kind]}
              onClick={() => onPreview(applicant, kind)}
            >
              Preview
              <span className="sr-only">
                {" "}
                {label} for {applicant.name}
              </span>
            </button>
          </div>
        ))}
      </section>

      <div className="notes-history-grid">
        <section className="internal-notes">
          <label htmlFor="internal-note">Internal notes</label>
          <p>
            Notes stay in this preview and clear when you leave the
            dashboard or refresh.
          </p>
          <textarea
            id="internal-note"
            placeholder="Add a note about this applicant…"
            maxLength={2000}
            value={note}
            onChange={(event) => {
              setNote(event.target.value);
              setSaved(false);
            }}
          />
          <div className="notes-actions">
            <span role="status">
              {saved
                ? "Saved for this preview."
                : `${note.length}/2000 characters`}
            </span>
            <button
              className="button primary"
              onClick={() => {
                onSaveNote(applicant.id, note);
                setSaved(true);
              }}
            >
              Save note
            </button>
          </div>
        </section>
        <ActivityHistory history={applicant.history} />
      </div>
    </>
  );
}

function Dashboard({ onHome, onLogout }) {
  const [tab, setTab] = useState("overview");
  const [applications, setApplications] = useState(demoApplications);
  const [admins, setAdmins] = useState(demoAdmins);

  const emptyFilters = {
    query: "",
    status: "",
    city: "",
    experience: "",
    availability: "",
    language: "",
  };

  const [filters, setFilters] = useState(emptyFilters);
  const [selected, setSelected] = useState([]);
  const [page, setPage] = useState(1);
  const [activeId, setActiveId] = useState(null);
  const [notice, setNotice] = useState("");
  const [preview, setPreview] = useState(null);

  const previewDialog = useRef(null);
  const heading = useRef(null);
  const didMount = useRef(false);

  const filtered = filterApplications(applications, filters);
  const perPage = 8;
  const pageCount = Math.max(1, Math.ceil(filtered.length / perPage));
  const currentPage = Math.min(page, pageCount);
  const rows = filtered.slice(
    (currentPage - 1) * perPage,
    currentPage * perPage
  );
  const activeApplicant = applications.find(
    (applicant) => applicant.id === activeId
  );

  const allSelected =
    filtered.length > 0 &&
    filtered.every((applicant) => selected.includes(applicant.id));

  const titles = {
    overview: "Recruitment dashboard",
    applications: activeApplicant ? "Application details" : "Applications",
    documents: "Documents",
    reports: "Reports & Analytics",
    users: "Admin users",
  };

  useEffect(() => {
    if (preview) previewDialog.current?.showModal();
  }, [preview]);

  useEffect(() => {
    if (didMount.current) {
      heading.current?.focus();
      window.scrollTo({ top: 0, behavior: "auto" });
    }
    didMount.current = true;
  }, [tab, activeId]);

  function navigate(next) {
    setTab(next);
    setActiveId(null);
    setNotice("");
  }

  function openApplicant(id) {
    setTab("applications");
    setActiveId(id);
    setNotice("");
  }

  function changeFilter(name, value) {
    setFilters((previous) => ({ ...previous, [name]: value }));
    setPage(1);
    setSelected([]);
  }

  function setStatus(ids, status) {
    setApplications((previous) =>
      previous.map((applicant) =>
        ids.includes(applicant.id) && applicant.status !== status
          ? {
              ...applicant,
              status,
              history: [
                ...applicant.history,
                {
                  id: crypto.randomUUID(),
                  action: `${applicant.status} → ${status}`,
                  actor: "Demo admin",
                  at: new Date().toISOString(),
                },
              ],
            }
          : applicant
      )
    );

    setSelected([]);
    setNotice(
      `${ids.length} ${
        ids.length === 1 ? "application" : "applications"
      } marked ${status.toLowerCase()} in this preview.`
    );
  }

  function exportCsv(items = filtered) {
    const url = URL.createObjectURL(
      new Blob([csvText(items)], {
        type: "text/csv;charset=utf-8;",
      })
    );
    const link = document.createElement("a");
    link.href = url;
    link.download = "krinfud-demo-applications.csv";
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    setNotice(`Exported ${items.length} sample applications.`);
  }

  function previewDocument(applicant, kind) {
    setPreview({ applicant, kind });
  }

  const filterSelect = (name, label, options) => (
    <label className="filter-label">
      <span>{label}</span>
      <select
        value={filters[name]}
        onChange={(event) => changeFilter(name, event.target.value)}
      >
        <option value="">All</option>
        {options.map((option) => (
          <option key={option}>{option}</option>
        ))}
      </select>
    </label>
  );

  const stats = [
    ["file", applications.length, "Total applications", ""],
    ...APPLICATION_STATUSES.map((status, index) => [
      ["file", "clock", "calendar", "shield", "close", "back"][index],
      applications.filter((applicant) => applicant.status === status)
        .length,
      status,
      status,
    ]),
  ];

  return (
    <div className="dashboard">
      <aside className="sidebar">
        <div className="admin-logo">TCA Admin</div>

        <nav className="admin-nav" aria-label="Admin navigation">
          {[
            ["overview", "Dashboard", "grid"],
            ["applications", "Applications", "users"],
            ["documents", "Documents", "file"],
            ["reports", "Reports & Analytics", "chart"],
            ["users", "Admin users", "shield"],
          ].map(([id, title, icon]) => (
            <button
              key={id}
              className={tab === id ? "active" : ""}
              aria-current={tab === id ? "page" : undefined}
              onClick={() => navigate(id)}
            >
              <Icon name={icon} />
              {title}
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <span className="preview-pill">Frontend preview</span>
          <button className="sidebar-home" onClick={onLogout}>
            Sign out of demo
          </button>
          <button className="sidebar-home" onClick={onHome}>
            ← Back to website
          </button>
        </div>
      </aside>

      <main className="dashboard-main">
        <header className="dashboard-header">
          <div>
            <h1 ref={heading} tabIndex={-1}>
              {titles[tab]}
            </h1>
            <p>
              {tab === "overview"
                ? "Overview of the current recruitment campaign"
                : "Manage your usher recruitment"}
            </p>
          </div>
          <div className="admin-profile">
            <span className="avatar">A</span>
            <span>{admins[0].name}</span>
          </div>
        </header>

        <div className="demo-banner">
          <span className="demo-dot" />
          <p>
            Sample data · Changes are temporary. No applications are sent
            or saved to a server.
          </p>
        </div>

        {notice && (
          <p className="dashboard-notice" role="status">
            {notice}
          </p>
        )}

        {tab === "overview" && (
          <>
            <div className="stats">
              {stats.map(([icon, count, title, status]) => (
                <button
                  className={`stat-card stat-${statusClass(title)}`}
                  key={title}
                  onClick={() => {
                    setFilters({ ...emptyFilters, status });
                    setPage(1);
                    setSelected([]);
                    navigate("applications");
                  }}
                >
                  <span className="stat-icon">
                    <Icon name={icon} />
                  </span>
                  <strong>{count.toLocaleString()}</strong>
                  <span className="stat-label">{title}</span>
                </button>
              ))}
            </div>

            <ApplicationCharts applications={applications} />

            <section className="dashboard-panel recent-applications">
              <div className="panel-heading">
                <h2>Recent applications</h2>
                <button
                  className="text-button"
                  onClick={() => navigate("applications")}
                >
                  View all →
                </button>
              </div>

              <div className="table-wrapper">
                <table>
                  <thead>
                    <tr>
                      {[
                        "Applicant",
                        "Phone number",
                        "Submission date",
                        "Status",
                      ].map((title) => (
                        <th scope="col" key={title}>
                          {title}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {applications.slice(0, 5).map((applicant) => (
                      <tr key={applicant.id}>
                        <td>
                          <button
                            className="applicant-link"
                            onClick={() => openApplicant(applicant.id)}
                          >
                            {applicant.name}
                          </button>
                        </td>
                        <td>{applicant.phone}</td>
                        <td>{applicant.submitted}</td>
                        <td>
                          <StatusBadge status={applicant.status} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          </>
        )}

        {tab === "applications" &&
          (activeApplicant ? (
            <ApplicantDetails
              key={activeApplicant.id}
              applicant={activeApplicant}
              onBack={() => {
                setActiveId(null);
                setNotice("");
              }}
              onStatus={setStatus}
              onSaveNote={(id, notes) =>
                setApplications((previous) =>
                  previous.map((applicant) =>
                    applicant.id === id
                      ? {
                          ...applicant,
                          notes,
                          history:
                            applicant.notes === notes
                              ? applicant.history
                              : [
                                  ...applicant.history,
                                  {
                                    id: crypto.randomUUID(),
                                    action: notes.trim()
                                      ? "Internal note updated"
                                      : "Internal note cleared",
                                    actor: "Demo admin",
                                    at: new Date().toISOString(),
                                  },
                                ],
                        }
                      : applicant
                  )
                )
              }
              onPreview={previewDocument}
            />
          ) : (
            <>
              <div className="list-heading">
                <p>
                  {filtered.length}{" "}
                  {filtered.length === 1 ? "application" : "applications"}
                </p>
                <button
                  className="button outline"
                  disabled={!filtered.length}
                  onClick={() => exportCsv()}
                >
                  Export CSV
                </button>
              </div>

              <section
                className="application-filters"
                aria-label="Application filters"
              >
                <label className="filter-label search-filter">
                  <span>Search applications</span>
                  <input
                    type="search"
                    placeholder="Search name, email, phone or reference"
                    value={filters.query}
                    onChange={(event) =>
                      changeFilter("query", event.target.value)
                    }
                  />
                </label>

                {filterSelect("status", "Status", APPLICATION_STATUSES)}
                {filterSelect(
                  "city",
                  "City",
                  [...new Set(applications.map((item) => item.city))]
                )}
                {filterSelect("experience", "Ushering experience", [
                  "Yes",
                  "No",
                ])}
                {filterSelect("availability", "Availability", [
                  "Morning",
                  "Afternoon",
                  "Evening",
                  "No preference",
                ])}
                {filterSelect("language", "Language", [
                  "Amharic",
                  "English",
                  "Oromiffa",
                ])}

                <button
                  className="text-button clear-filters"
                  onClick={() => {
                    setFilters(emptyFilters);
                    setPage(1);
                    setSelected([]);
                  }}
                >
                  Clear filters
                </button>
              </section>

              {selected.length > 0 && (
                <div className="bulk-actions">
                  <strong>{selected.length} selected</strong>
                  <button
                    className="button primary"
                    onClick={() => setStatus(selected, "Under review")}
                  >
                    Mark under review
                  </button>
                  <button
                    className="button outline"
                    onClick={() => setStatus(selected, "Rejected")}
                  >
                    Reject selected
                  </button>
                  <button
                    className="text-button"
                    onClick={() => setSelected([])}
                  >
                    Clear selection
                  </button>
                </div>
              )}

              <div className="table-wrapper">
                <table className="applications-table">
                  <thead>
                    <tr>
                      <th scope="col">
                        <input
                          type="checkbox"
                          aria-label="Select all matching applications"
                          checked={allSelected}
                          disabled={!filtered.length}
                          ref={(node) => {
                            if (node) {
                              node.indeterminate =
                                selected.length > 0 && !allSelected;
                            }
                          }}
                          onChange={(event) =>
                            setSelected(
                              event.target.checked
                                ? filtered.map((applicant) => applicant.id)
                                : []
                            )
                          }
                        />
                      </th>
                      {[
                        "Profile",
                        "Reference",
                        "Full name",
                        "Phone number",
                        "Submission date",
                        "City",
                        "Availability",
                        "Status",
                      ].map((title) => (
                        <th scope="col" key={title}>
                          {title}
                        </th>
                      ))}
                    </tr>
                  </thead>

                  <tbody>
                    {rows.length ? (
                      rows.map((applicant) => (
                        <tr
                          key={applicant.id}
                          className={
                            selected.includes(applicant.id)
                              ? "selected-row"
                              : ""
                          }
                        >
                          <td>
                            <input
                              type="checkbox"
                              aria-label={`Select ${applicant.name}`}
                              checked={selected.includes(applicant.id)}
                              onChange={(event) =>
                                setSelected((previous) =>
                                  event.target.checked
                                    ? [...previous, applicant.id]
                                    : previous.filter(
                                        (id) => id !== applicant.id
                                      )
                                )
                              }
                            />
                          </td>
                          <td>
                            <span
                              className="table-avatar"
                              aria-hidden="true"
                            >
                              {initials(applicant.name)}
                            </span>
                          </td>
                          <td>
                            <button
                              className="applicant-link reference-link"
                              onClick={() => openApplicant(applicant.id)}
                            >
                              {applicant.id}
                            </button>
                          </td>
                          <td>
                            <button
                              className="applicant-link"
                              onClick={() => openApplicant(applicant.id)}
                            >
                              {applicant.name}
                            </button>
                          </td>
                          <td>{applicant.phone}</td>
                          <td>{applicant.submitted}</td>
                          <td>{applicant.city}</td>
                          <td>{applicant.shift}</td>
                          <td>
                            <StatusBadge status={applicant.status} />
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td className="empty-table" colSpan={9}>
                          No applications match your filters. Try a
                          different search or clear the filters.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

              <div className="pagination">
                <p>
                  Showing{" "}
                  {filtered.length
                    ? (currentPage - 1) * perPage + 1
                    : 0}
                  –{Math.min(currentPage * perPage, filtered.length)} of{" "}
                  {filtered.length}
                </p>

                <nav aria-label="Application pages">
                  <button
                    className="page-control"
                    disabled={currentPage === 1}
                    aria-label="Previous page"
                    onClick={() => setPage(currentPage - 1)}
                  >
                    ‹
                  </button>

                  {Array.from({ length: pageCount }, (_, index) => (
                    <button
                      className={`page-control ${
                        currentPage === index + 1 ? "current-page" : ""
                      }`}
                      aria-current={
                        currentPage === index + 1 ? "page" : undefined
                      }
                      aria-label={`Page ${index + 1}`}
                      key={index}
                      onClick={() => setPage(index + 1)}
                    >
                      {index + 1}
                    </button>
                  ))}

                  <button
                    className="page-control"
                    disabled={currentPage === pageCount}
                    aria-label="Next page"
                    onClick={() => setPage(currentPage + 1)}
                  >
                    ›
                  </button>
                </nav>
              </div>
            </>
          ))}

        {tab === "documents" && (
          <section className="dashboard-panel">
            <div className="panel-heading">
              <h2>Applicant documents</h2>
              <span className="helper">Illustrative previews only</span>
            </div>
            <div className="table-wrapper">
              <table>
                <thead>
                  <tr>
                    {[
                      "Applicant",
                      "Document",
                      "Verification",
                      "Preview",
                    ].map((title) => (
                      <th key={title} scope="col">
                        {title}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {applications.map((applicant) => (
                    <tr key={applicant.id}>
                      <td>
                        <button
                          className="applicant-link"
                          onClick={() => openApplicant(applicant.id)}
                        >
                          {applicant.name}
                        </button>
                      </td>
                      <td>CV</td>
                      <td>
                        <span
                          className={
                            applicant.cvVerified
                              ? "verified-label"
                              : "pending-label"
                          }
                        >
                          {applicant.cvVerified
                            ? "Verified"
                            : "Pending verification"}
                        </span>
                      </td>
                      <td>
                        <button
                          className="button outline"
                          onClick={() =>
                            previewDocument(applicant, "cv")
                          }
                        >
                          Preview
                          <span className="sr-only">
                            {" "}
                            CV for {applicant.name}
                          </span>
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {tab === "reports" && (
          <ReportsAnalytics
            applications={applications}
            filteredApplications={filtered}
          />
        )}

        {tab === "users" && (
          <AdminUsers users={admins} onChange={setAdmins} />
        )}

        <dialog
          ref={previewDialog}
          className="document-dialog"
          aria-labelledby="document-preview-title"
          onClose={() => setPreview(null)}
        >
          {preview && (
            <>
              <div className="panel-heading">
                <h2 id="document-preview-title">
                  {
                    {
                      photo: "Profile photograph",
                      cv: "CV preview",
                      id: "Sample ID document",
                      proof: "Sample proof of experience",
                    }[preview.kind]
                  }
                </h2>
                <button
                  className="dialog-close"
                  aria-label="Close document preview"
                  onClick={() => previewDialog.current?.close()}
                >
                  <Icon name="close" />
                </button>
              </div>

              <p>
                Sample document for {preview.applicant.name}. No real
                file has been uploaded.
              </p>

              {preview.kind === "photo" ? (
                <div className="sample-photo">
                  <Icon name="users" />
                  <strong>{preview.applicant.name}</strong>
                  <span>Profile photo placeholder</span>
                </div>
              ) : preview.kind === "id" || preview.kind === "proof" ? (
                <div className="sample-photo">
                  <Icon name="file" />
                  <strong>
                    {preview.kind === "id"
                      ? "ID document placeholder"
                      : "Experience document placeholder"}
                  </strong>
                  <span>
                    {preview.applicant.name} · Illustration only, not a
                    real document
                  </span>
                </div>
              ) : (
                <article className="sample-cv">
                  <p className="eyebrow">SAMPLE CV</p>
                  <h3>{preview.applicant.name}</h3>
                  <p>
                    {preview.applicant.email} ·{" "}
                    {preview.applicant.city}
                  </p>
                  <h4>Profile</h4>
                  <p>
                    Enthusiastic applicant interested in welcoming
                    guests and supporting event operations.
                  </p>
                  <h4>Education</h4>
                  <p>{preview.applicant.education}</p>
                  <h4>Experience</h4>
                  <p>
                    {preview.applicant.experience
                      ? "Guest registration and ushering support at conferences and award events."
                      : "Entry-level applicant, ready for orientation and training."}
                  </p>
                  <h4>Skills and languages</h4>
                  <p>{preview.applicant.skills.join(" · ")}</p>
                  <p>{preview.applicant.languages.join(" · ")}</p>
                </article>
              )}

              <button
                className="button primary"
                onClick={() => previewDialog.current?.close()}
              >
                Close preview
              </button>
            </>
          )}
        </dialog>
      </main>
    </div>
  );
}

function validate(step, draft, files) {
  const errors = {};

  const required = (key) => {
    if (!draft[key].trim()) {
      errors[key] = "Please complete this field.";
    }
  };

  const phoneValid = (value) =>
    /^[+\d\s().-]+$/.test(value) &&
    value.replace(/\D/g, "").length >= 7 &&
    value.replace(/\D/g, "").length <= 15;

  if (step === 0) {
    ["fullName", "subcity", "emergencyName"].forEach(required);

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(draft.email.trim())) {
      errors.email = "Enter a valid email address.";
    }

    ["phone", "emergencyPhone"].forEach((key) => {
      if (!phoneValid(draft[key])) {
        errors[key] = "Enter a valid phone number.";
      }
    });

    const birth = new Date(draft.birth + "T12:00:00");
    const today = new Date();
    let age = today.getFullYear() - birth.getFullYear();

    if (
      today.getMonth() < birth.getMonth() ||
      (today.getMonth() === birth.getMonth() &&
        today.getDate() < birth.getDate())
    ) {
      age--;
    }

    if (!draft.birth || Number.isNaN(age) || age < 18 || age > 110) {
      errors.birth =
        "Enter a valid birth date. You must be at least 18.";
    }
  }

  if (step === 1) {
    ["experience", "education", "occupation", "motivation"].forEach(
      required
    );

    if (draft.experience === "Yes") required("experienceDetails");

    if (!draft.languages.length) {
      errors.languages = "Select at least one language.";
    }

    if (draft.languages.includes("Other")) required("otherLanguage");
  }

  if (step === 2) {
    if (!draft.fullEvent) {
      const timeValid = (value) =>
        /^([01]\d|2[0-3]):[0-5]\d$/.test(value);

      if (!timeValid(draft.availableFrom)) {
        errors.availableFrom = "Choose the time you can start.";
      }

      if (!timeValid(draft.availableUntil)) {
        errors.availableUntil = "Choose the time you can finish.";
      }

      if (
        timeValid(draft.availableFrom) &&
        timeValid(draft.availableUntil) &&
        draft.availableFrom === draft.availableUntil
      ) {
        errors.availableUntil =
          "Choose a finish time different from your start time, or select the full event.";
      }
    }

    if (!draft.shifts.length) {
      errors.shifts = "Select at least one preferred shift.";
    }

    required("orientation");
  }

  if (step === 3) {
    if (!files.photo) errors.photo = "Please select a photo.";
    if (!files.id) errors.id = "Please select your ID document.";

    if (!draft.privacy) {
      errors.privacy = "Please read and accept the privacy notice.";
    }

    if (!draft.accuracy) {
      errors.accuracy =
        "Please confirm your information is accurate.";
    }
  }

  return errors;
}

export default function Page() {
  const [view, setView] = useState("home");
  const [step, setStep] = useState(0);
  const [highestStep, setHighestStep] = useState(0);
  const [draft, setDraft] = useState(emptyDraft);
  const [files, setFiles] = useState(emptyFiles);
  const [errors, setErrors] = useState({});
  const [newSkill, setNewSkill] = useState("");
  const [addingSkill, setAddingSkill] = useState(false);
  const [reviewConfirmed, setReviewConfirmed] = useState(false);
  const [editingReview, setEditingReview] = useState(false);
  const [receipt, setReceipt] = useState(null);

  const stepHeading = useRef(null);
  const dialog = useRef(null);
  const form = useRef(null);
  const focusErrors = useRef(false);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "auto" });
    stepHeading.current?.focus();
  }, [view, step]);

  useEffect(() => {
    if (focusErrors.current) {
      focusErrors.current = false;
      form.current
        ?.querySelector('[aria-invalid="true"]')
        ?.focus();
    }
  }, [errors]);

  function update(name, value) {
    setReviewConfirmed(false);
    setDraft((previous) => ({ ...previous, [name]: value }));

    setErrors((previous) =>
      ["availableFrom", "availableUntil", "fullEvent"].includes(name)
        ? {
            ...previous,
            availableFrom: undefined,
            availableUntil: undefined,
          }
        : { ...previous, [name]: undefined }
    );
  }

  function checkSteps(last) {
    for (let index = 0; index <= Math.min(last, 3); index++) {
      const found = validate(index, draft, files);

      if (Object.keys(found).length) {
        focusErrors.current = true;
        setStep(index);
        setErrors(found);
        return false;
      }
    }

    return true;
  }

  function changeStep(next) {
    if (next > step && !checkSteps(next - 1)) return;
    setEditingReview(false);
    setErrors({});
    setStep(next);
  }

  function editReview(next) {
    setReviewConfirmed(false);
    setEditingReview(true);
    setErrors({});
    setStep(next);
  }

  function resetApplication() {
    setDraft(emptyDraft());
    setFiles(emptyFiles());
    setStep(0);
    setHighestStep(0);
    setReviewConfirmed(false);
    setEditingReview(false);
    setNewSkill("");
    setAddingSkill(false);
    setErrors({});
  }

  function submit(event) {
    event.preventDefault();

    if (!checkSteps(editingReview || step === 4 ? 3 : step)) {
      return;
    }

    if (step === 4 && !reviewConfirmed) {
      focusErrors.current = true;
      setErrors({
        review: "Confirm that you have reviewed your details.",
      });
      return;
    }

    setErrors({});

    if (step < 4) {
      const next = editingReview ? 4 : step + 1;
      setHighestStep((previous) => Math.max(previous, next));
      setStep(next);
      setEditingReview(false);
    } else {
      setReceipt({
        reference: `DEMO-TCA-${crypto
          .randomUUID()
          .slice(0, 8)
          .toUpperCase()}`,
        name: draft.fullName.trim(),
        availability: availabilityText(draft),
        shifts: draft.shifts.join(", "),
        createdAt: new Date().toISOString(),
      });

      resetApplication();
      setView("success");
    }
  }

  function addSkill() {
    const value = newSkill.trim();
    if (!value) return;

    const match = [...SKILLS, ...draft.customSkills].find(
      (item) => item.toLowerCase() === value.toLowerCase()
    );

    setDraft((previous) => ({
      ...previous,
      customSkills: match
        ? previous.customSkills
        : [...previous.customSkills, value],
      skills: [...new Set([...previous.skills, match || value])],
    }));

    setNewSkill("");
    setAddingSkill(false);
    setReviewConfirmed(false);
  }

  const field = (name, label, extra = {}) => (
    <Field
      key={name}
      name={name}
      label={label}
      value={draft[name]}
      onChange={(value) => update(name, value)}
      error={errors[name]}
      {...extra}
    />
  );

  const choices = (name, label, options, radio = false) => (
    <Choices
      name={name}
      label={label}
      options={options}
      value={draft[name]}
      onChange={(value) => update(name, value)}
      radio={radio}
      error={errors[name]}
    />
  );

  if (view === "home") {
    return (
      <Landing
        onApply={() => setView("apply")}
        onDashboard={() => setView("login")}
      />
    );
  }

  if (view === "login") {
    return (
      <AdminLogin
        onLogin={() => setView("dashboard")}
        onHome={() => setView("home")}
      />
    );
  }

  if (view === "dashboard") {
    return (
      <Dashboard
        onHome={() => setView("home")}
        onLogout={() => setView("login")}
      />
    );
  }

  if (view === "success") {
    return (
      <ApplicationComplete
        receipt={receipt}
        onHome={() => {
          setReceipt(null);
          setView("home");
        }}
        onRestart={() => {
          setReceipt(null);
          resetApplication();
          setView("apply");
        }}
      />
    );
  }

  return (
    <main className="application-page modern-application">
      <div className="wizard">
        <header className="application-brandbar">
          <div className="application-topline">
            <button className="application-wordmark" onClick={() => setView("home")} aria-label="Krinfud Ushers home">+krinfud</button>
            <span className="application-edition">CREW APPLICATION</span>
            <button className="back-link" onClick={() => setView("home")}>Back to overview</button>
          </div>
          <h2 className="application-display">Join the crew.</h2>
          <nav aria-label="Application progress" className="application-progress">
            <ol>
              {STEPS.map((title, index) => (
                <li key={title}>
                  <button
                    type="button"
                    className={`progress-stop ${index === step ? "active" : index < step ? "completed" : ""}`}
                    disabled={index > highestStep}
                    aria-current={index === step ? "step" : undefined}
                    aria-label={`Step ${index + 1}: ${title}`}
                    onClick={() => changeStep(index)}
                  >
                    <span className="progress-line" aria-hidden="true" />
                    <span className="progress-label">{["Personal", "Experience", "Availability", "Documents", "Review"][index]}</span>
                  </button>
                </li>
              ))}
            </ol>
          </nav>
        </header>

        <aside className="application-intro">
          <span className="intro-eyebrow">GOOD PEOPLE. GREAT EVENTS.</span>
          <h2>Make an<br />entrance.</h2>
          <p>Bring your energy to the team behind the experience. Every welcome, every detail, every moment counts.</p>
          <div className="intro-role"><Icon name="users" /><span>Welcome guests.<br /><small>Be the first friendly face.</small></span></div>
          <div className="intro-role"><Icon name="handshake" /><span>Support the team.<br /><small>Help the event run smoothly.</small></span></div>
          <div className="intro-role"><Icon name="calendar" /><span>Be part of the moment.<br /><small>Create an experience to remember.</small></span></div>
          <div className="intro-note"><span>BEFORE YOU START</span><p>Keep your photo and ID ready. You can review your details before finishing.</p></div>
          <div className="crew-print" aria-hidden="true"><span>KRINFUD / USHERS</span><strong>PEOPLE<br />MAKE THE<br /><em>EVENT.</em></strong><span>YOUR ENERGY BELONGS HERE.</span></div>
        </aside>

        <form
          ref={form}
          className="form-card"
          onSubmit={submit}
          noValidate
        >
          <div className="application-step-meta">
            <span>YOUR APPLICATION</span>
            <span>Step <strong>{String(step + 1).padStart(2, "0")}</strong> / {String(STEPS.length).padStart(2, "0")}</span>
          </div>

          <div className="application-body" key={step}>
          <h1 ref={stepHeading} tabIndex={-1}>
            {
              [
                "Tell us about yourself.",
                "Show us your strengths.",
                "Your availability.",
                "The finishing touches.",
                "Review your details.",
              ][step]
            }
          </h1>

          <p className="form-description">
            {
              [
                "Great events start with great people. Tell us a little about yourself.",
                "Share your experience, skills and the languages you speak.",
                "Choose your available hours and the shifts that work for you.",
                "Add your photo and ID, then check the confirmations below.",
                "Take a moment to check your details. You can still edit anything.",
              ][step]
            }
          </p>

          {step === 0 && (
            <div className="form-grid">
              {field("fullName", "Full Name", { placeholder: "Your full name" })}
              {field("email", "Email", {
                type: "email",
                placeholder: "you@example.com",
              })}
              {field("phone", "Phone", {
                type: "tel",
                placeholder: "+251",
              })}
              {field("birth", "Date of Birth", { type: "date" })}
              <div className="gender-field">{choices("gender", "Gender (optional)", ["Male", "Female"], true)}</div>
              {field("subcity", "Subcity", { placeholder: "e.g. Bole" })}
              <div className="form-section-label"><span>Emergency contact</span><span>Someone we can reach if needed</span></div>
              {field("emergencyName", "Emergency Contact Name")}
              {field("emergencyPhone", "Emergency Contact Phone", {
                type: "tel",
                placeholder: "+251",
              })}
            </div>
          )}

          {step === 1 && (
            <>
              {choices(
                "experience",
                "Do you have ushering experience?",
                ["Yes", "No"],
                true
              )}

              {draft.experience === "Yes" && (
                <div className="experience-details">
                  {field(
                    "experienceDetails",
                    "Please describe your ushering experience",
                    {
                      type: "textarea",
                      placeholder:
                        "Which events have you worked at, and what did you do?",
                    }
                  )}
                </div>
              )}

              <div className="form-grid space-bottom">
                {field("education", "Highest level completed", {
                  options: EDUCATION,
                })}
                {field("occupation", "Occupation", {
                  placeholder: "Student, employee…",
                })}
              </div>

              {choices("languages", "Languages spoken", LANGUAGES)}

              {draft.languages.includes("Other") && (
                <div className="space-bottom">
                  {field("otherLanguage", "Other language")}
                </div>
              )}

              {choices("skills", "Skills (optional)", [
                ...SKILLS,
                ...draft.customSkills,
              ])}

              <button
                type="button"
                className="button outline add-skill"
                onClick={() => setAddingSkill(!addingSkill)}
              >
                + Add a skill
              </button>

              {addingSkill && (
                <div className="custom-skill">
                  <input
                    aria-label="Custom skill"
                    maxLength={40}
                    placeholder="Enter a skill"
                    value={newSkill}
                    onChange={(event) => setNewSkill(event.target.value)}
                    onKeyDown={(event) => {
                      if (event.key === "Enter") {
                        event.preventDefault();
                        addSkill();
                      }
                    }}
                  />
                  <button
                    type="button"
                    className="button primary"
                    onClick={addSkill}
                  >
                    Add
                  </button>
                </div>
              )}

              <div className="space-top">
                {field(
                  "motivation",
                  "Why do you want to be a Krinfud usher?",
                  {
                    type: "textarea",
                    placeholder:
                      "Tell us what you would bring to the team.",
                  }
                )}
              </div>
            </>
          )}

          {step === 2 && (
            <>
              <fieldset>
                <legend>Available time</legend>
                <div className="form-grid">
                  {field("availableFrom", "From", {
                    type: "time",
                    disabled: draft.fullEvent,
                  })}
                  {field("availableUntil", "To", {
                    type: "time",
                    disabled: draft.fullEvent,
                  })}
                </div>
                <p className="helper space-top">
                  {draft.fullEvent
                    ? "You are available from the start of the event until it finishes."
                    : draft.availableFrom &&
                        draft.availableUntil &&
                        draft.availableUntil < draft.availableFrom
                      ? "Your finish time is on the following day. Use the local time at the event location."
                      : "Use the local time at the event location. A finish time earlier than the start means the following day."}
                </p>
              </fieldset>

              <div className="full-event">
                <div>
                  <strong>Available for the full event</strong>
                  <p>Available from start to finish</p>
                </div>
                <label className="switch">
                  <input
                    type="checkbox"
                    role="switch"
                    aria-label="Available for the full event"
                    checked={draft.fullEvent}
                    onChange={(event) =>
                      update("fullEvent", event.target.checked)
                    }
                  />
                  <span className="switch-track" />
                </label>
              </div>

              <Choices
                name="shifts"
                label="Preferred shifts"
                options={[
                  "Morning",
                  "Afternoon",
                  "Evening",
                  "No preference",
                ]}
                value={draft.shifts}
                error={errors.shifts}
                onChange={(values) =>
                  update(
                    "shifts",
                    values.includes("No preference")
                      ? draft.shifts.includes("No preference")
                        ? values.filter(
                            (value) => value !== "No preference"
                          )
                        : ["No preference"]
                      : values
                  )
                }
              />

              {choices(
                "orientation",
                "Can you attend orientation? (date to be confirmed)",
                ["Yes", "No"],
                true
              )}

              {field("notes", "Additional notes", {
                type: "textarea",
                optional: true,
                placeholder: "Anything else you would like us to know?",
              })}
            </>
          )}

          {step === 3 && (
            <>
              <div className="upload-list">
                {[
                  ["photo", "Photo"],
                  ["id", "ID"],
                  ["cv", "CV"],
                  ["proof", "Proof of Experience"],
                ].map(([name, title], index) => (
                  <FileField
                    key={name}
                    name={name}
                    title={title}
                    optional={index > 1}
                    file={files[name]}
                    error={errors[name]}
                    onChange={(file) => {
                      setReviewConfirmed(false);
                      setFiles((previous) => ({
                        ...previous,
                        [name]: file,
                      }));
                      setErrors((previous) => ({
                        ...previous,
                        [name]: undefined,
                      }));
                    }}
                  />
                ))}
              </div>

              <div className="consents">
                <label>
                  <input
                    type="checkbox"
                    checked={draft.privacy}
                    onChange={(event) =>
                      update("privacy", event.target.checked)
                    }
                    aria-invalid={Boolean(errors.privacy)}
                    aria-describedby={
                      errors.privacy ? "privacy-error" : undefined
                    }
                  />
                  <span>
                    I have read and accept the{" "}
                    <button
                      className="text-button"
                      type="button"
                      onClick={() => dialog.current?.showModal()}
                    >
                      Privacy Policy
                    </button>
                    .
                  </span>
                </label>

                {errors.privacy && (
                  <p className="error" id="privacy-error">
                    {errors.privacy}
                  </p>
                )}

                <label>
                  <input
                    type="checkbox"
                    checked={draft.accuracy}
                    onChange={(event) =>
                      update("accuracy", event.target.checked)
                    }
                    aria-invalid={Boolean(errors.accuracy)}
                    aria-describedby={
                      errors.accuracy ? "accuracy-error" : undefined
                    }
                  />
                  <span>
                    I confirm that the information provided in my
                    application is true and complete.
                  </span>
                </label>

                {errors.accuracy && (
                  <p className="error" id="accuracy-error">
                    {errors.accuracy}
                  </p>
                )}
              </div>

              <p className="helper space-top">
                Front-end preview only. Files are not uploaded and
                application details are not saved.
              </p>
            </>
          )}

          {step === 4 && (
            <ReviewApplication
              draft={draft}
              files={files}
              onEdit={editReview}
              confirmed={reviewConfirmed}
              onConfirm={(value) => {
                setReviewConfirmed(value);
                setErrors((previous) => ({
                  ...previous,
                  review: undefined,
                }));
              }}
              error={errors.review}
            />
          )}

          </div>
          <div className="form-actions">
            <span className="form-action-hint">{step === 4 ? "One last check." : "A little closer to the team."}</span>
            <div className="form-action-buttons">
            <button
              type="button"
              className="button outline"
              onClick={() =>
                step ? changeStep(step - 1) : setView("home")
              }
            >
              Back
            </button>

            <button
              className={`button ${step === 4 ? "yellow" : "primary"}`}
              type="submit"
            >
              {step === 4
                ? "Complete application preview"
                : editingReview
                  ? "Save & return to review"
                  : step === 3
                    ? "Review application"
                    : "Continue"}
            </button>
            </div>
          </div>
        </form>

        <footer className="application-footer"><strong>+krinfud</strong><span>Good people. Great events.</span><span>USHERS / APPLICATION</span></footer>

        <dialog ref={dialog} aria-labelledby="privacy-title">
          <h2 id="privacy-title">Front-end privacy notice</h2>
          <p>
            This is a design preview. Your answers remain in memory
            while this page is open. Selected files stay on your device.
            Nothing is uploaded, sent to a recruitment team, or stored
            in a database.
          </p>
          <button
            type="button"
            className="button primary"
            onClick={() => dialog.current?.close()}
          >
            Close
          </button>
        </dialog>
      </div>
    </main>
  );
}