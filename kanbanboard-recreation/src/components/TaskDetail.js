import { useState } from "react";

function TaskDetail({ task, onClose, onSave }) {

  // --- Task 상세 정보 관리 ---
  // 전달받은 Task 데이터를 초기값으로 사용
  const [detail, setDetail] = useState({
    title: task.title || "",
    description: task.description || "",
    priority: task.priority || "medium",
    dueDate: task.dueDate || "",
    progress: task.progress || 0
  });

  // --- 입력값 변경 처리 ---
  const handleChange = (event) => {
    // 입력 요소의 name과 value 추출
    const { name, value } = event.target;

    // 변경된 항목만 업데이트하고 나머지는 기존 값 유지
    setDetail((prevDetail) => ({
      ...prevDetail,
      // 진행률은 숫자로 변환하여 저장
      [name]: name === "progress" ? Number(value) : value
    }));
  };

  // --- 화면 렌더링 ---
  return (
    // Modal 배경 영역
    <div className="modal-overlay">

      {/* Task 상세 정보 Modal */}
      <div className="task-detail">

        {/* Modal 제목 및 닫기 버튼 */}
        <div className="task-detail-header">
          <h2>Task Details</h2>

          <button type="button" onClick={onClose}>
            ×
          </button>
        </div>

        {/* Task 제목 */}
        <div className="detail-field">
          <label>Title</label>
          <input
            type="text"
            name="title"
            value={detail.title}
            onChange={handleChange}
          />
        </div>

        {/* Task 설명 */}
        <div className="detail-field">
          <label>Description</label>
          <textarea
            name="description"
            value={detail.description}
            onChange={handleChange}
            rows={4}
          />
        </div>

        {/* Task 우선순위 */}
        <div className="detail-field">
          <label>Priority</label>
          <select
            name="priority"
            value={detail.priority}
            onChange={handleChange}
          >
            <option value="high">High</option>
            <option value="medium">Medium</option>
            <option value="low">Low</option>
          </select>
        </div>

        {/* Task 마감일 */}
        <div className="detail-field">
          <label>Due Date</label>
          <input
            type="date"
            name="dueDate"
            value={detail.dueDate}
            onChange={handleChange}
          />
        </div>

        {/* Task 진행률 */}
        <div className="detail-field">
          <label>Progress: {detail.progress}%</label>
          <input
            type="range"
            name="progress"
            min="0"
            max="100"
            value={detail.progress}
            onChange={handleChange}
          />
        </div>

        {/* 수정 내용 저장 및 취소 버튼 */}
        <div className="task-detail-buttons">
          <button
            type="button"
            onClick={() => onSave(detail)}
          >
            Save
          </button>

          <button
            type="button"
            onClick={onClose}
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}

export default TaskDetail;