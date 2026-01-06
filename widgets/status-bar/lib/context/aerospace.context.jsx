import * as Uebersicht from "uebersicht";
import * as Aerospace from "../aerospace";

const { React } = Uebersicht;
const { createContext, useContext, useState, useEffect, useCallback, useRef } = React;

// Create the Aerospace Context
const AerospaceContext = createContext();

// Custom hook to use the Aerospace context
export const useAerospace = () => {
  const context = useContext(AerospaceContext);
  if (!context) {
    throw new Error('useAerospace must be used within an AerospaceProvider');
  }
  return context;
};

// Aerospace Provider Component
export const AerospaceProvider = ({ children, displayId }) => {
  const [workspaces, setWorkspaces] = useState([]);
  const [focusedSpace, setFocusedSpace] = useState([]);
  const [visibleWorkspaces, setVisibleWorkspaces] = useState([]);
  const [focusedWindow, setFocusedWindow] = useState(null);
  const [focusedMonitorId, setFocusedMonitorId] = useState(null);
  const [isConnected, setIsConnected] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  
  // Track last focused window per monitor (persists across renders)
  const lastFocusedPerMonitor = useRef({});

  const focusWorkspace = useCallback(async (workspaceId) => {
    try {
      await Aerospace.focusWorkspace(workspaceId);
    } catch (err) {
      console.error('Error focusing workspace:', err);
      setError('Failed to focus workspace');
    }
  }, []);
  // Load workspaces for the current display
  const loadWorkspaces = useCallback(async () => {
    try {
      setError(null);
      const workspacesData = await Aerospace.getWorkspaces(displayId);
      setWorkspaces(workspacesData);
    } catch (err) {
      console.error('Error loading workspaces:', err);
      setError('Failed to load workspaces');
    }
  }, [displayId]);

  // Load focused space
  const loadFocusedSpace = useCallback(async () => {
    try {
      setError(null);
      const focusedSpaceData = await Aerospace.getFocusedSpace();
      setFocusedSpace(focusedSpaceData);
    } catch (err) {
      console.error('Error loading focused space:', err);
      setError('Failed to load focused space');
    }
  }, []);

  // Load visible workspace for this monitor
  const loadVisibleWorkspaces = useCallback(async () => {
    try {
      const visibleData = await Aerospace.getVisibleWorkspace(displayId);
      setVisibleWorkspaces(visibleData);
    } catch (err) {
      console.error('Error loading visible workspaces:', err);
    }
  }, [displayId]);

  // Load focused window and track per monitor
  const loadFocusedWindow = useCallback(async () => {
    try {
      const [windowData, monitorData] = await Promise.all([
        Aerospace.getFocusedWindow(),
        Aerospace.getFocusedMonitor()
      ]);
      
      const window = windowData?.[0] || null;
      const monitorId = monitorData?.[0]?.["monitor-id"] || null;
      
      setFocusedWindow(window);
      setFocusedMonitorId(monitorId);
      
      // Track last focused window for the currently focused monitor
      if (window && monitorId) {
        lastFocusedPerMonitor.current[monitorId] = window;
      }
    } catch (err) {
      console.error('Error loading focused window:', err);
    }
  }, []);

  // Load all data
  const loadData = useCallback(async () => {
    setIsLoading(true);
    await Promise.all([
      loadWorkspaces(),
      loadFocusedSpace(),
      loadVisibleWorkspaces(),
      loadFocusedWindow()
    ]);
    setIsLoading(false);
  }, [loadWorkspaces, loadFocusedSpace, loadVisibleWorkspaces, loadFocusedWindow]);

  // Check if a workspace is currently focused
  const isWorkspaceFocused = useCallback((workspaceId) => {
    if (focusedSpace.length === 0) {
      return false;
    }
    return focusedSpace[0].workspace === workspaceId;
  }, [focusedSpace]);

  // Check if a workspace is visible (active on its monitor)
  const isWorkspaceVisible = useCallback((workspaceId) => {
    return visibleWorkspaces.some(w => w.workspace === workspaceId);
  }, [visibleWorkspaces]);

  // Get workspace by ID
  const getWorkspaceById = useCallback((workspaceId) => {
    return workspaces.find(w => w.workspace === workspaceId);
  }, [workspaces]);

  // Get window for a specific monitor (focused or last-focused)
  const getWindowForMonitor = useCallback((monitorId) => {
    // If this monitor is currently focused, return the focused window
    if (monitorId === focusedMonitorId) {
      return focusedWindow;
    }
    // Otherwise return the last focused window for this monitor
    return lastFocusedPerMonitor.current[monitorId] || null;
  }, [focusedMonitorId, focusedWindow]);

  // Refresh all data
  const refresh = useCallback(() => {
    loadData();
  }, [loadData]);

  // Initialize WebSocket connection
  useEffect(() => {
    const handleWebSocketMessage = () => {
      refresh();
    };

    // Initialize WebSocket connection
    Aerospace.initWebSocket(handleWebSocketMessage);
    setIsConnected(true);

    // Cleanup WebSocket on unmount
    return () => {
      Aerospace.closeWebSocket();
      setIsConnected(false);
    };
  }, [refresh]);

  // Load initial data
  useEffect(() => {
    loadData();
  }, [loadData]);

  // Poll focused window periodically (for window title changes like browser tabs)
  useEffect(() => {
    const interval = setInterval(() => {
      loadFocusedWindow();
    }, 1000);
    
    return () => clearInterval(interval);
  }, [loadFocusedWindow]);

  // Context value
  const contextValue = {
    // State
    workspaces,
    focusedSpace,
    visibleWorkspaces,
    focusedWindow,
    focusedMonitorId,
    displayId,
    isConnected,
    isLoading,
    error,
    
    // Actions
    refresh,
    loadWorkspaces,
    loadFocusedSpace,
    loadVisibleWorkspaces,
    loadFocusedWindow,
    focusWorkspace,

    // Utilities
    isWorkspaceFocused,
    isWorkspaceVisible,
    getWorkspaceById,
    getWindowForMonitor,
  };

  return (
    <AerospaceContext.Provider value={contextValue}>
      {children}
    </AerospaceContext.Provider>
  );
};

export default AerospaceContext;
