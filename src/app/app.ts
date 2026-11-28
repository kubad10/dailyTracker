import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';

interface Task {
  id: number;
  title: string;
  completed: boolean;
}

interface Habit {
  id: number;
  title: string;
  completed: boolean;
}

interface DayData {
  tasks: Task[];
  habits: Habit[];
}

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App implements OnInit {

  selectedDate = this.getToday();
  today = this.getToday();

  newTask = '';
  newHabit = '';

  // Edytowanie zadań
  editingTaskId: number | null = null;
  editingTaskTitle = '';

  // Edytowanie nawyków
  editingHabitId: number | null = null;
  editingHabitTitle = '';

  darkMode = true;

  days: Record<string, DayData> = {};

  ngOnInit(): void {
    const saved = localStorage.getItem('daily-tracker');

    if (saved) {
      try {
        this.days = JSON.parse(saved);
      } catch {
        this.days = {};
      }
    }

    const savedTheme = localStorage.getItem('daily-tracker-theme');

    if (savedTheme !== null) {
      this.darkMode = savedTheme === 'dark';
    }

    this.ensureDay();
  }

  getToday(): string {
    const date = new Date();

    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');

    return `${year}-${month}-${day}`;
  }

  toggleTheme(): void {
    this.darkMode = !this.darkMode;

    localStorage.setItem(
      'daily-tracker-theme',
      this.darkMode ? 'dark' : 'light'
    );
  }

  ensureDay(): void {
    if (!this.days[this.selectedDate]) {
      this.days[this.selectedDate] = {
        tasks: [],
        habits: [
          { id: 1, title: 'Wake up early', completed: false },
          { id: 2, title: 'Drink water', completed: false },
          { id: 3, title: 'Workout', completed: false },
          { id: 4, title: 'Read a book', completed: false }
        ]
      };

      this.save();
    }
  }

  get currentDay(): DayData {
    this.ensureDay();
    return this.days[this.selectedDate];
  }

  save(): void {
    localStorage.setItem(
      'daily-tracker',
      JSON.stringify(this.days)
    );
  }

  loadDay(): void {
    if (!this.selectedDate) return;

    this.cancelTaskEdit();
    this.cancelHabitEdit();

    this.ensureDay();
  }

  goToToday(): void {
    this.selectedDate = this.today;
    this.loadDay();
  }

  get isToday(): boolean {
    return this.selectedDate === this.today;
  }

  // ZADANIA

  addTask(): void {
    const title = this.newTask.trim();

    if (!title) return;

    this.currentDay.tasks.push({
      id: Date.now(),
      title,
      completed: false
    });

    this.newTask = '';
    this.save();
  }

  toggleTask(task: Task): void {
    task.completed = !task.completed;
    this.save();
  }

  deleteTask(id: number): void {
    this.currentDay.tasks =
      this.currentDay.tasks.filter(task => task.id !== id);

    if (this.editingTaskId === id) {
      this.cancelTaskEdit();
    }

    this.save();
  }

  editTask(task: Task): void {
    this.cancelHabitEdit();

    this.editingTaskId = task.id;
    this.editingTaskTitle = task.title;
  }

  saveTaskEdit(task: Task): void {
    const title = this.editingTaskTitle.trim();

    if (!title) return;

    task.title = title;

    this.cancelTaskEdit();
    this.save();
  }

  cancelTaskEdit(): void {
    this.editingTaskId = null;
    this.editingTaskTitle = '';
  }

  // NAWYKI

  addHabit(): void {
    const title = this.newHabit.trim();

    if (!title) return;

    this.currentDay.habits.push({
      id: Date.now(),
      title,
      completed: false
    });

    this.newHabit = '';
    this.save();
  }

  toggleHabit(habit: Habit): void {
    habit.completed = !habit.completed;
    this.save();
  }

  deleteHabit(id: number): void {
    this.currentDay.habits =
      this.currentDay.habits.filter(habit => habit.id !== id);

    if (this.editingHabitId === id) {
      this.cancelHabitEdit();
    }

    this.save();
  }

  editHabit(habit: Habit): void {
    this.cancelTaskEdit();

    this.editingHabitId = habit.id;
    this.editingHabitTitle = habit.title;
  }

  saveHabitEdit(habit: Habit): void {
    const title = this.editingHabitTitle.trim();

    if (!title) return;

    habit.title = title;

    this.cancelHabitEdit();
    this.save();
  }

  cancelHabitEdit(): void {
    this.editingHabitId = null;
    this.editingHabitTitle = '';
  }

  // STATYSTYKI

  get completedTasks(): number {
    return this.currentDay.tasks.filter(t => t.completed).length;
  }

  get completedHabits(): number {
    return this.currentDay.habits.filter(h => h.completed).length;
  }

  get totalItems(): number {
    return this.currentDay.tasks.length +
           this.currentDay.habits.length;
  }

  get completedItems(): number {
    return this.completedTasks + this.completedHabits;
  }

  get progress(): number {
    if (this.totalItems === 0) return 0;

    return Math.round(
      (this.completedItems / this.totalItems) * 100
    );
  }

  // HISTORIA

  get history(): { date: string; progress: number }[] {
    return Object.entries(this.days)
      .map(([date, data]) => {
        const total = data.tasks.length + data.habits.length;

        const completed =
          data.tasks.filter(t => t.completed).length +
          data.habits.filter(h => h.completed).length;

        return {
          date,
          progress: total === 0
            ? 0
            : Math.round((completed / total) * 100)
        };
      })
      .sort((a, b) => b.date.localeCompare(a.date));
  }

  loadHistoryDate(date: string): void {
    this.selectedDate = date;
    this.loadDay();
  }
}