// pages/transfer.js — Distributor / Retailer: Log custody transfer
import { useState } from "react";
import Layout from "../components/Layout";
import { getWriteContract, getReadOnlyContract, getGasOverrides, getTxExplorerUrl, timestampToDate } from "../utils/contract";

export default function TransferPage() {
  const [form, setForm]             = useState({ batchId: "", custodianName: "", location: "", notes: "" });
  const [status, setStatus]         = useState("idle");
  const [txHash, setTxHash]         = useState("");
  const [errorMsg, setErrorMsg]     = useState("");
  const [batchPreview, setBatchPreview] = useState(null);
  const [loadingPreview, setLoadingPreview] = useState(false);

  function handleChange(e) {
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
  }

  async function loadBatchPreview() {
    if (!form.batchId.trim()) return;
    setLoadingPreview(true);
    setBatchPreview(null);
    setErrorMsg("");
    try {
      const contract = getReadOnlyContract();
      const [isGenuine, , batch] = await contract.verifyBatch(form.batchId.trim());
      if (!isGenuine) {
        setErrorMsg("Batch ID not found on blockchain. Only registered batches can have custody transferred.");
      } else {
        setBatchPreview(batch);
      }
    } catch (err) {
      setErrorMsg("Could not fetch batch: " + err.message);
    } finally {
      setLoadingPreview(false);
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setErrorMsg("");
    if (!form.batchId.trim())       return setErrorMsg("Batch ID is required.");
    if (!form.custodianName.trim()) return setErrorMsg("Custodian name is required.");
    if (!form.location.trim())      return setErrorMsg("Location is required.");

    setStatus("loading");
    try {
      const contract     = await getWriteContract();
      const gasOverrides = await getGasOverrides(); // ✅ Amoy gas fix

      const tx = await contract.transferCustody(
        form.batchId.trim(),
        form.custodianName.trim(),
        form.location.trim(),
        form.notes.trim(),
        gasOverrides  // ✅ passes 30 Gwei gas tip — required by Polygon Amoy
      );
      await tx.wait();
      setTxHash(tx.hash);
      setStatus("done");
    } catch (err) {
      setStatus("error");
      if (err.message.includes("user rejected"))
        setErrorMsg("Transaction rejected in MetaMask.");
      else if (err.message.includes("Batch not found"))
        setErrorMsg("Batch not registered. Cannot transfer custody.");
      else if (err.message.includes("insufficient funds"))
        setErrorMsg("Not enough POL for gas fee. Get test POL from https://faucet.polygon.technology/");
      else if (err.message.includes("gas price below minimum"))
        setErrorMsg("Gas price error. Please try again.");
      else
        setErrorMsg(err.message);
    }
  }

  return (
    <Layout title="Transfer Custody">
      <h1 className="page-title">🚚 Transfer Custody</h1>
      <p className="page-subtitle">
        Distributors and retailers: log your step in the supply chain to maintain full transparency.
      </p>

      {status === "done" ? (
        <div className="card success-panel">
          <div style={{ fontSize: "3rem", textAlign: "center" }}>✅</div>
          <h2 style={{ textAlign: "center", color: "#4ade80" }}>Custody Logged Successfully</h2>
          <p style={{ textAlign: "center", color: "#94a3b8", marginBottom: "1.25rem" }}>
            The supply chain record has been updated on the blockchain.
          </p>
          <div style={{ background: "#0d1117", border: "1px solid #2d3748", borderRadius: 8, padding: "1rem", marginBottom: "1.25rem" }}>
            <p style={{ fontSize: "0.72rem", color: "#64748b", textTransform: "uppercase", marginBottom: "0.25rem" }}>Transaction Hash</p>
            <a
              href={getTxExplorerUrl(txHash)}
              target="_blank"
              rel="noreferrer"
              style={{ color: "#60a5fa", fontSize: "0.85rem", wordBreak: "break-all" }}
            >
              {txHash}
            </a>
          </div>
          <div style={{ display: "flex", gap: "0.75rem", justifyContent: "center", flexWrap: "wrap" }}>
            <button
              className="btn btn-secondary"
              onClick={() => {
                setStatus("idle");
                setForm({ batchId: "", custodianName: "", location: "", notes: "" });
                setBatchPreview(null);
                setTxHash("");
              }}
            >
              Log Another Transfer
            </button>
          </div>
        </div>
      ) : (
        <div className="two-col">
          {/* ── Form ── */}
          <form onSubmit={handleSubmit} className="card">
            {errorMsg && (
              <div className="alert alert-error" style={{ marginBottom: "1rem" }}>
                {errorMsg}
              </div>
            )}
            {status === "loading" && (
              <div className="alert alert-info" style={{ marginBottom: "1rem", display: "flex", gap: "0.75rem", alignItems: "center" }}>
                <span className="spinner" /> Sending to blockchain… confirm in MetaMask
              </div>
            )}

            <div className="form-grid">
              {/* Batch ID + Preview */}
              <div className="form-group">
                <label className="form-label">Batch ID *</label>
                <div style={{ display: "flex", gap: "0.5rem" }}>
                  <input
                    name="batchId"
                    value={form.batchId}
                    onChange={handleChange}
                    placeholder="e.g. IFFCO-UREA-2026-0001"
                    className="form-input"
                    disabled={status === "loading"}
                  />
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={loadBatchPreview}
                    disabled={loadingPreview || !form.batchId.trim()}
                    style={{ whiteSpace: "nowrap" }}
                  >
                    {loadingPreview ? <span className="spinner" /> : "Preview"}
                  </button>
                </div>
              </div>

              {/* Custodian Name */}
              <div className="form-group">
                <label className="form-label">Your Organisation / Name *</label>
                <input
                  name="custodianName"
                  value={form.custodianName}
                  onChange={handleChange}
                  placeholder="e.g. Rakesh Distributors, Lucknow"
                  className="form-input"
                  disabled={status === "loading"}
                />
              </div>

              {/* Location */}
              <div className="form-group">
                <label className="form-label">Your Location *</label>
                <input
                  name="location"
                  value={form.location}
                  onChange={handleChange}
                  placeholder="e.g. Lucknow, Uttar Pradesh"
                  className="form-input"
                  disabled={status === "loading"}
                />
              </div>

              {/* Notes */}
              <div className="form-group">
                <label className="form-label">Notes (optional)</label>
                <input
                  name="notes"
                  value={form.notes}
                  onChange={handleChange}
                  placeholder="e.g. Stock received in good condition"
                  className="form-input"
                  disabled={status === "loading"}
                />
              </div>
            </div>

            <div className="alert alert-warning" style={{ marginTop: "1rem", marginBottom: "1rem" }}>
              ⛽ This writes to the blockchain and requires a small POL gas fee (~0.001 POL on Amoy).
            </div>

            <button type="submit" className="btn btn-primary btn-full" disabled={status === "loading"}>
              {status === "loading"
                ? <><span className="spinner" /> Processing…</>
                : "🚚 Log Custody Transfer"}
            </button>
          </form>

          {/* ── Batch Preview Panel ── */}
          <div className="card">
            <h3 style={{ fontWeight: 700, marginBottom: "1rem", fontSize: "0.95rem", color: "#94a3b8" }}>
              Batch Preview
            </h3>
            {batchPreview ? (
              <div className="preview-details">
                <PreviewRow label="Batch ID"     value={batchPreview.batchId} />
                <PreviewRow label="Product"      value={batchPreview.productName} />
                <PreviewRow label="Manufacturer" value={batchPreview.manufacturerName} />
                <PreviewRow label="Plant"        value={batchPreview.plantLocation || "—"} />
                <PreviewRow label="Manufactured" value={timestampToDate(batchPreview.mfgDate)} />
                <PreviewRow label="Expires"      value={timestampToDate(batchPreview.expiryDate)} />
                <div className="alert alert-success" style={{ marginTop: "0.75rem" }}>
                  ✅ Verified genuine batch on blockchain
                </div>
              </div>
            ) : (
              <div style={{ color: "#4a5568", fontSize: "0.875rem", textAlign: "center", padding: "2rem 0" }}>
                Enter a batch ID and click Preview to confirm it exists on the blockchain before logging custody.
              </div>
            )}
          </div>
        </div>
      )}

      <style jsx>{`
        .two-col {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 1.5rem;
          align-items: start;
        }
        @media(max-width: 768px) { .two-col { grid-template-columns: 1fr; } }
        .success-panel { padding: 2.5rem; }
        .preview-details { display: flex; flex-direction: column; gap: 0.5rem; }
      `}</style>
    </Layout>
  );
}

function PreviewRow({ label, value }) {
  return (
    <div style={{
      display: "flex",
      justifyContent: "space-between",
      padding: "0.45rem 0",
      borderBottom: "1px solid #2d3748",
      fontSize: "0.85rem",
    }}>
      <span style={{ color: "#64748b" }}>{label}</span>
      <span style={{ color: "#e2e8f0", fontWeight: 600, textAlign: "right", maxWidth: "60%" }}>{value}</span>
    </div>
  );
}