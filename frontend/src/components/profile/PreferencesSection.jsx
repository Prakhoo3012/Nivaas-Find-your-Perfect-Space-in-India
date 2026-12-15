import { comingSoon } from "../../utils/comingSoon";
import Toggle from "./Toggle";

export default function PreferencesSection() {
  const items = [
    {
      key: "emailBooking",
      label: "Booking updates via email",
      desc: "Confirmations, reminders, receipts",
    },
    {
      key: "emailPromo",
      label: "Promotional emails",
      desc: "Deals, featured stays, news",
    },
    {
      key: "smsAlerts",
      label: "SMS alerts",
      desc: "Important booking alerts by SMS",
    },
    {
      key: "pushNotif",
      label: "Push notifications",
      desc: "Real-time alerts in browser",
    },
    {
      key: "newsletter",
      label: "Weekly newsletter",
      desc: "Top picks and curated stays",
    },
  ];

  return (
    <div className="up-section">
      <div className="up-section-head">
        <span className="up-section-title">Notifications & preferences</span>
      </div>
      <div className="up-section-body">
        {items.map((item) => (
          <div key={item.key} className="up-pref-item">
            <div className="up-pref-left">
              <div className="up-pref-title">{item.label}</div>
              <div className="up-pref-desc">{item.desc}</div>
            </div>
            <Toggle on={false} onToggle={() => comingSoon(item.label)} />
          </div>
        ))}
      </div>
    </div>
  );
}
