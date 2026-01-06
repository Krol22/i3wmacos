import * as Uebersicht from "uebersicht";
import { useAerospace } from "./context/aerospace.context.jsx";

const { React } = Uebersicht;

const container = {
    display: "flex",
    flexDirection: "row",
    gap: "16px",
};

const workspace = {
    cursor: "pointer",
}

const workspaceFocused = {
    ...workspace,
    fontWeight: "bold",
    color: "#ff5f87",
}

const workspaceVisible = {
    ...workspace,
    color: "#88c0d0",
}

const workspaceStyle = (focused, visible) => {
    if (focused) {
        return workspaceFocused;
    }
    if (visible) {
        return workspaceVisible;
    }
    return workspace;
}

const Workspace = React.memo(({ workspace }) => {
    const { focusWorkspace, isWorkspaceFocused, isWorkspaceVisible } = useAerospace();
    const focused = isWorkspaceFocused(workspace.workspace);
    const visible = isWorkspaceVisible(workspace.workspace);
    return <div style={workspaceStyle(focused, visible)} key={workspace.workspace} onClick={() => focusWorkspace(workspace.workspace)}>{workspace.workspace}</div>;
});

const Component = React.memo(({ output }) => {
    const { workspaces } = useAerospace();

    return <div style={container}>{workspaces.map((w) => <Workspace workspace={w} key={w.workspace} />)}</div>;
});

export default Component;