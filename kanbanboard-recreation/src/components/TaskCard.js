import { useState } from "react";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";

function TaskCard({ task, onDelete, onRename, onOpen })
{
  // Task 제목 수정 모드 여부
  const [isEditing, setIsEditing] = useState(false);

  // 현재 수정 중인 Task 제목
  const [editedTitle, setEditedTitle] = useState(task.title);

  const
  {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging
  } = useSortable({
    id: task.id,
    data: {
      type: "Task",
      task
    }
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1
  };

  // --- Task 제목 변경 ---

  const handleRename = (event) => {
    // form 제출 시 페이지 새로고침 방지
    event.preventDefault();

    // 부모 TaskCard의 클릭 이벤트로 전파되는 것을 방지
    event.stopPropagation();

    // 입력값 앞뒤 공백 제거
    const newTitle = editedTitle.trim();

    // 제목이 비어 있으면 기존 제목으로 복원
    if (newTitle.length === 0)
    {
      setEditedTitle(task.title);
      setIsEditing(false);
      return;
    }

    // 부모 컴포넌트에 제목 변경 요청
    onRename(newTitle);

    // 수정 모드 종료
    setIsEditing(false);
  }

  // --- 화면 렌더링 ---
  return (
    // Task 카드 클릭 시 상세 정보 Modal 열기
    <div
      ref={setNodeRef}
      className="task-card"
      onClick={onOpen}
      style={style}
      {...attributes}
      {...listeners}
    >

      {isEditing ? (
        // 제목 수정 모드
        <form onSubmit={handleRename}>
          <input
            type="text"
            value={editedTitle}
            onChange={(event) => setEditedTitle(event.target.value)}
            autoFocus
          />

          {/* 제목 수정 완료 */}
          <button
            type="submit"
            onClick={(event) => event.stopPropagation()}
          >
            Save
          </button>

          {/* 제목 수정 취소 */}
          <button
            type="button"
            onClick={(event) => {
              event.stopPropagation();
              setEditedTitle(task.title);
              setIsEditing(false);
            }}
          >
            Cancel
          </button>
        </form>
      ) : (
        // 일반 모드: 제목 클릭 시 수정 모드로 전환
        <span
          onClick={(event) => {
            // 부모 카드의 Modal 열기 이벤트 방지
            event.stopPropagation();

            setEditedTitle(task.title);
            setIsEditing(true);
          }}
          title="Click to rename"
        >
          {task.title}
        </span>
      )}

      {/* Task 삭제 버튼 */}
      <button
        className="delete-task-button"
        onClick={(event) => {
          // 부모 카드의 Modal 열기 이벤트 방지
          event.stopPropagation();

          onDelete();
        }}
        title="Delete task"
      >
        ×
      </button>
    </div>
  );
}

export default TaskCard;