"use client";

import { useState, useRef, useEffect } from "react";
import { Plus, X, Trash2 } from "lucide-react";
import Checkbox from "@/components/ui/Checkbox";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import { useToast } from "@/components/ui/Toast";

interface SubtaskItem {
  id: string;
  title: string;
  completed: boolean;
}

interface SubtaskListProps {
  subtasks: SubtaskItem[];
  onAdd: (title: string) => Promise<{ error?: string }>;
  onToggle: (id: string, completed: boolean) => Promise<{ error?: string }>;
  onDelete: (id: string) => Promise<{ error?: string }>;
  onUpdate: (id: string, title: string) => Promise<{ error?: string }>;
}

export default function SubtaskList({
  subtasks,
  onAdd,
  onToggle,
  onDelete,
  onUpdate,
}: SubtaskListProps) {
  const [newSubtask, setNewSubtask] = useState("");
  const [isAdding, setIsAdding] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [subtaskToDelete, setSubtaskToDelete] = useState<SubtaskItem | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const editInputRef = useRef<HTMLInputElement>(null);
  const { addToast } = useToast();

  useEffect(() => {
    if (isAdding) inputRef.current?.focus();
  }, [isAdding]);

  useEffect(() => {
    if (editingId) editInputRef.current?.focus();
  }, [editingId]);

  const handleAdd = async () => {
    const title = newSubtask.trim();
    const result = await onAdd(title);
    if (result.error) {
      addToast(result.error, "error");
      return;
    }
    setNewSubtask("");
    setIsAdding(false);
  };

  const handleUpdate = async (id: string, title: string) => {
    const result = await onUpdate(id, title.trim());
    if (result.error) {
      addToast(result.error, "error");
      return;
    }
    setEditingId(null);
  };

  const confirmDelete = async () => {
    if (!subtaskToDelete) return;
    const result = await onDelete(subtaskToDelete.id);
    if (result.error) addToast(result.error, "error");
    else setSubtaskToDelete(null);
  };

  const handleToggle = async (id: string, completed: boolean) => {
    const result = await onToggle(id, completed);
    if (result.error) addToast(result.error, "error");
  };

  return (
    <div className="subtask-list">
      {subtasks.map((subtask) => (
        <div key={subtask.id} className="subtask-item">
          <Checkbox
            id={`subtask-${subtask.id}`}
            checked={subtask.completed}
            onChange={(checked) => { void handleToggle(subtask.id, checked); }}
          />
          {editingId === subtask.id ? (
            <input
              ref={editInputRef}
              type="text"
              value={editTitle}
              maxLength={200}
              onChange={(e) => setEditTitle(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") handleUpdate(subtask.id, editTitle);
                if (e.key === "Escape") setEditingId(null);
              }}
              onBlur={() => setEditingId(null)}
              className="subtask-edit-input"
              onFocus={(e) => {
                setEditTitle(e.target.value);
              }}
            />
          ) : (
            <span
              className={`subtask-title ${subtask.completed ? "completed" : ""}`}
              role="button"
              tabIndex={0}
              onKeyDown={(event) => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); setEditingId(subtask.id); setEditTitle(subtask.title); } }}
              onClick={() => {
                setEditingId(subtask.id);
                setEditTitle(subtask.title);
              }}
            >
              {subtask.title}
            </span>
          )}
          <button
            type="button"
            onClick={() => setSubtaskToDelete(subtask)}
            className="subtask-remove"
            aria-label={`Delete subtask: ${subtask.title}`}
          >
            <Trash2 />
          </button>
        </div>
      ))}

      {isAdding ? (
        <div className="subtask-add-form">
          <input
            ref={inputRef}
            type="text"
            value={newSubtask}
            maxLength={200}
            onChange={(e) => setNewSubtask(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") handleAdd();
              if (e.key === "Escape") {
                setIsAdding(false);
                setNewSubtask("");
              }
            }}
            placeholder="Subtask title..."
            className="subtask-add-input"
          />
          <button
            type="button"
            onClick={handleAdd}
            className="subtask-add-confirm"
            aria-label="Add subtask"
          >
            <Plus className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => {
              setIsAdding(false);
              setNewSubtask("");
            }}
            className="subtask-add-cancel"
            aria-label="Cancel adding subtask"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      ) : (
        <button
          onClick={() => setIsAdding(true)}
          type="button"
          className="subtask-add-trigger"
        >
          <Plus className="w-3.5 h-3.5" />
          Add subtask
        </button>
      )}
      <ConfirmDialog
        isOpen={!!subtaskToDelete}
        title="Delete subtask?"
        message={subtaskToDelete ? `“${subtaskToDelete.title}” will be permanently deleted.` : "This subtask will be permanently deleted."}
        confirmLabel="Delete subtask"
        onConfirm={() => { void confirmDelete(); }}
        onCancel={() => setSubtaskToDelete(null)}
      />
    </div>
  );
}
