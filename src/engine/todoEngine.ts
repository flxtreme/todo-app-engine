import { openDB, IDBPDatabase } from "idb";

/** Todo item structure */
export interface Todo {
  id?: number;
  text: string;
  done?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

/** Configuration options for the TodoEngine */
export interface TodoEngineConfig {
  dbName?: string;
  storeName?: string;
}

/**
 * TodoEngine
 * -------------------------
 * Lightweight, type-safe CRUD engine for managing todos using IndexedDB.
 */
export class TodoEngine {
  private db?: IDBPDatabase;
  private config: Required<TodoEngineConfig>;

  constructor(config: TodoEngineConfig = {}) {
    this.config = {
      dbName: config.dbName ?? "todo_db",
      storeName: config.storeName ?? "todos",
    };
  }

  /** Initialize database and object store */
  async init(): Promise<void> {
    this.db = await openDB(this.config.dbName, 1, {
      upgrade(db) {
        if (!db.objectStoreNames.contains("todos")) {
          db.createObjectStore("todos", { keyPath: "id", autoIncrement: true });
        }
      },
    });
  }

  /** Get active transaction store */
  private get store() {
    if (!this.db) throw new Error("Database not initialized — call `init()` first.");
    return this.db.transaction(this.config.storeName, "readwrite").objectStore(this.config.storeName);
  }

  /** Add a new todo */
  async add(text: string): Promise<Todo> {
    if (!text.trim()) throw new Error("Text cannot be empty");
    const newTodo: Todo = {
      text: text.trim(),
      done: false,
      createdAt: new Date().toString(),
      updatedAt: new Date().toString(),
    };
    const id = await this.store.add(newTodo);
    return { ...newTodo, id: id as number };
  }

  /** Update todo text */
  async update(id: number, text: string): Promise<void> {
    const todo = await this.get(id);
    if (!todo) throw new Error("Todo not found");
    const updated: Todo = { ...todo, text, updatedAt: new Date().toISOString() };
    await this.store.put(updated);
  }

  /** Mark todo complete/incomplete */
  async complete(id: number, done: boolean = true): Promise<void> {
    const todo = await this.get(id);
    if (!todo) throw new Error("Todo not found");
    const updated: Todo = { ...todo, done, updatedAt: new Date().toISOString() };
    await this.store.put(updated);
  }

  /** Delete todo by ID */
  async delete(id: number): Promise<void> {
    await this.store.delete(id);
  }

  /** List all todos */
  async listAll(): Promise<Todo[]> {
    const tx = this.db!.transaction(this.config.storeName, "readonly");
    const todos = await tx.store.getAll();
    return todos as Todo[];
  }

  /** Get todo by ID */
  async get(id: number): Promise<Todo | undefined> {
    const todo = await this.db!.get(this.config.storeName, id);
    return todo as Todo | undefined;
  }

  /** Clear all todos */
  async clear(): Promise<void> {
    await this.store.clear();
  }
}
