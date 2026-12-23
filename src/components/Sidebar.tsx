import { Pages } from "../pages";

interface SidebarProps {
    activePath?: string;
    onSelect?: (path: string) => void;
}

const Sidebar = ({ activePath, onSelect }: SidebarProps) => {
    return (
        <nav className="flex flex-col h-full">
            <div className="px-4 py-2 border-tangerine-ink border-b text-tangerine-ink/70 tag-label">
                [NAV] Workspaces
            </div>

            <ul className="flex flex-col">
                {Object.entries(Pages).map(([label, path], index) => {
                    const isActive = activePath === path;
                    const idx = String(index + 1)
                    // const idx = String(index + 1).padStart(2, "0");

                    return (
                        <li key={path} className="border-tangerine-ink border-b">
                            <button
                                type="button"
                                onClick={() => onSelect?.(path)}
                                className={`group flex w-full items-center gap-3 px-4 py-3 text-left transition-colors duration-100 ${isActive
                                        ? "bg-tangerine-500 text-tangerine-paper"
                                        : "bg-tangerine-50 text-tangerine-ink hover:bg-tangerine-100"
                                    }`}
                            >
                                <span
                                    className={`font-mono text-xs font-bold ${isActive
                                            ? "text-tangerine-paper"
                                            : "text-tangerine-500"
                                        }`}
                                >
                                    {idx}
                                </span>
                                <span className="font-sans font-bold text-lg tracking-tight">
                                    {label}
                                </span>
                            </button>
                        </li>
                    );
                })}
            </ul>
        </nav>
    );
};

export default Sidebar;
