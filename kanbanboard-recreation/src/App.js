import { useState, useEffect } from "react";
import "./App.css";
import KanbanBoard from "./components/KanbanBoard";

function App()
{
  const [theme, setTheme] = useState(() => {
    const savedTheme = localStorage.getItem("data-theme");

    if (savedTheme === "light" || savedTheme === "dark")
    {
      return savedTheme;
    }

    return "light"
  });

  const [isLoaded, setIsLoaded] = useState(false);

  const toggleTheme = () => {
    setTheme((prevTheme) => prevTheme === "light" ? "dark" : "light");
  };

  // --- LocalStorage 데이터 불러오기 ---
  // 컴포넌트가 처음 렌더링될 때 저장된 Theme 데이터를 가져옴
  useEffect(() => {
    const savedTheme = localStorage.getItem("data-theme");

    // 저장된 데이터가 존재하면 State에 적용
    if (savedTheme === "light" || savedTheme === "dark")
    {
      setTheme(savedTheme);
    }

    // 데이터 불러오기가 완료되었음을 표시
    setIsLoaded(true);
  }, []);

  // // --- LocalStorage 데이터 저장 ---
  // // theme 또는 isLoaded가 변경될 때 실행
  useEffect(() => {
    // 초기 데이터 로딩이 끝나지 않았다면 저장하지 않음
    if (!isLoaded)
    {
      return;
    }

    // 현재 theme 데이터를 저장
    localStorage.setItem("data-theme", theme);
  }, [theme, isLoaded]);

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
