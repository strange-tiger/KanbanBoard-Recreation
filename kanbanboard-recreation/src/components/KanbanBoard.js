import { useState, useEffect } from 'react';
import BoardColumn from "./BoardColumn";
import TaskDetail from './TaskDetail';

import {
  DndContext,
  closestCenter,
  PointerSensor,
  useSensor,
  useSensors
} from "@dnd-kit/core";

import { SortableContext, arrayMove } from "@dnd-kit/sortable";

function KanbanBoard()
{
  // --- Board 데이터 관리 ---
  // 전체 컬럼과 각 컬럼에 포함된 Task 데이터를 관리
  const [columns, setColumns] = useState([
    {
      id: "todo",
      title: `Todo`,
      tasks: [
        {
          id: 1,
          title: "React 공부하기",
          description: "React의 State와 Effect 학습하기",
          priority: "high",
          dueDate: "2026-11-30",
          progress: 50
        }
      ]
    },
    {
      id: "progress",
      title: `In progress`,
      tasks: []
    },
    {
      id: "done",
      title: `Done`,
      tasks: []
    }
  ]);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8
      }
    })
  );

  const [activeTask, setActiveTask] = useState(null);

  const onDragStart = (event) => {
    const activeData = event.active.data.current;

    if (activeData && activeData.type === "Task")
    {
      setActiveTask(activeData.task);
    }
  }

  const onDragOver = (event) => {
    const { active, over } = event;

    if (!over || active.id === over.id)
    {
      return;
    }


    const activeType = active.data.current?.type;
    const overType = over.data.current?.type;

    if (activeType !== "Task")
    {
      return;
    }

    if (overType !== "Task" && overType !== "Column")
    {
      return;
    }

    setColumns((prevColumns) => {
      const sourceIndex = prevColumns.findIndex((column) => column.tasks.some((task) => task.id === active.id));

      const targetIndex =
        overType === "Column"
          ? prevColumns.findIndex((column) => column.id === over.id)
          : prevColumns.findIndex((column) => column.tasks.some((task) => task.id === over.id));

      if (sourceIndex === -1 || targetIndex === -1)
      {
        return prevColumns;
      }

      if (sourceIndex === targetIndex)
      {
        return prevColumns;
      }

      const sourceColumn = prevColumns[sourceIndex];
      const targetColumn = prevColumns[targetIndex];

      const activeTask = sourceColumn.tasks.find
      (
        (task) => task.id === active.id
      );

      if (!activeTask)
      {
        return prevColumns;
      }

      const newSourceTasks = sourceColumn.tasks.filter((task) => task.id !== active.id);

      const newTargetTasks = targetColumn.tasks.slice();

      if (overType === "Task")
      {
        const overIndex = newTargetTasks.findIndex((task) => task.id === over.id);

        newTargetTasks.splice(overIndex, 0, activeTask);
      }
      else
      {
        newTargetTasks.push(activeTask);
      }

      return prevColumns.map((column, index) => {
        if (index === sourceIndex)
        {
          return {
            ...column,
            tasks: newSourceTasks
          };
        }

        if (index === targetIndex)
        {
          return {
            ...column,
            tasks: newTargetTasks
          };
        }

        return column;
      });
    });
  }

  const onDragEnd = (event) => {
    const { active, over } = event;

    setActiveTask(null);

    if (!over || active.id === over.id)
    {
      return;
    }

    const activeType = active.data.current?.type;
    const overType = over.data.current?.type;

    if (activeType === "Column" && overType === "Column")
    {
      setColumns((prevColumns) => {
        const activeIndex = prevColumns.findIndex((column) => column.id === active.id);

        const overIndex = prevColumns.findIndex((column) => column.id === over.id);

        if (activeIndex === -1 || overIndex === -1)
        {
          return prevColumns;
        }

        return arrayMove(prevColumns, activeIndex, overIndex);
      });

      return;
    }

    if (activeType === "Task" && overType === "Task")
    {
      setColumns((prevColumns) => {
        const columnIndex = prevColumns.findIndex((column) => column.tasks.some((task) => task.id === active.id));

        if (columnIndex === -1)
        {
          return prevColumns;
        }

        const column = prevColumns[columnIndex];

        const activeIndex = column.tasks.findIndex((task) => task.id === active.id);

        const overIndex = column.tasks.findIndex((task) => task.id === over.id);

        if (overIndex === -1)
        {
          return prevColumns;
        }

        const newTasks = arrayMove(column.tasks, activeIndex, overIndex);

        return prevColumns.map((item, index) => {
          if (index === columnIndex)
          {
            return {
              ...item,
              tasks: newTasks
            };
          }

          return item;
        });
      });
    }
  };

  // 현재 상세 정보를 확인하고 있는 Task
  // null이면 Modal이 표시되지 않음
  const [selectedTask, setSelectedTask] = useState(null);

  // LocalStorage 데이터 로딩 완료 여부
  // 저장된 데이터를 불러오기 전에 초기 데이터가 덮어써지는 것을 방지
  const [isLoaded, setIsLoaded] = useState(false);

  // --- LocalStorage 데이터 불러오기 ---
  // 컴포넌트가 처음 렌더링될 때 저장된 Board 데이터를 가져옴
  useEffect(() => {
    const savedColumns = localStorage.getItem("kanban-columns");

    // 저장된 데이터가 존재하면 JSON 형태로 변환하여 State에 적용
    if (savedColumns !== null)
    {
      setColumns(JSON.parse(savedColumns));
    }

    // 데이터 불러오기가 완료되었음을 표시
    setIsLoaded(true);
  }, []);

  // 새로운 컬럼을 추가할 때 입력한 제목을 관리
  const [newColumnTitle, setNewColumnTitle] = useState("");

  // --- LocalStorage 데이터 저장 ---
  // columns 또는 isLoaded가 변경될 때 실행
  useEffect(() => {
    // 초기 데이터 로딩이 끝나지 않았다면 저장하지 않음
    if (!isLoaded)
    {
      return;
    }

    // 현재 Board 데이터를 JSON 문자열로 변환하여 저장
    localStorage.setItem
    (
      "kanban-columns",
      JSON.stringify(columns)
    );
  }, [columns, isLoaded]);

  // --- Column 관리 ---

  // 새로운 Column 추가
  const addColumn = (event) => {
    // form 제출 시 페이지가 새로고침되는 기본 동작 방지
    event.preventDefault();

    // 입력값 앞뒤의 공백 제거
    const title = newColumnTitle.trim();

    // 제목이 비어 있으면 추가하지 않음
    if (title.length === 0)
    {
      return;
    }

    // 새로운 Column 객체 생성
    const newColumn = {
      id: Date.now(),
      title: title,
      tasks: []
    }

    // 기존 Column 목록에 새로운 Column 추가
    setColumns((prevColumns) => prevColumns.concat(newColumn));

    // 입력창 초기화
    setNewColumnTitle("");
  }

  // Column 이름 변경
  const renameColumn = (columnId, newTitle) => {
    setColumns((prevColumns) => prevColumns.map((column) =>
      // 변경할 Column의 ID가 일치하는지 확인
      column.id === columnId ?
        {
          id: column.id,
          title: newTitle,
          tasks: column.tasks
        }
        // 대상이 아닌 Column은 기존 데이터 유지
        : column)
    );
  }

  // Column 삭제
  const deleteColumn = (columnId) => {
    // 삭제 대상 Column을 제외한 나머지만 유지
    setColumns((prevColumns) => prevColumns.filter((column) => column.id !== columnId));
  };

  // --- Task 관리 ---

  // 새로운 Task 추가
  const addTask = (columnId, taskTitle) => {
    // 입력한 제목의 앞뒤 공백 제거
    const title = taskTitle.trim();

    // 제목이 비어 있으면 추가하지 않음
    if (title.length === 0)
    {
      return;
    }

    // 새로운 Task 객체 생성
    const newTask = {
      id: `${Date.now()}`,
      description: "",
      priority: "medium",
      dueDate: "",
      progress: 0,
      title
    }

    // 대상 Column을 찾아 새로운 Task 추가
    setColumns((prevColumns) =>
      prevColumns.map((column) =>
        column.id === columnId
          ? {
              id: column.id,
              title: column.title,
              tasks: column.tasks.concat(newTask)
            }
            // 다른 Column은 기존 데이터 유지
            : column
      )
    );
  }

  // Task 삭제
  const deleteTask = (columnId, taskId) => {
    setColumns((prevColumns) =>
        prevColumns.map((column) =>
            column.id === columnId
                ? {
                    id: column.id,
                    title: column.title,
                    // 대상 Task를 제외한 나머지 Task만 유지
                    tasks: column.tasks.filter(
                        (task) => task.id !== taskId
                    )
                }
                // 다른 Column은 기존 데이터 유지
                : column
          )
      );
  };

  // Task 제목 변경
  const renameTask = (columnId, taskId, newTitle) => {
    setColumns((prevColumns) =>
      prevColumns.map((column) =>
        column.id === columnId
          ? {
              id: column.id,
              title: column.title,
              // 대상 Column 내부의 Task 목록을 순회
              tasks: column.tasks.map((task) =>
                task.id === taskId
                  ? {
                      // 제목 외의 기존 Task 데이터 유지
                      id: task.id,
                      title: newTitle,
                      description: task.description,
                      priority: task.priority,
                      dueDate: task.dueDate,
                      progress: task.progress
                    }
                  : task
              )
            }
          : column
        )
      );
  };

  // --- TaskDetail Modal 관리 ---

  // Task 카드를 클릭하면 상세 정보를 표시
  const openTaskDetail = (task, columnId) => {
    // 선택한 Task 정보와 소속 Column ID를 함께 저장
    setSelectedTask({
      ...task,
      columnId
    });
  };

  // TaskDetail에서 수정한 데이터를 Board에 반영
  const updateTask = (columnId, taskId, updatedTask) => {
    setColumns((prevColumns) =>
      prevColumns.map((column) =>
        column.id === columnId
          ? {
              // 기존 Column 데이터 유지
              ...column,
              // 대상 Task만 수정된 데이터로 교체
              tasks: column.tasks.map((task) =>
                task.id === taskId
                  ? {
                      ...task,
                      ...updatedTask
                    }
                  : task
              )
            }
          : column
      )
    );
  };

  // --- 화면 렌더링 ---
  return (
    <DndContext
      sensors={sensors}
      onDragStart={onDragStart}
      onDragOver={onDragOver}
      onDragEnd={onDragEnd}
    >
      <div className="kanban-container">

        {/* 전체 Column 목록 표시 */}
        <div className="kanban-board">
          <SortableContext
            items={columns.map((column) => column.id)}
          >
            {columns.map((column) => (
              <BoardColumn
                key={column.id}
                id={column.id}
                title={column.title}
                tasks={column.tasks}

                // Column 관련 기능 전달
                onRenameColumn={(newTitle) => renameColumn(column.id, newTitle)}
                onDeleteColumn={() => deleteColumn(column.id)}

                // Task 관련 기능 전달
                onAddTask={addTask}
                onDeleteTask={deleteTask}
                onRenameTask={renameTask}

                // TaskDetail Modal 열기 기능 전달
                onOpenTaskDetail={openTaskDetail}
              />
            ))}
          </SortableContext>
        </div>

        {/* 선택된 Task가 있을 때만 Modal 표시 */}
        {selectedTask !== null && (
          <TaskDetail
            task={selectedTask}

            // Modal 닫기
            onClose={() => setSelectedTask(null)}

            // 수정된 Task 데이터를 Board에 저장
            onSave={(updatedTask) => {
              updateTask
              (
                selectedTask.columnId,
                selectedTask.id,
                updatedTask
              );

              // 저장 후 Modal 닫기
              setSelectedTask(null);
            }}
          />
        )}

        {/* 새로운 Column 추가 입력 영역 */}
        <form className="add-column-form" onSubmit={addColumn}>
          <input
            type = "text"
            placeholder = "New column name"
            value = {newColumnTitle}
            onChange = {(event) =>
              setNewColumnTitle(event.target.value)
            }
          />

          <button type="submit">
            + Add Column
          </button>
        </form>
      </div>
    </DndContext>
  );
}

export default KanbanBoard;