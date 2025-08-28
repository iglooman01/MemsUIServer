import { useState } from "react";
import { Bell } from "lucide-react";

interface NotificationsProps {}

export default function Notifications({}: NotificationsProps) {
  const [open, setOpen] = useState(false);
  
  const updates = [
    "🚀 New pool listed: PEPE/BNB",
    "⚠️ Claim window: 48h after verification", 
    "🎉 Referral bonus doubled this week",
  ];

  return (
    <div className="relative">
      <button
        onClick={() => setOpen(!open)}
        className="relative rounded-full p-2 hover:bg-white/10 transition-colors"
        data-testid="button-notifications"
      >
        <Bell className="h-6 w-6 text-cyan-300" />
        {updates.length > 0 && (
          <span className="absolute right-1 top-1 h-2 w-2 rounded-full bg-emerald-400 notification-dot" />
        )}
      </button>
      
      {open && (
        <div className="absolute right-0 mt-2 w-80 glass-effect rounded-2xl shadow-xl z-50">
          <div className="px-4 py-3 border-b border-white/10">
            <h3 className="text-sm font-semibold text-cyan-300">Latest Updates</h3>
          </div>
          <div className="max-h-64 overflow-y-auto">
            {updates.map((update, i) => (
              <div
                key={i}
                className="p-3 hover:bg-white/5 transition-colors text-sm text-white/80"
                data-testid={`notification-${i}`}
              >
                {update}
              </div>
            ))}
          </div>
        </div>
      )}
      
      {/* Click outside to close */}
      {open && (
        <div
          className="fixed inset-0 z-40"
          onClick={() => setOpen(false)}
        />
      )}
    </div>
  );
}
