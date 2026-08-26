import React, { useEffect, useState } from "react";
import "./styles.css";

const API_URL = "http://localhost:5000/api";

/* -------------------- DATA -------------------- */

const commonIssues = [
  {
    id: "cold",
    title: "Cold & Cough",
    icon: "🔍",
    description:
      "Common symptoms such as cough, runny nose and mild throat irritation.",
  },
  {
    id: "fever",
    title: "Fever",
    icon: "🔍",
    description:
      "Fever information, common causes and general care guidance.",
  },
  {
    id: "headache",
    title: "Headache",
    icon: "🔍",
    description:
      "Information about common headaches and general wellness guidance.",
  },
];

const remedies = [
  {
    id: "tulsi",
    name: "Tulsi",
    icon: "🌿",
    description: "Traditionally used as part of wellness routines.",
  },
  {
    id: "ginger",
    name: "Ginger",
    icon: "🫚",
    description: "Commonly used in traditional home remedies.",
  },
  {
    id: "honey",
    name: "Honey",
    icon: "🍯",
    description: "Traditionally used in soothing wellness routines.",
  },
];

const doctors = [
  {
    id: "doctor1",
    name: "Dr. Ananya Rao",
    specialty: "General Physician",
    experience: "8 years",
    availability: "Available today",
  },
  {
    id: "doctor2",
    name: "Dr. Rahul Kumar",
    specialty: "Internal Medicine",
    experience: "10 years",
    availability: "Available tomorrow",
  },
  {
    id: "doctor3",
    name: "Dr. Priya Sharma",
    specialty: "Family Medicine",
    experience: "6 years",
    availability: "Available today",
  },
];

/* -------------------- APP -------------------- */

