// Notifications Widget
import * as Uebersicht from "uebersicht";

const { React } = Uebersicht;
const { useState, useEffect, useCallback, useRef } = React;

const typeColors = {
  success: "#a3be8c",
  error: "#bf616a",
  warning: "#ebcb8b",
  info: "#88c0d0",
};

const containerStyle = {
  position: "fixed",
  top: "50px",
  right: "16px",
  display: "flex",
  flexDirection: "column",
  gap: "8px",
  zIndex: 2147483647,
  fontFamily: "-apple-system, BlinkMacSystemFont, sans-serif",
};

const notifStyle = (type) => ({
  border: `2px solid ${typeColors[type] || typeColors.info}`,
  borderRadius: "9px",
  padding: "12px 16px",
  backgroundColor: "#1D1D1Dee",
  color: "#d8dee9",
  fontSize: "14px",
  maxWidth: "350px",
  minWidth: "200px",
  cursor: "pointer",
  boxShadow: "0 4px 12px rgba(0, 0, 0, 0.3)",
});

const titleStyle = (type) => ({
  fontWeight: "bold",
  marginBottom: "4px",
  color: typeColors[type] || typeColors.info,
});

const progressStyle = (pct, type) => ({
  marginTop: "8px",
  height: "3px",
  backgroundColor: "#4c566a",
  borderRadius: "2px",
  overflow: "hidden",
  position: "relative",
});

const progressFill = (pct, type) => ({
  position: "absolute",
  left: 0,
  top: 0,
  height: "100%",
  width: `${pct}%`,
  backgroundColor: typeColors[type] || typeColors.info,
});

const SingleNotification = ({ notification, onDismiss }) => {
  const [progress, setProgress] = useState(100);

  useEffect(() => {
    const duration = (notification.duration || 5) * 1000;
    const interval = 100;
    const step = (interval / duration) * 100;

    const timer = setInterval(() => {
      setProgress((p) => {
        if (p <= 0) {
          clearInterval(timer);
          onDismiss(notification.id);
          return 0;
        }
        return p - step;
      });
    }, interval);

    return () => clearInterval(timer);
  }, [notification.duration, notification.id, onDismiss]);

  return (
    <div style={notifStyle(notification.notificationType)} onClick={() => onDismiss(notification.id)}>
      {notification.title && <div style={titleStyle(notification.notificationType)}>{notification.title}</div>}
      <div>{notification.message}</div>
      <div style={progressStyle(progress, notification.notificationType)}>
        <div style={progressFill(progress, notification.notificationType)} />
      </div>
    </div>
  );
};

const NotificationsContainer = () => {
  const [notifications, setNotifications] = useState([]);
  const wsRef = useRef(null);
  const reconnectRef = useRef(null);

  const addNotification = useCallback((n) => {
    setNotifications((prev) => [...prev, n]);
  }, []);

  const removeNotification = useCallback((id) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  }, []);

  useEffect(() => {
    const connect = () => {
      try {
        wsRef.current = new WebSocket('ws://localhost:8234');

        wsRef.current.onmessage = (event) => {
          try {
            const data = JSON.parse(event.data);
            if (data.type === 'notification') {
              addNotification(data);
            }
          } catch (e) {}
        };

        wsRef.current.onclose = () => {
          reconnectRef.current = setTimeout(connect, 5000);
        };

        wsRef.current.onerror = () => {};
      } catch (e) {}
    };

    connect();

    return () => {
      if (wsRef.current) wsRef.current.close();
      if (reconnectRef.current) clearTimeout(reconnectRef.current);
    };
  }, [addNotification]);

  return (
    <div style={containerStyle}>
      {notifications.map((n) => (
        <SingleNotification key={n.id} notification={n} onDismiss={removeNotification} />
      ))}
    </div>
  );
};

// Übersicht requires these
export const refreshFrequency = 60000;
export const command = "echo ''";

export const render = () => <NotificationsContainer />;

export default null;
