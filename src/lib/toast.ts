type Notification = {
  id: number;
  type: "success" | "error";
  message: string;
};

export const notificationEvent = "inkwell:notification";
let nextNotificationId = 0;

function show(type: Notification["type"], message: string) {
  window.dispatchEvent(
    new CustomEvent<Notification>(notificationEvent, {
      detail: { id: ++nextNotificationId, type, message },
    }),
  );
}

export const toast = {
  success: (message: string) => show("success", message),
  error: (message: string) => show("error", message),
};
