import "./App.css";
import Gallery from "./components/Gallery";
import Sidebar from "./components/Sidebar";


function App() {

  return (
    <main className="flex items-start bg-gray-950">
      <div className="top-0 left-0 z-10 sticky bg-slate-900 shadow-2xl w-2/10 h-screen" >
        <button className="bg-white m-5 rounded-md w-10 aspect-square" />
        <Sidebar />
      </div>
      <div className="flex-1 w-8/10" >
        <Gallery />
      </div>
    </main>
  );
}

export default App;
