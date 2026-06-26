// "ProtectedRoute is a wrapper component that checks for a JWT token in localStorage before rendering the page. If no token exists, it redirects to login. This prevents unauthorized users from accessing protected pages by directly typing the URL."

import { Navigate } from "react-router-dom";

// Why separate component? — Reusable protection for any route
// Just wrap any route with this and it's automatically protected
function ProtectedRoute({ children }) {
  // Why localStorage.getItem('token')? — Check if user is logged in
  // If token exists → user logged in → show the page
  // If no token → user not logged in → redirect to login
  const token = localStorage.getItem("token");

  // Why Navigate? — Programmatic redirect without user clicking anything
  // replace={true} — replaces history so user can't click back to dashboard
  if (!token) {
    return <Navigate to="/login" replace={true} />;
  }

  // Why children? — Returns whatever page we're protecting
  // Could be Dashboard, Notifications, Profile — any page
  return children;
}

export default ProtectedRoute;
