import Navbar from "./Navbar";
import { useNavigate } from "react-router-dom";

function Profile() {
  const navigate = useNavigate();

  // Why hardcoded for now? — We'll replace with real user data from JWT/backend later
  // After auth is done, we'll get this from localStorage or a global state
  // const user = {
  //   name: "Bugmita Bora",
  //   email: "bugmitabora09@outlook.com",
  //   joined: "June 2026",
  // };

  const storedUser = JSON.parse(localStorage.getItem("user"));
  const user = {
    name: storedUser?.name || "User",
    email: storedUser?.email || "",
  };

  const handleLogout = () => {
    // Why localStorage.clear()? — Removes all saved session data
    // After backend: we'll also invalidate the JWT token here
    localStorage.clear();
    navigate("/login");
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Reusing Navbar component — no need to rewrite */}
      <Navbar />

      <div className="px-4 md:px-6 py-6 max-w-md mx-auto">
        {/* Profile card */}
        <div className="bg-white border border-gray-200 rounded-xl p-6">
          {/* Avatar */}
          <div className="flex items-center gap-4 mb-6">
            {/* Why first letter? — Simple avatar without needing an image */}
            <div className="w-12 h-12 rounded-full bg-gray-900 flex items-center justify-center text-white font-medium text-lg">
              {user.name.charAt(0)}
            </div>
            <div>
              <p className="text-sm font-medium text-gray-900">{user.name}</p>
              <p className="text-xs text-gray-500">{user.email}</p>
            </div>
          </div>

          {/* Details */}
          <div className="flex flex-col gap-3 mb-6">
            <div className="flex justify-between items-center py-2 border-b border-gray-100">
              <span className="text-xs text-gray-500">Full name</span>
              <span className="text-xs text-gray-900 font-medium">
                {user.name}
              </span>
            </div>
            <div className="flex justify-between items-center py-2 border-b border-gray-100">
              <span className="text-xs text-gray-500">Email</span>
              <span className="text-xs text-gray-900 font-medium">
                {user.email}
              </span>
            </div>
          </div>

          {/* Logout */}
          <button
            onClick={handleLogout}
            className="w-full text-sm text-red-500 border border-red-200 rounded-lg py-2 hover:bg-red-50 transition cursor-pointer"
          >
            Log out
          </button>
        </div>
      </div>
    </div>
  );
}

export default Profile;
