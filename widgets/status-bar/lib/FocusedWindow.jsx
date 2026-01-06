import * as Uebersicht from "uebersicht";
import { useAerospace } from "./context/aerospace.context.jsx";
import styles from "./styles.jsx";

const { React } = Uebersicht;

const panelStyle = {
  border: "2px solid #999",
  borderRadius: "9px",
  position: "relative",
  overflow: "hidden",
  fontFamily: styles.fontFamily,
  lineHeight: styles.lineHeight,
  fontSize: "14px",
  backgroundColor: "#1D1D1Ddd",
  color: "#d8dee9",
  padding: "6px 16px",
  maxWidth: "30vw",
  whiteSpace: "nowrap",
  textOverflow: "ellipsis",
};

const FocusedWindow = React.memo(() => {
  const { getWindowForMonitor, displayId } = useAerospace();
  const window = getWindowForMonitor(displayId);

  if (!window || !window["window-title"]) {
    return null;
  }

  return (
    <div style={panelStyle}>
      {window["window-title"]}
    </div>
  );
});

export default FocusedWindow;

