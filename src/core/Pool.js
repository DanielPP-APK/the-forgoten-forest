/** Reuses objects instead of creating and destroying them during play. */
export class Pool {
  constructor(create) {
    this.create = create;
    this.free = [];
    this.active = new Set();
  }

  take() {
    const object = this.free.pop() ?? this.create();
    this.active.add(object);
    return object;
  }

  release(object) {
    if (!this.active.delete(object)) return;
    this.free.push(object);
  }
}
