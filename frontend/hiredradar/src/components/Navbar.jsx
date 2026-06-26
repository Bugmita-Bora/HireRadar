import { useNavigate, useLocation } from "react-router-dom";

// Why separate Navbar component? — Reuse in Dashboard, Notifications, Profile
// instead of copy pasting same code everywhere

function Navbar() {
  const navigate = useNavigate();
  const location = useLocation();

  // Why useLocation? — To know which page we're on so we can highlight active link
  const isActive = (path) => location.pathname === path;

  return (
    <nav className="bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
      <div
        className="flex items-center gap-2 cursor-pointer"
        onClick={() => navigate("/dashboard")}
      >
        <span className="text-blue-500 text-xl">⊙</span>
        <span className="font-medium text-gray-900">HireRadar</span>
      </div>
      <div className="hidden md:flex gap-6">
        <span
          onClick={() => navigate("/dashboard")}
          className={`text-sm cursor-pointer ${isActive("/dashboard") ? "font-medium text-gray-900" : "text-gray-500 hover:text-gray-700"}`}
        >
          Dashboard
        </span>
        {/* <span
          onClick={() => navigate("/notifications")}
          className={`text-sm cursor-pointer ${isActive("/notifications") ? "font-medium text-gray-900" : "text-gray-500 hover:text-gray-700"}`}
        >
          Notifications
        </span> */}
        <span
          onClick={() => navigate("/profile")}
          className={`text-sm cursor-pointer ${isActive("/login") ? "font-medium text-gray-900" : "text-gray-500 hover:text-gray-700"}`}
        >
          Profile
        </span>
      </div>
    </nav>
  );
}

export default Navbar;
