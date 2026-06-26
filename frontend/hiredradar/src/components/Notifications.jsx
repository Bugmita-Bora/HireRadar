import Navbar from "./Navbar";

function Notifications() {
  // Why dummy data here? — We'll replace with real API data from backend later
  const notifications = [
    {
      id: 1,
      type: "reply",
      company: "Google",
      role: "SDE Intern",
      message: "Thank you for applying, we'd like to schedule an interview...",
      from: "hr@google.com",
      time: "2 hours ago",
      read: false,
    },
    {
      id: 2,
      type: "reply",
      company: "Walmart",
      role: "SDE Intern",
      message: "We have reviewed your application and would like to...",
      from: "hiring@walmart.com",
      time: "Yesterday",
      read: false,
    },
    {
      id: 3,
      type: "update",
      company: "Infosys",
      role: "Full Stack Intern",
      message: "Your application status has been updated to Approved.",
      from: null,
      time: "May 15, 2026",
      read: true,
    },
    {
      id: 4,
      type: "reply",
      company: "Razorpay",
      role: "Backend Intern",
      message: "After careful consideration, we regret to inform you...",
      from: "jobs@razorpay.com",
      time: "May 10, 2026",
      read: true,
    },
  ];

  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navbar */}
      <Navbar />

      <div className="px-4 md:px-6 py-6 max-w-2xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-sm font-medium text-gray-900">Notifications</h1>
            <p className="text-xs text-gray-500 mt-0.5">{unreadCount} unread</p>
          </div>
          <button className="text-xs text-gray-500 hover:text-gray-700 border border-gray-200 rounded-lg px-3 py-1 hover:bg-gray-50 transition cursor-pointer">
            Mark all as read
          </button>
        </div>

        {/* Notification list */}
        <div className="flex flex-col gap-3">
          {notifications.map((n) => (
            <div
              key={n.id}
              className={`bg-white border rounded-xl p-4 flex gap-3 ${
                n.read
                  ? "border-gray-200"
                  : "border-l-4 border-l-blue-400 border-gray-200"
              }`}
            >
              {/* Icon */}
              <div
                className={`w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0 ${
                  n.type === "reply" ? "bg-blue-50" : "bg-green-50"
                }`}
              >
                {n.type === "reply" ? (
                  <span className="text-blue-500 text-sm">✉</span>
                ) : (
                  <span className="text-green-500 text-sm">✓</span>
                )}
              </div>

              {/* Content */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm font-medium text-gray-900">
                    {n.type === "reply"
                      ? `HR replied — ${n.company}`
                      : `Status updated — ${n.company}`}
                  </p>
                  {/* Why conditional badge? — Only show New badge for unread */}
                  {!n.read && (
                    <span className="text-xs bg-blue-50 text-blue-600 px-2 py-0.5 rounded-full flex-shrink-0">
                      New
                    </span>
                  )}
                </div>
                <p className="text-xs text-gray-500 mt-0.5 truncate">
                  {n.message}
                </p>
                <div className="flex items-center gap-2 mt-1.5">
                  <span className="text-xs text-gray-400">{n.time}</span>
                  {n.from && (
                    <>
                      <span className="text-gray-300 text-xs">·</span>
                      <span className="text-xs text-gray-400">{n.from}</span>
                    </>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default Notifications;
