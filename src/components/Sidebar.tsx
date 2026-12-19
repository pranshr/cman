import { Pages } from "../pages";


const Sidebar = () => {
    return (
        <nav className="py-8 h-full" >
            {Object.entries(Pages).map(([label, path]) => (
                <li 
                    key={path} 
                    className="" 
                >
                    <button 
                        className="px-5 py-2 w-full text-slate-50 text-2xl text-left" 
                    >
                        {label}
                    </button>
                </li>
            ))}
        </nav>
    )

}

export default Sidebar;