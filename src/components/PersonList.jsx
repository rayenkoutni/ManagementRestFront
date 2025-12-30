import React, { useMemo, useState } from "react";

const PersonList = ({
  persons,
  query,
  onQueryChange,
  onAdd,
  onEdit,
  onDeleteRequest,
  loading = false,
  error = "",
}) => {
  const [sortKey, setSortKey] = useState("name"); // name | id | age
  const [sortDir, setSortDir] = useState("asc"); // asc | desc

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();

    const base = q
      ? persons.filter((p) => {
          const hay = [
            String(p.id ?? ""),
            String(p.name ?? ""),
            String(p.email ?? ""),
            String(p.phone ?? ""),
            String(p.age ?? ""),
          ]
            .join(" ")
            .toLowerCase();

          return hay.includes(q);
        })
      : persons;

    const sorted = [...base].sort((a, b) => {
      const dir = sortDir === "asc" ? 1 : -1;

      const va = a?.[sortKey];
      const vb = b?.[sortKey];

      if (sortKey === "age" || sortKey === "id") {
        const na = Number(va ?? 0);
        const nb = Number(vb ?? 0);
        return (na - nb) * dir;
      }

      return String(va ?? "").localeCompare(String(vb ?? ""), undefined, { sensitivity: "base" }) * dir;
    });

    return sorted;
  }, [persons, query, sortKey, sortDir]);

  const toggleSort = (key) => {
    if (sortKey !== key) {
      setSortKey(key);
      setSortDir("asc");
      return;
    }
    setSortDir((d) => (d === "asc" ? "desc" : "asc"));
  };

  const sortLabel = (key, label) => {
    const active = sortKey === key;
    const arrow = active ? (sortDir === "asc" ? " ↑" : " ↓") : "";
    return `${label}${arrow}`;
  };

  return (
    <div className="pm-card">
      <div className="pm-toolbar">
        <div className="pm-toolbar-left">
          <div className="pm-search" role="search">
            <span className="pm-search-icon">⌘</span>
            <input
              value={query}
              onChange={(e) => onQueryChange(e.target.value)}
              placeholder="Search by name, email, phone, id…"
              aria-label="Search people"
            />
          </div>

          <span className="pm-pill" title="Total people">
            People <code>{persons.length}</code>
          </span>

          {query.trim() && (
            <span className="pm-pill" title="Results after filtering">
              Results <code>{filtered.length}</code>
            </span>
          )}
        </div>

        <div className="pm-toolbar-right">
          <button className="pm-btn pm-btn-primary" onClick={onAdd}>
            + Add person
          </button>
        </div>
      </div>

      {error ? (
        <div className="pm-state">
          <h3>Couldn’t load people</h3>
          <p>{error}</p>
        </div>
      ) : loading ? (
        <div className="pm-state">
          <h3>Loading</h3>
          <p>Fetching the latest people from your API…</p>
          <div style={{ display: "grid", gap: 10, maxWidth: 520, margin: "16px auto 0" }}>
            <div className="pm-skeleton" style={{ width: "88%" }} />
            <div className="pm-skeleton" style={{ width: "72%" }} />
            <div className="pm-skeleton" style={{ width: "92%" }} />
          </div>
        </div>
      ) : filtered.length === 0 ? (
        <div className="pm-state">
          <h3>{persons.length === 0 ? "No people yet" : "No results"}</h3>
          <p>
            {persons.length === 0
              ? "Create your first person profile to start managing your directory."
              : "Try a different search (name, email, phone) or clear the query."}
          </p>
          <div style={{ display: "flex", justifyContent: "center", gap: 10, flexWrap: "wrap" }}>
            {persons.length === 0 ? (
              <button className="pm-btn pm-btn-primary" onClick={onAdd}>
                + Add person
              </button>
            ) : (
              <button className="pm-btn" onClick={() => onQueryChange("")}>
                Clear search
              </button>
            )}
          </div>
        </div>
      ) : (
        <div className="pm-tablewrap">
          <table className="pm-table">
            <thead>
              <tr>
                <th className="pm-th" style={{ width: 90, cursor: "pointer" }} onClick={() => toggleSort("id")}>
                  {sortLabel("id", "ID")}
                </th>
                <th className="pm-th" style={{ cursor: "pointer" }} onClick={() => toggleSort("name")}>
                  {sortLabel("name", "Person")}
                </th>
                <th className="pm-th">Email</th>
                <th className="pm-th" style={{ width: 90, cursor: "pointer" }} onClick={() => toggleSort("age")}>
                  {sortLabel("age", "Age")}
                </th>
                <th className="pm-th">Phone</th>
                <th className="pm-th" style={{ width: 220 }}>Actions</th>
              </tr>
            </thead>

            <tbody>
              {filtered.map((person) => (
                <tr key={person.id} className="pm-row">
                  <td className="pm-td">
                    <span className="pm-pill">
                      <code>{person.id}</code>
                    </span>
                  </td>

                  <td className="pm-td">
                    <div className="pm-cell-main">
                      <div className="pm-avatar" aria-hidden="true" />
                      <div>
                        <div className="pm-name">{person.name}</div>
                        <div className="pm-sub">Person record</div>
                      </div>
                    </div>
                  </td>

                  <td className="pm-td" style={{ color: "rgba(15, 23, 42, 0.72)" }}>
                    {person.email}
                  </td>

                  <td className="pm-td" style={{ color: "rgba(15, 23, 42, 0.72)" }}>
                    {person.age}
                  </td>

                  <td className="pm-td" style={{ color: "rgba(15, 23, 42, 0.72)" }}>
                    {person.phone}
                  </td>

                  <td className="pm-td">
                    <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                      <button className="pm-btn" onClick={() => onEdit(person)}>
                        Edit
                      </button>
                      <button className="pm-btn pm-btn-danger" onClick={() => onDeleteRequest(person)}>
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default PersonList;
