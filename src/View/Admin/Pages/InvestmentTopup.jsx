import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { API_ADMIN } from "../../../config/api";
import { clearAdminSession, getAdminToken } from "../../../utils/adminAuth";

function money(value) {
  return `$${Number(value || 0).toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export default function InvestmentTopup() {
  const navigate = useNavigate();
  const [userId, setUserId] = useState("");
  const [amount, setAmount] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);

  const submit = async (event) => {
    event.preventDefault();
    setError("");
    setResult(null);
    const token = getAdminToken();
    if (!token) {
      navigate("/admin/login");
      return;
    }

    setSaving(true);
    try {
      const res = await fetch(`${API_ADMIN}/investment-topup`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          userId: userId.trim(),
          amount: Number(amount),
        }),
      });
      if (res.status === 401) {
        clearAdminSession();
        navigate("/admin/login");
        return;
      }
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Could not top up investment");
      setResult(data);
      setAmount("");
    } catch (err) {
      setError(err.message || "Could not top up investment");
    }
    setSaving(false);
  };

  return (
    <div className="admin-users-page">
      <div className="users-header-card">
        <div className="header-left">
          <div className="header-icon">
            <i className="bi bi-wallet2"></i>
          </div>
          <div>
            <h2>Investment Top Up</h2>
            <p>Add any amount to a user&apos;s active investment. Today&apos;s income stays on the old total. The new total is used from the next income run after 12:00 PM, Monday to Saturday.</p>
          </div>
        </div>
      </div>

      <div className="users-table-card">
        <form className="payment-form" onSubmit={submit}>
          <div className="form-group">
            <label>User ID</label>
            <input
              className="wallet-input"
              value={userId}
              onChange={(e) => setUserId(e.target.value)}
              placeholder="KKW123456"
              required
            />
          </div>
          <div className="form-group">
            <label>Top up amount (USD)</label>
            <input
              className="wallet-input"
              type="number"
              min="0.01"
              step="0.01"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="100"
              required
            />
          </div>
          {error ? <div className="wallet-error">{error}</div> : null}
          {result ? <p>{result.message}</p> : null}
          <div className="wallet-modal-actions">
            <button type="submit" className="wallet-submit-btn" disabled={saving}>
              {saving ? "Saving..." : "Top up investment"}
            </button>
          </div>
        </form>

        {result?.user ? (
          <div className="team-selected-user">
            <span>{result.user.name || "-"}</span>
            <strong>{result.user.referralCode || "-"}</strong>
            <span>Old {money(result.previous)}</span>
            <span>Added {money(result.added)}</span>
            <span>New total {money(result.total)}</span>
            <span>Income until {result.earningUntil} stays on {money(result.earningNow)}</span>
          </div>
        ) : null}
      </div>
    </div>
  );
}
