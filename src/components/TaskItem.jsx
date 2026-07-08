import { useState } from "react";

export default function TaskItem({ task, onToggle, onDelete, onEdit }) {
  const [isEditing, setIsEditing] = useState(false);
  const [editValue, setEditValue] = useState(task.title);

  function startEdit() {
    setEditValue(task.title);
    setIsEditing(true);
  }

  function cancelEdit() {
    setIsEditing(false);
    setEditValue(task.title);
  }

  async function saveEdit() {
    const trimmed = editValue.trim();
    if (!trimmed) return;
    if (trimmed !== task.title) {
      await onEdit(task._id, trimmed);
    }
    setIsEditing(false);
  }

  function handleKeyDown(e) {
    if (e.key === "Enter") saveEdit();
    if (e.key === "Escape") cancelEdit();
  }

  return (
    <li className={`task-item ${task.completed ? "completed" : ""}`}>
      <label className="task-checkbox">
        <input
          type="checkbox"
          checked={task.completed}
          onChange={() => onToggle(task._id, !task.completed)}
        />
      </label>

      {isEditing ? (
        <input
          className="task-edit-input"
          type="text"
          value={editValue}
          autoFocus
          onChange={(e) => setEditValue(e.target.value)}
          onBlur={saveEdit}
          onKeyDown={handleKeyDown}
        />
      ) : (
        <span className="task-title" onDoubleClick={startEdit}>
          {task.title}
        </span>
      )}

      <div className="task-actions">
        {!isEditing && (
          <button className="edit-btn" onClick={startEdit} aria-label="Edit task">
            ✏️
          </button>
        )}
        <button
          className="delete-btn"
          onClick={() => onDelete(task._id)}
          aria-label="Delete task"
        >
          🗑️
        </button>
      </div>
    </li>
  );
}
