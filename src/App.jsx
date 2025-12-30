import { useEffect, useMemo, useState } from "react";
import axios from "axios";
import PersonList from "./components/PersonList";
import PersonForm from "./components/PersonForm";

const API_BASE_URL = "http://localhost:8086/ManagementRest/api/persons";

function parseApiError(error) {
  const status = error?.response?.status;
  const body = error?.response?.data;

  if (typeof body === "string" && body.trim()) return body;
  if (body?.message) return body.message;

  if (status) return `Request failed with status ${status}.`;
  return error?.message || "Network error.";
}

function App() {
  const [persons, setPersons] = useState([]);
  const [loading, setLoading] = useState(false);
  const [pageError, setPageError] = useState("");

  const [query, setQuery] = useState("");

  const [editingPerson, setEditingPerson] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [saveBusy, setSaveBusy] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [toast, setToast] = useState(null); // { type: 'success'|'error', title, message }

  const subtitle = useMemo(() => {
    if (loading) return "Syncing with your API…";
    return "Minimal, fast directory for managing people.";
  }, [loading]);

  useEffect(() => {
    fetchPersons();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(t);
  }, [toast]);

  const fetchPersons = async () => {
    setLoading(true);
    setPageError("");
    try {
      const response = await axios.get(API_BASE_URL);
      setPersons(Array.isArray(response.data) ? response.data : []);
    } catch (error) {
      setPageError(parseApiError(error));
    } finally {
      setLoading(false);
    }
  };

  const openAdd = () => {
    setEditingPerson(null);
    setShowForm(true);
  };

  const openEdit = (person) => {
    setEditingPerson(person);
    setShowForm(true);
  };

  const closeForm = () => {
    if (saveBusy) return;
    setShowForm(false);
    setEditingPerson(null);
  };

  const addPerson = async (person) => {
    setSaveBusy(true);
    try {
      await axios.post(API_BASE_URL, person);
      await fetchPersons();
      setShowForm(false);
      setToast({ type: "success", title: "Person created", message: `${person.name} was added.` });
    } catch (error) {
      setToast({ type: "error", title: "Create failed", message: parseApiError(error) });
      throw error;
    } finally {
      setSaveBusy(false);
    }
  };

  const updatePerson = async (person) => {
    setSaveBusy(true);
    try {
      await axios.put(`${API_BASE_URL}/${person.id}`, person);
      await fetchPersons();
      setEditingPerson(null);
      setShowForm(false);
      setToast({ type: "success", title: "Changes saved", message: `${person.name} was updated.` });
    } catch (error) {
      setToast({ type: "error", title: "Save failed", message: parseApiError(error) });
      throw error;
    } finally {
      setSaveBusy(false);
    }
  };

  const requestDelete = (person) => {
    setDeleteTarget(person);
  };

  const cancelDelete = () => setDeleteTarget(null);

  const confirmDelete = async () => {
    if (!deleteTarget?.id) return;

    const name = deleteTarget.name;
    const id = deleteTarget.id;

    setSaveBusy(true);
    try {
      await axios.delete(`${API_BASE_URL}/${id}`);
      setDeleteTarget(null);
      await fetchPersons();
      setToast({ type: "success", title: "Person deleted", message: `${name} was removed.` });
    } catch (error) {
      setToast({ type: "error", title: "Delete failed", message: parseApiError(error) });
    } finally {
      setSaveBusy(false);
    }
  };

  return (
    <div className="pm-shell">
      <div className="pm-container">
        <div className="pm-topbar">
          <div className="pm-titleblock">
            <h1>People</h1>
            <p>{subtitle}</p>
          </div>

          <div className="pm-actions">
            <button className="pm-btn" onClick={fetchPersons} disabled={loading || saveBusy}>
              Refresh
            </button>
            <button className="pm-btn pm-btn-primary" onClick={openAdd} disabled={saveBusy}>
              + New
            </button>
          </div>
        </div>

        <PersonList
          persons={persons}
          query={query}
          onQueryChange={setQuery}
          onAdd={openAdd}
          onEdit={openEdit}
          onDeleteRequest={requestDelete}
          loading={loading}
          error={pageError}
        />
      </div>

      {showForm && (
        <PersonForm
          person={editingPerson}
          busy={saveBusy}
          onSave={editingPerson ? updatePerson : addPerson}
          onClose={closeForm}
        />
      )}

      {deleteTarget && (
        <div
          className="pm-overlay"
          role="dialog"
          aria-modal="true"
          aria-label="Confirm delete"
          onMouseDown={(e) => {
            if (e.target.classList.contains("pm-overlay")) cancelDelete();
          }}
        >
          <div className="pm-drawer" style={{ width: "min(480px, 96vw)" }}>
            <div className="pm-drawerhead">
              <div>
                <h2>Delete person</h2>
                <p>This action can’t be undone.</p>
              </div>
              <button type="button" className="pm-btn pm-btn-ghost" onClick={cancelDelete} aria-label="Close">
                ✕
              </button>
            </div>

            <div className="pm-card" style={{ padding: 14 }}>
              <div style={{ display: "grid", gap: 10 }}>
                <div>
                  <div style={{ fontWeight: 650, letterSpacing: "-0.01em" }}>{deleteTarget.name}</div>
                  <div style={{ color: "var(--muted)", fontSize: 12 }}>
                    ID: <span style={{ fontFamily: "var(--mono)" }}>{deleteTarget.id}</span>
                  </div>
                </div>
                <div style={{ color: "var(--muted)", fontSize: 13 }}>
                  Confirm you want to permanently delete this person record.
                </div>
              </div>
            </div>

            <div className="pm-formactions">
              <button className="pm-btn" onClick={cancelDelete} disabled={saveBusy}>
                Cancel
              </button>
              <button className="pm-btn pm-btn-danger" onClick={confirmDelete} disabled={saveBusy}>
                {saveBusy ? "Deleting…" : "Delete"}
              </button>
            </div>
          </div>
        </div>
      )}

      {toast && (
        <div className="pm-toastwrap" aria-live="polite" aria-atomic="true">
          <div className="pm-toast">
            <div className={toast.type === "error" ? "pm-dot pm-dot-danger" : "pm-dot"} />
            <div style={{ flex: 1 }}>
              <strong>{toast.title}</strong>
              <p>{toast.message}</p>
            </div>
            <button className="pm-btn pm-btn-ghost" onClick={() => setToast(null)} aria-label="Dismiss notification">
              ✕
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
