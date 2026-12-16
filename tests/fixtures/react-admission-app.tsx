import { useState, type FormEvent } from "react";
import { createRoot } from "react-dom/client";

function AdmissionForm() {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [programme, setProgramme] = useState("");
  const [shift, setShift] = useState("");
  const [hostel, setHostel] = useState(false);
  const [otp, setOtp] = useState("");
  const [submitted, setSubmitted] = useState(false);

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    setSubmitted(true);
  }

  return (
    <form id="admission-form" onSubmit={onSubmit}>
      <h1>Undergraduate admission</h1>
      <label htmlFor="fullName">Full name *</label>
      <input id="fullName" name="fullName" required value={fullName} onChange={(e) => setFullName(e.target.value)} />

      <label htmlFor="email">Email *</label>
      <input id="email" name="email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />

      <label htmlFor="programme">Programme *</label>
      <select id="programme" name="programme" required value={programme} onChange={(e) => setProgramme(e.target.value)}>
        <option value="">Select programme</option>
        <option value="btech-cse">B.Tech Computer Science</option>
        <option value="bsc-physics">B.Sc Physics</option>
        <option value="ba-history">B.A. History</option>
      </select>

      <fieldset>
        <legend>Shift</legend>
        <label>
          <input type="radio" name="shift" value="morning" checked={shift === "morning"} onChange={(e) => setShift(e.target.value)} />
          Morning
        </label>
        <label>
          <input type="radio" name="shift" value="evening" checked={shift === "evening"} onChange={(e) => setShift(e.target.value)} />
          Evening
        </label>
      </fieldset>

      <label>
        <input type="checkbox" id="hostel" name="hostel" checked={hostel} onChange={(e) => setHostel(e.target.checked)} />
        Hostel required
      </label>

      <label htmlFor="otp">OTP</label>
      <input id="otp" name="otp" maxLength={6} autoComplete="one-time-code" value={otp} onChange={(e) => setOtp(e.target.value)} />

      <button type="submit" id="submit">Submit application</button>
      {submitted ? <p id="submitted-flag">submitted</p> : null}
    </form>
  );
}

const root = document.getElementById("root");
if (!root) throw new Error("missing #root");
createRoot(root).render(<AdmissionForm />);
