// Polyfill structuredClone for Node environments that don't have it
if (typeof global.structuredClone === "undefined") {
  global.structuredClone = (val: any) => JSON.parse(JSON.stringify(val));
}


import "fake-indexeddb/auto";
import { TodoEngine } from "./todoEngine";

describe("TodoEngine", () => {
  let engine: TodoEngine;

  beforeAll(async () => {
    engine = new TodoEngine({ dbName: "test_todos" });
    await engine.init();
  });

  it("adds a todo", async () => {
    const todo = await engine.add("Write tests");
    expect(todo.id).toBeDefined();
    expect(todo.text).toBe("Write tests");
  });

  it("updates a todo", async () => {
    const todo = await engine.add("Old name");
    await engine.update(todo.id!, "New name");
    const updated = await engine.get(todo.id!);
    expect(updated?.text).toBe("New name");
  });

  it("marks a todo as complete", async () => {
    const todo = await engine.add("Complete me");
    await engine.complete(todo.id!, true);
    const updated = await engine.get(todo.id!);
    expect(updated?.done).toBe(true);
  });

  it("lists all todos", async () => {
    const todos = await engine.listAll();
    expect(Array.isArray(todos)).toBe(true);
  });
});
