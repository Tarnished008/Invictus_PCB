import { useState } from "react";
import axios from "axios";
import FileUpload from "../components/FileUpload";
import Loader from "../components/Loader";
import AlertBanner from "../components/AlertBanner";

const PROCESSING_STEPS = [
  { id: 1, label: "Uploading files", desc: "Storing Gerber + BOM securely" },
  { id: 2, label: "Parsing BOM", desc: "Extracting component IDs & quantities" },
  { id: 3, label: "Validating against master DB", desc: "Mapping order → components" },
  { id: 4, label: "Checking stock levels", desc: "Validating each component quantity" },
  { id: 5, label: "AI Score update", desc: "Recalculating frequency & stock priority" },
  { id: 6, label: "Deducting inventory", desc: "Updating components table + logging" },
];

const UploadOrder = () => {
  const [gerberFiles, setGerberFiles] = useState([]);
  const [bomFiles, setBomFiles] = useState([]);
  const [notes, setNotes] = useState("");
  const [phase, setPhase] = useState("idle");
  const [currentStep, setCurrentStep] = useState(0);
  const [progress, setProgress] = useState(0);
  const [orderId, setOrderId] = useState(null);
  const [extractedComponents, setExtractedComponents] = useState([]);
  const [error, setError] = useState(null);

  const canSubmit = gerberFiles.length > 0 && bomFiles.length > 0;

  // ===============================
  // SUBMIT → UPLOAD TO BACKEND
  // ===============================
  const handleSubmit = async () => {
    if (!canSubmit) return;

    setPhase("processing");
    setCurrentStep(0);
    setProgress(10);
    setError(null);

    try {
      const formData = new FormData();
      formData.append("gerber", gerberFiles[0]);
      formData.append("bom", bomFiles[0]);
      formData.append("notes", notes);

      const res = await axios.post(
        "http://localhost:5000/api/orders/upload",
        formData,
        { headers: { "Content-Type": "multipart/form-data" } }
      );

      setProgress(70);
      setCurrentStep(2);

      setExtractedComponents(res.data.components);
      setOrderId(res.data.orderId);

      setProgress(100);
      setPhase("review");

    } catch (err) {
      console.error(err);
      setError("Upload failed. Please try again.");
      setPhase("idle");
    }
  };

  // ===============================
  // CONFIRM INVENTORY DEDUCTION
  // ===============================
  const handleConfirm = async () => {
    setPhase("processing");
    setCurrentStep(5);
    setProgress(80);

    try {
      await axios.post(
        `http://localhost:5000/api/orders/confirm/${orderId}`
      );

      setProgress(100);
      setPhase("done");

    } catch (err) {
      console.error(err);
      setError("Inventory deduction failed.");
      setPhase("review");
    }
  };

  // ===============================
  // DONE STATE
  // ===============================
  if (phase === "done") {
    return (
      <div style={{ textAlign: "center", padding: "60px" }}>
        <h2 style={{ color: "#10b981" }}>
          Order {orderId} Processed Successfully
        </h2>
        <button onClick={() => {
          setPhase("idle");
          setGerberFiles([]);
          setBomFiles([]);
          setNotes("");
          setExtractedComponents([]);
        }}>
          Upload Another Order
        </button>
      </div>
    );
  }

  // ===============================
  // PROCESSING STATE
  // ===============================
  if (phase === "processing") {
    return (
      <div>
        <Loader
          variant="progress"
          progress={progress}
          message={PROCESSING_STEPS[currentStep]?.label}
        />
      </div>
    );
  }

  // ===============================
  // REVIEW STATE
  // ===============================
  if (phase === "review") {
    return (
      <div>
        <AlertBanner
          type="info"
          title={`Order ${orderId} — Review & Confirm`}
          message="Review extracted components before confirming inventory deduction."
          persistent
        />

        <table style={{ width: "100%", marginTop: "20px" }}>
          <thead>
            <tr>
              <th>Ref</th>
              <th>Part ID</th>
              <th>Name</th>
              <th>Qty</th>
              <th>In Stock</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {extractedComponents.map((row, i) => (
              <tr key={i}>
                <td>{row.ref}</td>
                <td>{row.component}</td>
                <td>{row.name}</td>
                <td>{row.qty}</td>
                <td>{row.instock}</td>
                <td>
                  {row.available ? "AVAILABLE" : "INSUFFICIENT"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        <div style={{ marginTop: "20px" }}>
          <button onClick={() => setPhase("idle")}>Cancel</button>
          <button onClick={handleConfirm}>
            Confirm & Deduct Inventory
          </button>
        </div>
      </div>
    );
  }

  // ===============================
  // IDLE (UPLOAD FORM)
  // ===============================
  return (
    <div>
      <h1>Upload Order</h1>

      {error && <p style={{ color: "red" }}>{error}</p>}

      <FileUpload
        type="gerber"
        onFilesSelected={setGerberFiles}
        label="Upload Gerber"
      />

      <FileUpload
        type="bom"
        onFilesSelected={setBomFiles}
        label="Upload BOM"
      />

      <textarea
        value={notes}
        onChange={e => setNotes(e.target.value)}
        placeholder="Optional notes"
      />

      <button disabled={!canSubmit} onClick={handleSubmit}>
        Process Order
      </button>
    </div>
  );
};

export default UploadOrder;
