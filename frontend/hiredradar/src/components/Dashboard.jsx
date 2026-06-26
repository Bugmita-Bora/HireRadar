import { useState, useEffect } from "react";
import axios from "axios";
import Navbar from "./Navbar";
import AddApplicationModal from "./AddApplicationModal";
import { useNavigate } from "react-router-dom";

// Why object? — Maps status name directly to its CSS classes, cleaner than if/else
const statusStyles = {
  Pending: "bg-amber-100 text-amber-800",
  Approved: "bg-green-100 text-green-800",
  Rejected: "bg-red-100 text-red-800",
};

function Dashboard() {
  const navigate = useNavigate();

  // Why useState for applications? — When data loads from API, React re-renders table
  const [applications, setApplications] = useState([]);

  // Why loading state? — Show "Loading..." while API call is in progress
  const [loading, setLoading] = useState(true);

  // Why error state? — If API fails, show error message instead of blank screen
  const [error, setError] = useState("");

  const [filter, setFilter] = useState("All");
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Why search state? — Tracks what user types in search box
  const [search, setSearch] = useState("");

  // Why separate month and year? — User can filter by both independently
  const [monthFilter, setMonthFilter] = useState("");
  const [yearFilter, setYearFilter] = useState("");

  const filters = ["All", "Pending", "Approved", "Rejected"];

  // Why useEffect? — Runs AFTER component mounts
  // Why []? — Empty array means run only ONCE when component first loads
  useEffect(() => {
    fetchApplications();
  }, []);

  const fetchApplications = async () => {
    try {
      // Why localStorage? — Get JWT token saved during login
      const token = localStorage.getItem("token");

      // Why redirect? — If no token, user is not logged in
      if (!token) {
        navigate("/login");
        return;
      }

      // Why Authorization header? — Backend middleware reads token from here
      const response = await axios.get(
        "http://localhost:5000/api/applications",
        {
          headers: { Authorization: `Bearer ${token}` },
        },
      );

      setApplications(response.data);
      setLoading(false);
    } catch (err) {
      // Why check 401? — Token expired → force login again
      if (err.response?.status === 401) {
        localStorage.clear();
        navigate("/login");
      }
      setError("Failed to load applications");
      setLoading(false);
    }
  };

  const handleAddApplication = async (newApp) => {
    try {
      const token = localStorage.getItem("token");

      await axios.post(
        "http://localhost:5000/api/applications",
        {
          company: newApp.company,
          role: newApp.role,
          platform:
            newApp.platform === "Other"
              ? newApp.customPlatform
              : newApp.platform,
          date_applied: newApp.date,
          hr_email: newApp.hrEmail,
        },
        {
          headers: { Authorization: `Bearer ${token}` },
        },
      );

      // Why refetch? — Refresh list from DB after adding
      fetchApplications();
    } catch (err) {
      alert("Failed to add application");
    }
  };

  const handleDelete = async (id) => {
    // Why confirm? — Prevent accidental deletions
    if (!window.confirm("Delete this application?")) return;

    try {
      const token = localStorage.getItem("token");
      await axios.delete(`http://localhost:5000/api/applications/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      // Why filter? — Remove deleted app from state without refetching
      setApplications(applications.filter((app) => app.id !== id));
    } catch (err) {
      alert("Failed to delete application");
    }
  };

  const handleStatusUpdate = async (id, status) => {
    try {
      const token = localStorage.getItem("token");
      await axios.put(
        `http://localhost:5000/api/applications/${id}`,
        { status },
        { headers: { Authorization: `Bearer ${token}` } },
      );
      // Why map? — Update only changed application in state, keep rest same
      setApplications(
        applications.map((app) => (app.id === id ? { ...app, status } : app)),
      );
    } catch (err) {
      alert("Failed to update status");
    }
  };

  // Why chain multiple filters? — Each filter narrows down the list further
  const filteredApps = applications
    // Step 1 — filter by status
    .filter((app) => filter === "All" || app.status === filter)
    // Step 2 — filter by company name (case insensitive)
    .filter((app) => app.company.toLowerCase().includes(search.toLowerCase()))
    // Step 3 — filter by month
    .filter((app) => {
      if (!monthFilter) return true;
      // Why slice(5,7)? — "2026-06-06" → characters 5-7 = "06" (month)
      const month = new Date(app.date_applied).toISOString().slice(5, 7);
      return month === monthFilter;
    })
    // Step 4 — filter by year
    .filter((app) => {
      if (!yearFilter) return true;
      // Why getFullYear()? — Extracts year from date object
      const year = new Date(app.date_applied).getFullYear().toString();
      return year === yearFilter;
    });

  const total = applications.length;
  const pending = applications.filter((a) => a.status === "Pending").length;
  const approved = applications.filter((a) => a.status === "Approved").length;
  const rejected = applications.filter((a) => a.status === "Rejected").length;

  // Why show loading? — Better UX than empty screen
  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <p className="text-sm text-gray-500">Loading...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      <div className="px-4 md:px-6 py-6">
        {/* Stats — responsive grid: 2 cols on mobile, 4 on desktop */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <div className="bg-white border border-gray-200 rounded-lg p-4">
            <p className="text-xs text-gray-500 mb-1">Total applied</p>
            <p className="text-2xl font-medium text-gray-900">{total}</p>
          </div>
          <div className="bg-white border border-gray-200 rounded-lg p-4">
            <p className="text-xs text-gray-500 mb-1">Pending</p>
            <p className="text-2xl font-medium text-amber-600">{pending}</p>
          </div>
          <div className="bg-white border border-gray-200 rounded-lg p-4">
            <p className="text-xs text-gray-500 mb-1">Approved</p>
            <p className="text-2xl font-medium text-green-700">{approved}</p>
          </div>
          <div className="bg-white border border-gray-200 rounded-lg p-4">
            <p className="text-xs text-gray-500 mb-1">Rejected</p>
            <p className="text-2xl font-medium text-red-700">{rejected}</p>
          </div>
        </div>

        {/* Section header */}
        <div className="flex items-center justify-between mb-3">
          <span className="text-sm font-medium text-gray-900">
            Recent applications
          </span>
          <button
            onClick={() => setIsModalOpen(true)}
            className="text-xs text-blue-500 border border-blue-300 rounded-lg px-3 py-1 hover:bg-blue-50 transition"
          >
            + Add new
          </button>
        </div>

        {/* Search + Filters */}
        <div className="flex gap-2 mb-4 flex-wrap items-center">
          {/* Search by company */}
          <input
            type="text"
            placeholder="Search company..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="text-xs border border-gray-200 rounded-lg px-3 py-1.5 focus:outline-none focus:border-gray-400 w-40"
          />

          {/* Month filter */}
          <select
            value={monthFilter}
            onChange={(e) => setMonthFilter(e.target.value)}
            className="text-xs border border-gray-200 rounded-lg px-3 py-1.5 focus:outline-none focus:border-gray-400 text-gray-600"
          >
            <option value="">All months</option>
            <option value="01">January</option>
            <option value="02">February</option>
            <option value="03">March</option>
            <option value="04">April</option>
            <option value="05">May</option>
            <option value="06">June</option>
            <option value="07">July</option>
            <option value="08">August</option>
            <option value="09">September</option>
            <option value="10">October</option>
            <option value="11">November</option>
            <option value="12">December</option>
          </select>

          {/* Year filter */}
          {/* Why hardcoded years? — Simple and covers placement season range */}
          {/* Why text input for year? — More flexible than dropdown, user can type any year */}
          <input
            type="number"
            placeholder="Year e.g. 2026"
            value={yearFilter}
            onChange={(e) => setYearFilter(e.target.value)}
            className="text-xs border border-gray-200 rounded-lg px-3 py-1.5 focus:outline-none focus:border-gray-400 w-32 text-gray-600"
          />

          {/* Status filters */}
          {filters.map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`text-xs px-3 py-1 rounded-full border cursor-pointer transition ${
                filter === f
                  ? "border-gray-800 text-gray-900 font-medium"
                  : "border-gray-200 text-gray-500 hover:border-gray-400"
              }`}
            >
              {f}
            </button>
          ))}
        </div>

        {/* Error message */}
        {error && <p className="text-xs text-red-500 mb-4">{error}</p>}

        {/* Table — horizontal scroll on mobile */}
        <div className="bg-white border border-gray-200 rounded-lg overflow-hidden overflow-x-auto">
          <table className="w-full min-w-[800px]">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200">
                <th className="text-left text-xs text-gray-500 uppercase tracking-wide px-4 py-3">
                  Company
                </th>
                <th className="text-left text-xs text-gray-500 uppercase tracking-wide px-4 py-3">
                  Role
                </th>
                <th className="text-left text-xs text-gray-500 uppercase tracking-wide px-4 py-3">
                  Platform
                </th>
                <th className="text-left text-xs text-gray-500 uppercase tracking-wide px-4 py-3">
                  Applied on
                </th>
                <th className="text-left text-xs text-gray-500 uppercase tracking-wide px-4 py-3">
                  Status
                </th>
                <th className="text-left text-xs text-gray-500 uppercase tracking-wide px-4 py-3">
                  HR Reply
                </th>
                <th className="text-left text-xs text-gray-500 uppercase tracking-wide px-4 py-3">
                  HR Email
                </th>
                <th className="text-left text-xs text-gray-500 uppercase tracking-wide px-4 py-3">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody>
              {filteredApps.length === 0 ? (
                <tr>
                  <td
                    colSpan="8"
                    className="text-center text-sm text-gray-400 py-8"
                  >
                    No applications found!
                  </td>
                </tr>
              ) : (
                filteredApps.map((app, index) => (
                  <tr
                    key={app.id}
                    className={`border-b border-gray-100 hover:bg-gray-50 transition ${
                      index === filteredApps.length - 1 ? "border-b-0" : ""
                    }`}
                  >
                    <td className="px-4 py-3 text-sm font-medium text-gray-900">
                      {app.company}
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-600">
                      {app.role}
                    </td>
                    <td className="px-4 py-3">
                      <span className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded-full">
                        {app.platform}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-500">
                      {/* Why toLocaleDateString? — Converts "2026-06-06T..." to "6/6/2026" */}
                      {new Date(app.date_applied).toLocaleDateString("en-IN")}
                    </td>
                    <td className="px-4 py-3">
                      {/* Why select dropdown? — User can change status directly from table */}
                      <select
                        value={app.status}
                        onChange={(e) =>
                          handleStatusUpdate(app.id, e.target.value)
                        }
                        className={`text-xs font-medium px-2 py-1 rounded-full border-0 cursor-pointer ${statusStyles[app.status]}`}
                      >
                        <option value="Pending">Pending</option>
                        <option value="Approved">Approved</option>
                        <option value="Rejected">Rejected</option>
                      </select>
                    </td>
                    <td className="px-4 py-3 text-sm">
                      {app.replied ? (
                        <span className="text-green-600 text-xs">
                          ✓ Replied
                        </span>
                      ) : (
                        <span className="text-gray-400 text-xs">
                          Waiting...
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-sm">
                      <td className="px-4 py-3 text-sm">
                        {app.hr_email ? (
                          <a
                            href={`mailto:${app.hr_email}?subject=Regarding%20${app.role}%20Application`}
                            className="text-blue-500 hover:text-blue-700 hover:underline text-xs"
                          >
                            {app.hr_email}
                          </a>
                        ) : (
                          <span className="text-gray-400 text-xs">—</span>
                        )}
                      </td>
                    </td>
                    <td className="px-4 py-3">
                      <button
                        onClick={() => handleDelete(app.id)}
                        className="text-xs text-red-400 hover:text-red-600 cursor-pointer"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <AddApplicationModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onAdd={handleAddApplication}
      />
    </div>
  );
}

export default Dashboard;
