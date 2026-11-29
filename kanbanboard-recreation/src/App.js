import { useState } from "react";
import "./App.css";
import KanbanBoard from "./components/KanbanBoard";

function App()
{
  const [theme, setTheme] = useState("light");

  const toggleTheme = () => {
    setTheme((prevTheme) => prevTheme === "light" ? "dark" : "light");
  };

  return (
    <div className="app" data-theme={theme}>
      <header className="header">
        <h1>My Kanban Board</h1>
        <button
          className="theme-toggle"
          type="button"
          onClick={toggleTheme}
        >
          {theme === "light" ? "🌙" : "☀️"}
        </button>
      </header>

      <main className="main">
        <KanbanBoard />
      </main>
    </div>
  );
}

export default App;
