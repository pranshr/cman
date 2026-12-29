import { useState } from "react";
import "./App.css";
import Gallery from "./Pages/Gallery";
import Sidebar from "./components/Sidebar";


function App() {

  const [ isCollapsed, setIsCollapsed ] = useState(false);
  
  const toggleCollapse = () => {
    setIsCollapsed(!isCollapsed);
  }


  return (
    <div className="flex bg-tangerine-paper min-h-screen text-tangerine-ink">
      <Sidebar 
        widthClassName="w-65"
        isCollapsed={isCollapsed}
        onToggleCollapse={toggleCollapse}
      />
      <main className="flex-1 min-w-0">
        <Gallery 
          isSidebarCollapsed={isCollapsed}
          onToggleSidebar={toggleCollapse}
        />
      </main>
    </div>
  );
}


export default App;
