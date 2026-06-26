import { useState } from "react";

// Why separate component? — Modal is reusable, keeps Dashboard.jsx clean
// Why props? — Parent (Dashboard) controls open/close state, modal just displays

const platforms = [
  "Naukri",
  "Unstop",
  "LinkedIn",
  "Glassdoor",
  "Internshala",
  "LeetCode Jobs",
  "Wellfound",
  "Indeed",
  "Company Website",
  "Other",
];

// Why array outside component? — It never changes, no need to recreate on every render

function AddApplicationModal({ isOpen, onClose, onAdd }) {
  // Why one useState for form? — Cleaner than 5 separate states for each field
  const [form, setForm] = useState({
    company: "",
    role: "",
    platform: "",
    date: "",
    hrEmail: "",
  });

  // Why one handler for all fields? — e.target.name tells us which field changed
  // So we don't need onChange for every single input
  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };
  // Why spread ...form? — We keep all existing fields and only update the changed one
  // Without spread, setForm({role: 'SDE'}) would DELETE all other fields!

  const handleSubmit = () => {
    // Basic validation — don't submit if required fields empty
    if (!form.company || !form.role || !form.platform || !form.date) {
      alert("Please fill all required fields!");
      return;
    }
    // Pass new application to parent (Dashboard) via onAdd prop
    onAdd({
      ...form,
      platform: form.platform === "Other" ? form.customPlatform : form.platform,
      id: Date.now(),
      status: "Pending",
      replied: false,
    });
    // Reset form after submit
    setForm({ company: "", role: "", platform: "", date: "", hrEmail: "" });
    onClose();
  };

  // Why return null? — If modal is closed, render nothing at all
  if (!isOpen) return null;

  return (
    // Backdrop — clicking outside closes modal
    <div
      className="fixed inset-0 bg-black/30 flex items-center justify-center z-50 px-4"
      onClick={onClose}
    >
      {/* Modal box — stop click from bubbling to backdrop */}
      <div
        className="bg-white rounded-xl w-full max-w-md p-6 shadow-lg"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-sm font-medium text-gray-900">
            Add new application
          </h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 text-lg leading-none cursor-pointer"
          >
            ✕
          </button>
        </div>

        {/* Form */}
        <div className="flex flex-col gap-4">
          {/* Company */}
          <div>
            <label className="text-xs text-gray-500 mb-1 block">
              Company name *
            </label>
            <input
              type="text"
              name="company"
              value={form.company}
              onChange={handleChange}
              placeholder="e.g. Google"
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm text-gray-900 focus:outline-none focus:border-gray-400"
            />
          </div>

          {/* Role */}
          <div>
            <label className="text-xs text-gray-500 mb-1 block">Role *</label>
            <input
              type="text"
              name="role"
              value={form.role}
              onChange={handleChange}
              placeholder="e.g. SDE Intern"
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm text-gray-900 focus:outline-none focus:border-gray-400"
            />
          </div>

          {/* Platform dropdown */}
          <div>
            <label className="text-xs text-gray-500 mb-1 block">
              Platform *
            </label>
            <select
              name="platform"
              value={form.platform}
              onChange={handleChange}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm text-gray-900 focus:outline-none focus:border-gray-400"
            >
              <option value="">Select platform</option>
              {platforms.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>

            {/* Why conditional render? — Only show when user selects Other */}
            {form.platform === "Other" && (
              <input
                type="text"
                name="customPlatform"
                value={form.customPlatform || ""}
                onChange={handleChange}
                placeholder="Enter platform name"
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm text-gray-900 focus:outline-none focus:border-gray-400 mt-2"
              />
            )}
          </div>

          {/* Date */}
          <div>
            <label className="text-xs text-gray-500 mb-1 block">
              Date applied *
            </label>
            <input
              type="date"
              name="date"
              value={form.date}
              onChange={handleChange}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm text-gray-900 focus:outline-none focus:border-gray-400"
            />
          </div>

          {/* HR Email */}
          <div>
            <label className="text-xs text-gray-500 mb-1 block">
              HR email (optional)
            </label>
            <input
              type="email"
              name="hrEmail"
              value={form.hrEmail}
              onChange={handleChange}
              placeholder="e.g. hr@google.com"
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm text-gray-900 focus:outline-none focus:border-gray-400"
            />
          </div>
        </div>

        {/* Buttons */}
        <div className="flex gap-3 mt-6">
          <button
            onClick={onClose}
            className="flex-1 text-sm text-gray-500 border border-gray-200 rounded-lg py-2 hover:bg-gray-50 transition cursor-pointer"
          >
            Cancel
          </button>
          <button
            onClick={handleSubmit}
            className="flex-1 text-sm text-white bg-gray-900 rounded-lg py-2 hover:bg-gray-700 transition cursor-pointer"
          >
            Add application
          </button>
        </div>
      </div>
    </div>
  );
}

export default AddApplicationModal;
