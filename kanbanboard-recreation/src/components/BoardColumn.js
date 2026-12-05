import { useState } from "react";
import TaskCard from "./TaskCard";
import { SortableContext, useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { useDroppable } from "@dnd-kit/core";

function BoardColumn({
    id,
    title,
    tasks,
    onRenameColumn,
    onDeleteColumn,
    onAddTask,
    onDeleteTask,
    onRenameTask,
    onOpenTaskDetail
})
{
  // Column 이름 수정 모드 여부
  const [isEditing, setIsEditing] = useState(false);

  // 수정 중인 Column 이름
  const [editedTitle, setEditedTitle] = useState(title);

  // 새로운 Task 제목 입력값
  const [taskTitle, setTaskTitle] = useState("");

  const {
    setNodeRef,
    attributes,
    listeners,
    transform,
    transition,
    isDragging
  } = useSortable({
    id: id,
    data: {
      type: "Column",
      column: {
        id,
        title
      }
    }
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1
  };

  // --- Column 이름 변경 ---

  const handleRename = (event) => {
    // form 제출 시 페이지 새로고침 방지
    event.preventDefault();

    // 입력값 앞뒤 공백 제거
    const newTitle = editedTitle.trim();

    // 이름이 비어 있으면 기존 이름으로 복원
    if (newTitle.length === 0) {
      setEditedTitle(title);
      setIsEditing(false);
      return;
    }

    // 부모 컴포넌트에 Column 이름 변경 요청
    onRenameColumn(newTitle);

    // 이름 수정 모드 종료
    setIsEditing(false);
  };

  // --- Task 추가 ---

  const handleAddTask = (event) => {
    // form 제출 시 페이지 새로고침 방지
    event.preventDefault();

    // 제목이 비어 있으면 추가하지 않음
    if (taskTitle.trim().length === 0)
    {
        return;
    }

    // 부모 컴포넌트에 Task 추가 요청
    onAddTask(id, taskTitle);

    // 입력창 초기화
    setTaskTitle("");
  }

  // --- 화면 렌더링 ---
  return (
    <div
      ref={setNodeRef}
      className="board-column"
      style={style}
    >
      {/* Column 제목 및 관리 버튼 */}
      <div className="column-header">
        {isEditing ? (
          // 이름 수정 모드
          <form onSubmit={handleRename}>
            <input
              type="text"
              value={editedTitle}
              onChange={(event) =>
                setEditedTitle(event.target.value)
              }
              autoFocus
            />
            <button type="submit">Save</button>
          </form>
        ) : (
          // 일반 모드: 제목 클릭 시 수정 모드로 전환
          <div>
            <div
              className="column-drag-handle"
              {...attributes}
              {...listeners}
              title="Drag to move column"
            >
              ☰
            </div>

            <h2
              onClick={() => {
                setEditedTitle(title);
                setIsEditing(true);
              }}
              title="Click to rename"
            >
              {title}
            </h2>
          </div>
        )}

        {/* 현재 Column에 포함된 Task 개수 */}
        <span>{tasks.length}</span>

        {/* Column 삭제 버튼 */}
        <button
          className="delete-column-button"
          onClick={onDeleteColumn}
          title="Delete column"
        >
          ×
        </button>
      </div>

      {/* 현재 Column의 Task 목록 */}
      <div className="task-list">
        <SortableContext
          items={tasks.map((task) => task.id)}
        >
          {tasks.map((task) => (
            <TaskCard
              key={task.id}
              task={task}

              // Task 삭제 및 제목 변경 요청 전달
              onDelete={() => onDeleteTask(id, task.id)}
              onRename={(newTitle) => onRenameTask(id, task.id, newTitle)}

              // Task 클릭 시 상세 정보 Modal 열기
              onOpen={() => onOpenTaskDetail(task, id)}
            />
          ))}
        </SortableContext>
      </div>

      {/* 새로운 Task 추가 입력 영역 */}
      <form className="add-task-form" onSubmit={handleAddTask}>
        <input
          type="text"
          placeholder="Enter task title..."
          value={taskTitle}
          onChange={(event) =>
            setTaskTitle(event.target.value)
          }
        />

        <button type="submit">
          + Add Task
        </button>
      </form>
    </div>
  );
}

export default BoardColumn;