import { useEffect, useState } from "react";
import { notificationEvent } from "./toast";

type Notification = {
  id: number;
  type: "success" | "error";
  message: string;
};

export function VisualNotifications() {
  const [notifications, setNotifications] = useState<Notification[]>([]);

  useEffect(() => {
    const handleNotification = (event: Event) => {
      const notification = (event as CustomEvent<Notification>).detail;
      setNotifications((current) => [...current.slice(-2), notification]);
      window.setTimeout(() => {
        setNotifications((current) => current.filter((item) => item.id !== notification.id));
      }, 4000);
    };

    window.addEventListener(notificationEvent, handleNotification);
    return () => window.removeEventListener(notificationEvent, handleNotification);
  }, []);

  return (
    <div className="fixed right-4 top-4 z-[100] flex w-[min(24rem,calc(100vw-2rem))] flex-col gap-2" aria-hidden="true">
      {notifications.map((notification) => (
        <div
          key={notification.id}
          className={`rounded-xl px-4 py-3 text-sm text-white shadow-lg ${
            notification.type === "success" ? "bg-gray-900" : "bg-red-700"
          }`}
        >
          {notification.message}
        </div>
      ))}
    </div>
  );
}