export default function App() {
  const [page, setPage] = useState("home");
  const [selectedIssue, setSelectedIssue] = useState(null);
  const [selectedRemedy, setSelectedRemedy] = useState(null);
  const [selectedDoctor, setSelectedDoctor] = useState(null);

  const [profile, setProfile] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("mediguide_profile")) || {
        name: "",
        age: "",
        gender: "",
        phone: "",
        email: "",
      };
    } catch {
      return {
        name: "",
        age: "",
        gender: "",
        phone: "",
        email: "",
      };
    }
  });

  const [records, setRecords] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("mediguide_records")) || [];
    } catch {
      return [];
    }
  });

  const [appointments, setAppointments] = useState(() => {
    try {
      return (
        JSON.parse(localStorage.getItem("mediguide_appointments")) || []
      );
    } catch {
      return [];
    }
  });

  const [reminders, setReminders] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("mediguide_reminders")) || [];
    } catch {
      return [];
    }
  });

  const [search, setSearch] = useState("");
  const [message, setMessage] = useState("");

  /* -------------------- SAVE LOCAL DATA -------------------- */

  useEffect(() => {
    localStorage.setItem("mediguide_profile", JSON.stringify(profile));
  }, [profile]);

  useEffect(() => {
    localStorage.setItem("mediguide_records", JSON.stringify(records));
  }, [records]);

  useEffect(() => {
    localStorage.setItem(
      "mediguide_appointments",
      JSON.stringify(appointments)
    );
  }, [appointments]);

  useEffect(() => {
    localStorage.setItem("mediguide_reminders", JSON.stringify(reminders));
  }, [reminders]);

  /* -------------------- HELPERS -------------------- */

  const navigate = (nextPage) => {
    setPage(nextPage);
    setSelectedIssue(null);
    setSelectedRemedy(null);
    setSelectedDoctor(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const goBack = () => {
    if (page === "issue-detail") {
      navigate("issues");
    } else if (page === "remedy-detail") {
      navigate("remedies");
    } else if (page === "doctor-detail") {
      navigate("doctors");
    } else if (page === "appointment-form") {
      navigate("doctors");
    } else if (page === "personal") {
      navigate("profile");
    } else if (page === "records") {
      navigate("profile");
    } else if (page === "appointments") {
      navigate("profile");
    } else if (page === "reminders") {
      navigate("profile");
    } else if (page === "settings") {
      navigate("profile");
    } else {
      navigate("home");
    }
  };

  const showMessage = (text) => {
    setMessage(text);

    setTimeout(() => {
      setMessage("");
    }, 2500);
  };

  /* -------------------- API FUNCTION -------------------- */

  const saveToBackend = async (endpoint, data) => {
    try {
      const response = await fetch(`${API_URL}/${endpoint}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        throw new Error("Backend request failed");
      }

      return true;
    } catch {
      console.log("Backend unavailable. Data saved locally.");
      return false;
    }
  };

  /* -------------------- SEARCH -------------------- */

  const handleSearch = () => {
    const value = search.trim().toLowerCase();

    if (!value) {
      showMessage("Please enter something to search.");
      return;
    }

    const issue = commonIssues.find((item) =>
      item.title.toLowerCase().includes(value)
    );

    const remedy = remedies.find((item) =>
      item.name.toLowerCase().includes(value)
    );

    if (issue) {
      setSelectedIssue(issue);
      navigate("issue-detail");
      return;
    }

    if (remedy) {
      setSelectedRemedy(remedy);
      navigate("remedy-detail");
      return;
    }

    showMessage("No matching information found.");
  };

  /* -------------------- PROFILE -------------------- */

  const updateProfile = (field, value) => {
    setProfile((previous) => ({
      ...previous,
      [field]: value,
    }));
  };

  const saveProfile = async (event) => {
    event.preventDefault();

    await saveToBackend("profile", profile);

    showMessage("Personal information saved successfully.");
    navigate("profile");
  };

  /* -------------------- RECORDS -------------------- */

  const addRecord = async (event) => {
    event.preventDefault();

    const form = new FormData(event.target);

    const record = {
      id: Date.now(),
      title: form.get("title"),
      doctor: form.get("doctor"),
      date: form.get("date"),
      notes: form.get("notes"),
    };

    setRecords((previous) => [...previous, record]);

    await saveToBackend("records", record);

    event.target.reset();

    showMessage("Health record saved successfully.");
  };

  const deleteRecord = (id) => {
    setRecords((previous) =>
      previous.filter((record) => record.id !== id)
    );

    showMessage("Record deleted.");
  };

  /* -------------------- APPOINTMENTS -------------------- */

  const bookAppointment = async (event) => {
    event.preventDefault();

    const form = new FormData(event.target);

    const appointment = {
      id: Date.now(),
      doctorId: selectedDoctor?.id,
      doctor: selectedDoctor?.name,
      specialty: selectedDoctor?.specialty,
      date: form.get("date"),
      time: form.get("time"),
      reason: form.get("reason"),
    };

    setAppointments((previous) => [...previous, appointment]);

    await saveToBackend("appointments", appointment);

    showMessage("Appointment booked successfully.");

    navigate("appointments");
  };

  const cancelAppointment = (id) => {
    setAppointments((previous) =>
      previous.filter((appointment) => appointment.id !== id)
    );

    showMessage("Appointment cancelled.");
  };

  /* -------------------- REMINDERS -------------------- */

  const addReminder = (event) => {
    event.preventDefault();

    const form = new FormData(event.target);

    const reminder = {
      id: Date.now(),
      title: form.get("title"),
      date: form.get("date"),
      time: form.get("time"),
    };

    setReminders((previous) => [...previous, reminder]);

    event.target.reset();

    showMessage("Reminder added successfully.");
  };

  const deleteReminder = (id) => {
    setReminders((previous) =>
      previous.filter((reminder) => reminder.id !== id)
    );

    showMessage("Reminder deleted.");
  };

  /* -------------------- HEADER -------------------- */

  const Header = () => (
    <header className="top-header">
      <button className="brand" onClick={() => navigate("home")}>
        <span className="brand-icon">🌿</span>
        <span>
          Medi<span>Guide</span>
        </span>
      </button>

      <div className="header-right">Healthcare companion</div>
    </header>
  );

  /* -------------------- BOTTOM NAV -------------------- */

  const BottomNav = () => (
    <nav className="bottom-nav">
      <button
        className={page === "home" ? "nav-item active" : "nav-item"}
        onClick={() => navigate("home")}
      >
        <span>⌂</span>
        <small>Home</small>
      </button>

      <button
        className={
          page === "remedies" || page === "remedy-detail"
            ? "nav-item active"
            : "nav-item"
        }
        onClick={() => navigate("remedies")}
      >
        <span>🌿</span>
        <small>Remedies</small>
      </button>

      <button
        className={
          page === "doctors" ||
          page === "doctor-detail" ||
          page === "appointment-form"
            ? "nav-item active"
            : "nav-item"
        }
        onClick={() => navigate("doctors")}
      >
        <span>🩺</span>
        <small>Doctors</small>
      </button>

      <button
        className={
          page === "records" ? "nav-item active" : "nav-item"
        }
        onClick={() => navigate("records")}
      >
        <span>📄</span>
        <small>Records</small>
      </button>

      <button
        className={
          page === "profile" ||
          page === "personal" ||
          page === "appointments" ||
          page === "reminders" ||
          page === "settings"
            ? "nav-item active"
            : "nav-item"
        }
        onClick={() => navigate("profile")}
      >
        <span>👤</span>
        <small>Profile</small>
      </button>
    </nav>
  );

  /* -------------------- HOME -------------------- */

  const HomePage = () => (
    <>
      <section className="hero">
        <p className="eyebrow">MediGuide</p>

        <h1>
          How can we
          <br />
          help you today?
        </h1>

        <div className="search-box">
          <span>⌕</span>

          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                handleSearch();
              }
            }}
            placeholder="Search health issues, remedies, doctors..."
          />

          <button onClick={handleSearch}>Search</button>
        </div>
      </section>

      <section className="home-grid">
        <button
          className="feature-card"
          onClick={() => navigate("issues")}
        >
          <span className="feature-icon">⌕</span>
          <strong>Common Issues</strong>
          <small>Explore common health concerns</small>
        </button>

        <button
          className="feature-card"
          onClick={() => navigate("remedies")}
        >
          <span className="feature-icon">🌿</span>
          <strong>Remedies</strong>
          <small>Explore traditional wellness information</small>
        </button>

        <button
          className="feature-card"
          onClick={() => showMessage("Medicine information coming soon.")}
        >
          <span className="feature-icon">💊</span>
          <strong>Medicine Info</strong>
          <small>Learn about medicines</small>
        </button>

        <button
          className="feature-card"
          onClick={() => navigate("doctors")}
        >
          <span className="feature-icon">👤</span>
          <strong>Find Doctor</strong>
          <small>Find and book a doctor</small>
        </button>

        <button
          className="feature-card"
          onClick={() => navigate("appointments")}
        >
          <span className="feature-icon">📅</span>
          <strong>Appointment</strong>
          <small>View your appointments</small>
        </button>

        <button
          className="feature-card"
          onClick={() => navigate("records")}
        >
          <span className="feature-icon">📄</span>
          <strong>Health Records</strong>
          <small>View and manage records</small>
        </button>
      </section>
    </>
  );

  /* -------------------- ISSUES -------------------- */

  const IssuesPage = () => (
    <PageContainer title="Common Health Issues">
      <div className="card-grid">
        {commonIssues.map((issue) => (
          <button
            className="info-card"
            key={issue.id}
            onClick={() => {
              setSelectedIssue(issue);
              navigate("issue-detail");
            }}
          >
            <span className="large-icon">{issue.icon}</span>
            <h3>{issue.title}</h3>
            <p>View information →</p>
          </button>
        ))}
      </div>
    </PageContainer>
  );

  /* -------------------- ISSUE DETAIL -------------------- */

  const IssueDetailPage = () => (
    <PageContainer title={selectedIssue?.title || "Health Issue"}>
      <div className="detail-card">
        <div className="detail-icon">🔎</div>

        <h2>{selectedIssue?.title}</h2>

        <p>
          {selectedIssue?.description ||
            "Health information will appear here."}
        </p>

        <div className="notice-box">
          <strong>General wellness information</strong>
          <p>
            This information is for educational purposes and is not a
            substitute for professional medical advice.
          </p>
        </div>

        <div className="detail-actions">
          <button
            className="primary-btn"
            onClick={() => navigate("doctors")}
          >
            Find a Doctor
          </button>

          <button
            className="secondary-btn"
            onClick={() => navigate("remedies")}
          >
            View Remedies
          </button>
        </div>
      </div>
    </PageContainer>
  );

  /* -------------------- REMEDIES -------------------- */

  const RemediesPage = () => (
    <PageContainer title="Traditional Remedies">
      <div className="card-grid">
        {remedies.map((remedy) => (
          <button
            className="info-card remedy-card"
            key={remedy.id}
            onClick={() => {
              setSelectedRemedy(remedy);
              navigate("remedy-detail");
            }}
          >
            <span className="large-icon">{remedy.icon}</span>
            <h3>{remedy.name}</h3>
            <p>{remedy.description}</p>
            <strong className="view-link">View information →</strong>
          </button>
        ))}
      </div>
    </PageContainer>
  );

  /* -------------------- REMEDY DETAIL -------------------- */

  const RemedyDetailPage = () => (
    <PageContainer title={selectedRemedy?.name || "Remedy"}>
      <div className="detail-card">
        <div className="detail-icon">{selectedRemedy?.icon}</div>

        <h2>{selectedRemedy?.name}</h2>

        <p>
          {selectedRemedy?.description ||
            "Traditional wellness information will appear here."}
        </p>

        <div className="notice-box">
          <strong>Important</strong>
          <p>
            Traditional remedies should not replace professional medical
            treatment. Check with a qualified healthcare professional when
            needed.
          </p>
        </div>
      </div>
    </PageContainer>
  );

  /* -------------------- DOCTORS -------------------- */

  const DoctorsPage = () => (
    <PageContainer title="Find a Doctor">
      <div className="card-grid">
        {doctors.map((doctor) => (
          <button
            className="doctor-card"
            key={doctor.id}
            onClick={() => {
              setSelectedDoctor(doctor);
              navigate("doctor-detail");
            }}
          >
            <div className="doctor-avatar">👨‍⚕️</div>

            <div>
              <h3>{doctor.name}</h3>
              <p>{doctor.specialty}</p>
              <span>{doctor.experience}</span>
            </div>

            <strong>{doctor.availability}</strong>
          </button>
        ))}
      </div>
    </PageContainer>
  );

  /* -------------------- DOCTOR DETAIL -------------------- */

  const DoctorDetailPage = () => (
    <PageContainer title="Doctor Profile">
      <div className="doctor-profile">
        <div className="doctor-avatar big">👨‍⚕️</div>

        <h2>{selectedDoctor?.name}</h2>

        <p className="specialty">
          {selectedDoctor?.specialty}
        </p>

        <div className="doctor-stats">
          <div>
            <strong>{selectedDoctor?.experience}</strong>
            <span>Experience</span>
          </div>

          <div>
            <strong>✓</strong>
            <span>Verified</span>
          </div>
        </div>

        <button
          className="primary-btn full"
          onClick={() => navigate("appointment-form")}
        >
          Book Appointment
        </button>
      </div>
    </PageContainer>
  );

  /* -------------------- APPOINTMENT FORM -------------------- */

  const AppointmentForm = () => (
    <PageContainer title="Book Appointment">
      <form className="form-card" onSubmit={bookAppointment}>
        <div className="selected-doctor">
          <div className="doctor-avatar">👨‍⚕️</div>

          <div>
            <strong>{selectedDoctor?.name}</strong>
            <span>{selectedDoctor?.specialty}</span>
          </div>
        </div>

        <label>Date</label>
        <input type="date" name="date" required />

        <label>Time</label>
        <input type="time" name="time" required />

        <label>Reason for visit</label>
        <textarea
          name="reason"
          rows="4"
          placeholder="Describe your reason for consultation..."
          required
        />

        <button className="primary-btn full" type="submit">
          Confirm Appointment
        </button>
      </form>
    </PageContainer>
  );

  /* -------------------- RECORDS -------------------- */

  const RecordsPage = () => (
    <PageContainer title="My Health Records">
      <div className="record-layout">
        <form className="form-card" onSubmit={addRecord}>
          <h3>Add Health Record</h3>

          <label>Record title</label>
          <input
            name="title"
            placeholder="e.g. Blood Test"
            required
          />

          <label>Doctor / Hospital</label>
          <input
            name="doctor"
            placeholder="Doctor or hospital name"
          />

          <label>Date</label>
          <input type="date" name="date" required />

          <label>Notes</label>
          <textarea
            name="notes"
            rows="4"
            placeholder="Add details..."
          />

          <button className="primary-btn full" type="submit">
            Save Record
          </button>
        </form>

        <div className="records-list">
          <h3>Saved Records</h3>

          {records.length === 0 ? (
            <div className="empty-state">
              <span>📄</span>
              <strong>No health records yet</strong>
              <p>Add your first record using the form.</p>
            </div>
          ) : (
            records.map((record) => (
              <div className="saved-record" key={record.id}>
                <div>
                  <h3>{record.title}</h3>

                  <p>
                    {record.doctor || "No doctor specified"}
                  </p>

                  <small>{record.date}</small>

                  {record.notes && <p>{record.notes}</p>}
                </div>

                <button
                  className="delete-btn"
                  onClick={() => deleteRecord(record.id)}
                >
                  Delete
                </button>
              </div>
            ))
          )}
        </div>
      </div>
    </PageContainer>
  );

  /* -------------------- APPOINTMENTS -------------------- */

  const AppointmentsPage = () => (
    <PageContainer title="My Appointments">
      {appointments.length === 0 ? (
        <div className="empty-state large">
          <span>📅</span>
          <h3>No appointments</h3>
          <p>You don't have any upcoming appointments.</p>

          <button
            className="primary-btn"
            onClick={() => navigate("doctors")}
          >
            Find a Doctor
          </button>
        </div>
      ) : (
        <div className="appointments-list">
          {appointments.map((appointment) => (
            <div className="appointment-card" key={appointment.id}>
              <div className="appointment-icon">📅</div>

              <div>
                <h3>{appointment.doctor}</h3>
                <p>{appointment.specialty}</p>

                <strong>
                  {appointment.date} at {appointment.time}
                </strong>

                <small>
                  {appointment.reason}
                </small>
              </div>

              <button
                className="delete-btn"
                onClick={() =>
                  cancelAppointment(appointment.id)
                }
              >
                Cancel
              </button>
            </div>
          ))}
        </div>
      )}
    </PageContainer>
  );

  /* -------------------- PROFILE -------------------- */

  const ProfilePage = () => (
    <PageContainer title="Profile">
      <div className="profile-list">
        <button
          className="profile-card"
          onClick={() => navigate("personal")}
        >
          <span className="profile-icon">👤</span>

          <div className="profile-card-content">
            <h3>Personal Information</h3>
            <p>Manage your personal details</p>
          </div>

          <span className="arrow">→</span>
        </button>

        <button
          className="profile-card"
          onClick={() => navigate("records")}
        >
          <span className="profile-icon">📄</span>

          <div className="profile-card-content">
            <h3>My Health Records</h3>
            <p>View and manage your records</p>
          </div>

          <span className="arrow">→</span>
        </button>

        <button
          className="profile-card"
          onClick={() => navigate("appointments")}
        >
          <span className="profile-icon">📅</span>

          <div className="profile-card-content">
            <h3>My Appointments</h3>
            <p>View upcoming appointments</p>
          </div>

          <span className="arrow">→</span>
        </button>

        <button
          className="profile-card"
          onClick={() => navigate("reminders")}
        >
          <span className="profile-icon">🔔</span>

          <div className="profile-card-content">
            <h3>Reminders</h3>
            <p>Manage your health reminders</p>
          </div>

          <span className="arrow">→</span>
        </button>

        <button
          className="profile-card"
          onClick={() => navigate("settings")}
        >
          <span className="profile-icon">⚙️</span>

          <div className="profile-card-content">
            <h3>Settings</h3>
            <p>Manage application preferences</p>
          </div>

          <span className="arrow">→</span>
        </button>

        <button
          className="profile-card logout"
          onClick={() => showMessage("You have been logged out.")}
        >
          <span className="profile-icon">🚪</span>

          <div className="profile-card-content">
            <h3>Logout</h3>
            <p>Sign out of MediGuide</p>
          </div>

          <span className="arrow">→</span>
        </button>
      </div>
    </PageContainer>
  );

  /* -------------------- PERSONAL INFO -------------------- */

  const PersonalPage = () => (
    <PageContainer title="Personal Information">
      <form className="form-card" onSubmit={saveProfile}>
        <label>Full Name</label>

        <input
          value={profile.name}
          onChange={(e) =>
            updateProfile("name", e.target.value)
          }
          placeholder="Enter your full name"
        />

        <label>Age</label>

        <input
          type="number"
          value={profile.age}
          onChange={(e) =>
            updateProfile("age", e.target.value)
          }
          placeholder="Enter your age"
        />

        <label>Gender</label>

        <select
          value={profile.gender}
          onChange={(e) =>
            updateProfile("gender", e.target.value)
          }
        >
          <option value="">Select gender</option>
          <option value="Female">Female</option>
          <option value="Male">Male</option>
          <option value="Other">Other</option>
        </select>

        <label>Phone</label>

        <input
          value={profile.phone}
          onChange={(e) =>
            updateProfile("phone", e.target.value)
          }
          placeholder="Enter phone number"
        />

        <label>Email</label>

        <input
          type="email"
          value={profile.email}
          onChange={(e) =>
            updateProfile("email", e.target.value)
          }
          placeholder="Enter email"
        />

        <button className="primary-btn full" type="submit">
          Save Personal Information
        </button>
      </form>
    </PageContainer>
  );

  /* -------------------- REMINDERS -------------------- */

  const RemindersPage = () => (
    <PageContainer title="Reminders">
      <div className="record-layout">
        <form className="form-card" onSubmit={addReminder}>
          <h3>Add Reminder</h3>

          <label>Reminder</label>

          <input
            name="title"
            placeholder="e.g. Take medicine"
            required
          />

          <label>Date</label>

          <input type="date" name="date" required />

          <label>Time</label>

          <input type="time" name="time" required />

          <button className="primary-btn full">
            Add Reminder
          </button>
        </form>

        <div className="records-list">
          <h3>Your Reminders</h3>

          {reminders.length === 0 ? (
            <div className="empty-state">
              <span>🔔</span>
              <strong>No reminders</strong>
              <p>Add a reminder to stay organized.</p>
            </div>
          ) : (
            reminders.map((reminder) => (
              <div className="saved-record" key={reminder.id}>
                <div>
                  <h3>{reminder.title}</h3>
                  <p>
                    {reminder.date} at {reminder.time}
                  </p>
                </div>

                <button
                  className="delete-btn"
                  onClick={() =>
                    deleteReminder(reminder.id)
                  }
                >
                  Delete
                </button>
              </div>
            ))
          )}
        </div>
      </div>
    </PageContainer>
  );

  /* -------------------- SETTINGS -------------------- */

  const SettingsPage = () => (
    <PageContainer title="Settings">
      <div className="settings-list">
        <div className="setting-card">
          <div>
            <h3>Notifications</h3>
            <p>Receive health reminders and updates.</p>
          </div>

          <input type="checkbox" defaultChecked />
        </div>

        <div className="setting-card">
          <div>
            <h3>Backend Connection</h3>
            <p>Connected to MediGuide API when available.</p>
          </div>

          <span className="status-dot">●</span>
        </div>

        <button
          className="setting-card clickable"
          onClick={() => {
            localStorage.clear();
            showMessage("Local MediGuide data cleared.");
          }}
        >
          <div>
            <h3>Clear Local Data</h3>
            <p>Remove saved profile, records and appointments.</p>
          </div>

          <span>→</span>
        </button>
      </div>
    </PageContainer>
  );

  /* -------------------- PAGE CONTAINER -------------------- */

  function PageContainer({ title, children }) {
    return (
      <section className="page-container">
        <div className="page-heading">
          <button className="back-btn" onClick={goBack}>
            ←
          </button>

          <h1>{title}</h1>
        </div>

        {children}
      </section>
    );
  }

  /* -------------------- PAGE ROUTER -------------------- */

  const renderPage = () => {
    switch (page) {
      case "home":
        return <HomePage />;

      case "issues":
        return <IssuesPage />;

      case "issue-detail":
        return <IssueDetailPage />;

      case "remedies":
        return <RemediesPage />;

      case "remedy-detail":
        return <RemedyDetailPage />;

      case "doctors":
        return <DoctorsPage />;

      case "doctor-detail":
        return <DoctorDetailPage />;

      case "appointment-form":
        return <AppointmentForm />;

      case "records":
        return <RecordsPage />;

      case "appointments":
        return <AppointmentsPage />;

      case "profile":
        return <ProfilePage />;

      case "personal":
        return <PersonalPage />;

      case "reminders":
        return <RemindersPage />;

      case "settings":
        return <SettingsPage />;

      default:
        return <HomePage />;
    }
  };

  return (
    <div className="app">
      <Header />

      <main className="main-content">
        {renderPage()}
      </main>

      {message && (
        <div className="toast">
          ✓ {message}
        </div>
      )}

      <BottomNav />
    </div>
  );
}