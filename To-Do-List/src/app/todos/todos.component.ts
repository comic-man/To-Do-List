import { Component, OnInit } from '@angular/core';
import { Todo } from './todo';

const storageKey = 'to-do-list:tasks';

@Component({
  selector: 'app-todos',
  templateUrl: './todos.component.html',
  styleUrls: ['./todos.component.css']
})
export class TodosComponent implements OnInit {
  todos: Todo[] = [];
  inputTodo = '';
  storageUnavailable = false;
  private nextId = 1;

  ngOnInit(): void {
    try {
      const stored = localStorage.getItem(storageKey);
      const items: unknown = stored === null ? [] : JSON.parse(stored);
      if (Array.isArray(items)) {
        const ids = new Set<number>();
        this.todos = items.filter((item): item is Todo => {
          if (!item || !Number.isSafeInteger(item.id) || item.id < 1 ||
              typeof item.content !== 'string' || typeof item.completed !== 'boolean' ||
              ids.has(item.id)) {
            return false;
          }
          ids.add(item.id);
          return true;
        });
        this.nextId = this.todos.reduce((id, todo) => Math.max(id, todo.id + 1), 1);
      }
    } catch {
      // A blocked storage API or unreadable saved list should not prevent using the app.
    }
  }

  toggleDone(id: number): void {
    const todo = this.todos.find(item => item.id === id);
    if (todo) {
      todo.completed = !todo.completed;
      this.saveTodos();
    }
  }

  deleteTodo(id: number): void {
    this.todos = this.todos.filter(todo => todo.id !== id);
    this.saveTodos();
  }

  addTodo(): void {
    const content = this.inputTodo.trim();
    if (!content) return;

    this.todos.push({ id: this.nextId++, content, completed: false });
    this.inputTodo = '';
    this.saveTodos();
  }

  trackTodo(_index: number, todo: Todo): number {
    return todo.id;
  }

  private saveTodos(): void {
    try {
      localStorage.setItem(storageKey, JSON.stringify(this.todos));
      this.storageUnavailable = false;
    } catch {
      this.storageUnavailable = true;
    }
  }
}
