import "./App.css";
import Gallery from "./components/Gallery";
import Sidebar from "./components/Sidebar";


function App() {
  return (
    <main className="flex items-stretch bg-tangerine-paper min-h-screen text-tangerine-ink">
      <aside className="top-0 left-0 z-10 sticky flex flex-col bg-tangerine-50 border-tangerine-ink border-r-2 w-65 h-screen shrink-0">
        <div className="flex items-center gap-3 p-4 border-tangerine-ink border-b-2">
          <button
            type="button"
            aria-label="Workspace Home"
            className="flex justify-center items-center bg-tangerine-500 hover:shadow-[3px_3px_0px_#1C0D08] active:shadow-none border-2 border-tangerine-ink w-10 h-10 font-mono font-bold text-tangerine-paper text-sm transition-transform hover:-translate-x-0.5 hover:-translate-y-0.5 active:translate-x-0.5 active:translate-y-0.5 duration-100 shrink-0"
          >
            CM
          </button>
          <div className="min-w-0 leading-tight">
            <div className="font-display font-bold text-sm truncate tracking-tight">
              Website
            </div>
            <div className="font-mono text-[10px] text-tangerine-ink/70 truncate uppercase">
              Local CMS
            </div>
          </div>
        </div>

        <Sidebar />
      </aside>

      <div className="flex-1 min-w-0">
        <Gallery />
      </div>
    </main>
  );
}


export default App;
