import React, { useEffect, useState } from "react";
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL,
  import.meta.env.VITE_SUPABASE_ANON_KEY
);

export default function App() {
  const [rows, setRows] = useState([]);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const [form, setForm] = useState({
    account_name: "",
    balance: "",
    limit_amount: "",
    apr: "",
    min_payment: "",
    due_date: "",
    notes: "",
  });

  async function loadDebts() {
    setLoading(true);
    setMessage("");

    const { data, error } = await supabase
      .from("debts")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      setMessage("Load error: " + error.message);
      setRows([]);
    } else {
      setRows(data || []);
    }

    setLoading(false);
  }

  useEffect(() => {
    loadDebts();
  }, []);

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setMessage("");

    const { error } = await supabase.from("debts").insert([
      {
        account_name: form.account_name,
        balance: Number(form.balance || 0),
        limit_amount: Number(form.limit_amount || 0),
        apr: Number(form.apr || 0),
        min_payment: Number(form.min_payment || 0),
        due_date: form.due_date || null,
        notes: form.notes || null,
      },
    ]);

    if (error) {
      setMessage("Save error: " + error.message);
      return;
    }

    setMessage("Debt added successfully.");
    setForm({
      account_name: "",
      balance: "",
      limit_amount: "",
      apr: "",
      min_payment: "",
      due_date: "",
      notes: "",
    });

    loadDebts();
  }

  return (
    <div style={{ padding: 20, fontFamily: "Arial, sans-serif", maxWidth: 1000, margin: "0 auto" }}>
      <h1>Debt Tracker</h1>
      <p>Add your debts and see them below.</p>

      <form onSubmit={handleSubmit} style={{ marginBottom: 30 }}>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 12 }}>
          <input
            name="account_name"
            placeholder="Account Name"
            value={form.account_name}
            onChange={handleChange}
            style={inputStyle}
          />
          <input
            name="balance"
            type="number"
            placeholder="Balance"
            value={form.balance}
            onChange={handleChange}
            style={inputStyle}
          />
          <input
            name="limit_amount"
            type="number"
            placeholder="Credit Limit"
            value={form.limit_amount}
            onChange={handleChange}
            style={inputStyle}
          />
          <input
            name="apr"
            type="number"
            placeholder="APR"
            value={form.apr}
            onChange={handleChange}
            style={inputStyle}
          />
          <input
            name="min_payment"
            type="number"
            placeholder="Minimum Payment"
            value={form.min_payment}
            onChange={handleChange}
            style={inputStyle}
          />
          <input
            name="due_date"
            type="date"
            value={form.due_date}
            onChange={handleChange}
            style={inputStyle}
          />
        </div>

        <textarea
          name="notes"
          placeholder="Notes"
          value={form.notes}
          onChange={handleChange}
          style={{ ...inputStyle, marginTop: 12, width: "100%", minHeight: 90 }}
        />

        <button
          type="submit"
          style={{
            marginTop: 12,
            padding: "12px 18px",
            border: "none",
            borderRadius: 8,
            background: "black",
            color: "white",
            cursor: "pointer",
          }}
        >
          Add Debt
        </button>
      </form>

      {message && <p>{message}</p>}

      <h2>Your Debts</h2>

      {loading ? (
        <p>Loading...</p>
      ) : rows.length === 0 ? (
        <p>No debts yet.</p>
      ) : (
        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr>
                <th style={thtd}>Account</th>
                <th style={thtd}>Balance</th>
                <th style={thtd}>Limit</th>
                <th style={thtd}>APR</th>
                <th style={thtd}>Min Payment</th>
                <th style={thtd}>Due Date</th>
                <th style={thtd}>Notes</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.id}>
                  <td style={thtd}>{row.account_name}</td>
                  <td style={thtd}>${Number(row.balance || 0).toFixed(2)}</td>
                  <td style={thtd}>${Number(row.limit_amount || 0).toFixed(2)}</td>
                  <td style={thtd}>{Number(row.apr || 0).toFixed(2)}%</td>
                  <td style={thtd}>${Number(row.min_payment || 0).toFixed(2)}</td>
                  <td style={thtd}>{row.due_date || "-"}</td>
                  <td style={thtd}>{row.notes || "-"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

const inputStyle = {
  padding: 12,
  border: "1px solid #ccc",
  borderRadius: 8,
  fontSize: 14,
};

const thtd = {
  borderBottom: "1px solid #ddd",
  textAlign: "left",
  padding: 10,
};