import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';

import { TodosComponent } from './todos.component';

describe('TodosComponent', () => {
  let component: TodosComponent;
  let fixture: ComponentFixture<TodosComponent>;
  let previousTasks: string | null;

  beforeEach(async () => {
    previousTasks = localStorage.getItem('to-do-list:tasks');
    localStorage.removeItem('to-do-list:tasks');
    await TestBed.configureTestingModule({
      declarations: [TodosComponent],
      imports: [FormsModule]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(TodosComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  afterEach(() => {
    if (previousTasks === null) {
      localStorage.removeItem('to-do-list:tasks');
    } else {
      localStorage.setItem('to-do-list:tasks', previousTasks);
    }
  });

  it('rejects whitespace-only tasks', () => {
    component.inputTodo = '   ';
    component.addTodo();
    expect(component.todos.length).toBe(0);
  });

  it('restores trimmed tasks, completion and removals using stable IDs', () => {
    component.inputTodo = 'Remove me';
    component.addTodo();
    component.inputTodo = ' Keep me ';
    component.addTodo();
    const [removed, kept] = component.todos;

    component.deleteTodo(removed.id);
    component.toggleDone(kept.id);

    const reloaded = TestBed.createComponent(TodosComponent);
    reloaded.detectChanges();
    expect(reloaded.componentInstance.todos).toEqual([
      { id: kept.id, content: 'Keep me', completed: true }
    ]);
  });
});
