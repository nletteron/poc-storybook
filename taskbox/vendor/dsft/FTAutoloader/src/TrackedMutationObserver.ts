export default class TrackedMutationObserver extends MutationObserver {
  /* Toutes les instances créées */
  static instances: TrackedMutationObserver[] = [];

  constructor(callback: MutationCallback) {
    super(callback);
  }

  override observe(target: Node, options?: MutationObserverInit) {
    super.observe(target, options);
    TrackedMutationObserver.instances.push(this);
  }

  override disconnect() {
    super.disconnect();
    TrackedMutationObserver.instances = TrackedMutationObserver.instances.filter((instance) => instance !== this);
  }

  /** Retourne toutes les instances */
  static getAllInstances(): TrackedMutationObserver[] {
    return this.instances;
  }

  /** Déconnecte toutes les instances */
  static disconnectAllInstances() {
    const currentInstances = this.instances;
    currentInstances.forEach((instance) => instance.disconnect());
  }
}
