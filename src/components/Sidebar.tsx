import { Pages } from "../pages";

export interface SidebarProps {
    widthClassName?: string;
    isCollapsed: boolean;
    onToggleCollapse: () => void;
}

const PROJECT_NAME = "Website";

function getMonogram(name: string): string {
    const words = name.trim().split(/\s+/).filter(Boolean);
    if (words.length >= 2) {
        return `${words[0][0]}${words[1][0]}`.toUpperCase();
    }
    return (words[0]?.slice(0, 2) || "CM").toUpperCase();
}


const Sidebar = ({

    widthClassName = "w-64",
    isCollapsed,
    onToggleCollapse,

}: SidebarProps) => {
    const monogram = getMonogram(PROJECT_NAME);
    const entries = Object.entries(Pages);

    return (
        <aside
            className={`top-0 left-0 z-10 sticky flex flex-col bg-tangerine-50 border-tangerine-ink border-r-2 h-screen shrink-0 ${isCollapsed ? "w-16" : widthClassName
                }`}
        >
            <div className="bg-tangerine-100 border-tangerine-ink border-b-2">
                <div
                    className={`flex items-center h-29 ${isCollapsed ? "justify-center px-2" : "gap-3 px-4"
                        }`}
                >
                    <button
                        type="button"
                        onClick={onToggleCollapse}
                        title={isCollapsed ? PROJECT_NAME : undefined}
                        className="flex justify-center items-center bg-tangerine-500 border-2 border-tangerine-ink w-11 h-11 font-mono font-bold text-tangerine-paper text-sm tracking-wider hover:cursor-pointer shrink-0"
                    >
                        {monogram}
                    </button>

                    {!isCollapsed && (
                        <div className="min-w-0 leading-tight">
                            <div className="font-display font-bold text-tangerine-ink text-lg truncate tracking-tight">
                                {PROJECT_NAME}
                            </div>
                            <div className="font-mono text-[10px] text-tangerine-ink/70 truncate uppercase tracking-widest">
                                Local CMS
                            </div>
                        </div>
                    )}
                </div>

                {/* Status + Collapse Toggle Strip */}
                <div
                    className={`flex items-center px-2 py-2 bg-tangerine-100 border-tangerine-ink border-t-2 font-mono text-[10px] text-tangerine-ink/65 uppercase tracking-wider ${isCollapsed ? "justify-center" : "justify-between px-4"
                        }`}
                >
                    {!isCollapsed && (
                        <span className="flex items-center gap-2">
                            <span>Workspace</span>
                            <span className="font-bold text-tangerine-500">● Local</span>
                        </span>
                    )}
                    <button
                        type="button"
                        onClick={onToggleCollapse}
                        className="bg-tangerine-200 hover:bg-tangerine-300 px-1 py-2 border-2 border-tangerine-ink hover:border-tangerine-ink font-bold text-tangerine-ink leading-none transition-colors cursor-pointer"
                    >
                        [*]
                    </button>
                </div>
            </div>

            {/* Workspaces List */}
            <nav className="flex flex-col flex-1 px-2.5 min-h-0 overflow-y-auto" aria-label="Workspaces">
                {!isCollapsed && (
                    <div className="px-1.5 py-1.5 text-tangerine-ink/50 tag-label">
                        [NAV] Workspaces
                    </div>
                )}

                <ul className="flex flex-col">
                    {entries.map(([label, path], index) => {
                        const idx = String(index + 1);

                        return (
                            <li key={path} className="border-tangerine-ink border-b-2">
                                <div
                                    title={isCollapsed ? `${idx} — ${label}` : undefined}
                                    className={`flex hover:bg-tangerine-100/60 w-full items-center bg-tangerine-50 text-tangerine-ink ${isCollapsed
                                            ? "justify-center py-3"
                                            : "gap-2 px-1.5 py-3 text-left"
                                        }`}
                                >
                                    {/* Swap this span for an icon component later */}
                                    <span className="font-mono font-semibold text-tangerine-500 text-xs shrink-0">
                                        [ {idx} ]
                                    </span>
                                    {!isCollapsed && (
                                        <span className="font-sans font-bold text-lg truncate tracking-tight">
                                            {label}
                                        </span>
                                    )}
                                </div>
                            </li>
                        );
                    })}
                </ul>
            </nav>
        </aside>
    )
}

export default Sidebar;
