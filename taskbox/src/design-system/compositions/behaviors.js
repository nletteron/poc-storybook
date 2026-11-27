// Shared example behavior: fixtures, native events and directive discovery.
// No framework, Storybook or CSS dependency belongs in this layer.
export function prepareComposition(config) {
  const ds = globalThis.DSFT;
  const managers = Object.values(ds).filter(value => value && typeof value === 'object' && typeof value.initAll === 'function');
  const observed = new WeakSet();

  function initDirectives(node) {
    if (!observed.has(node)) {
      observed.add(node);
      managers.forEach(manager => { manager.initAll(node); manager.observeNode(node); });
      new MutationObserver(() => scan(node)).observe(node, { childList: true, subtree: true });
    }
    scan(node);
  }
  function scan(node) {
    for (const element of node.querySelectorAll('*')) {
      if (element.shadowRoot && !observed.has(element.shadowRoot)) initDirectives(element.shadowRoot);
    }
  }
  // Use the already bundled directive modules when components ask the loader for
  // a directive in their Shadow DOM. No CDN scripts are injected in ordinary stories.
  globalThis.ftAutoloader = {
    registerDirective: async () => ds,
    registerFile: async () => ds,
    registerDirectiveInShadowRoot: async (_name, shadow) => { initDirectives(shadow); return ds; },
  };

  if (config.setup === 'element') {
    class PocElement extends ds.FTElement {
      constructor() {
        const template = document.createElement('template');
        template.innerHTML = '<p class="alert alert-info"></p>';
        super(template);
      }
      static get observedAttributes() { return ['label']; }
      _initHTMLRefs() {}
      _initEvents() {}
      _init() {}
      get _cssLoaded() { return true; }
      _attributesActions(_name, _old, value) { this.shadowRoot.querySelector('p').textContent = value; }
    }
    if (!customElements.get('poc-element')) customElements.define('poc-element', PocElement);
  }
  if (config.setup === 'light-element') {
    class PocLightElement extends ds.FTElementWithoutShadowRoot {
      _initContent() { this.innerHTML = '<p class="alert alert-info">Contenu sans Shadow DOM, initialisé par FTElementWithoutShadowRoot.</p>'; }
    }
    if (!customElements.get('poc-light-element')) customElements.define('poc-light-element', PocLightElement);
  }
  if (config.setup === 'directive') {
    class ToggleDirective extends ds.FTDirective {
      constructor(trigger) { super(trigger); this._init(); }
      _init() {
        this.$trigger.addEventListener('click', () => {
          const active = this.$trigger.getAttribute('aria-pressed') !== 'true';
          this.$trigger.setAttribute('aria-pressed', String(active));
          document.getElementById('directive-result').textContent = active ? 'Actif' : 'Inactif';
        });
      }
    }
    class ToggleManager extends ds.FTDirectiveManager {
      constructor() { super('poc-toggle'); }
      init(trigger) { trigger[this.directiveProperty] = new ToggleDirective(trigger); }
    }
    new ToggleManager();
  }

  if (config.setup?.startsWith('captcha-')) {
    // Explicit service fixture; the production implementation remains untouched.
    ds.challenge.get = async () => ({ algorithm: 'SHA-256', challenge: 'storybook-fixture', salt: 'poc', signature: 'demo-only' });
    ds.challenge.run = async captcha => ({ captcha, solution: { number: 0, took: 0 } });
    ds.challenge.post = async () => config.setup === 'captcha-success';
  }


  return { initDirectives };
}

export function connectComposition(root, config, environment, onEvent) {
  const ds = globalThis.DSFT;
  const output = document.getElementById('events');
  const { initDirectives } = environment;
  const controller = new AbortController();
  const demo = root.querySelector('[data-demo]');
  if (config.module === 'FTAutocomplete') {
    demo.searchCallback = async input => {
      if (config.setup === 'Erreur') return ['error'];
      if (config.setup === 'SansResultat') return ['empty'];
      return ['Paris', 'Lyon', 'Lille', 'Bordeaux', 'Nantes', 'Marseille', 'Montpellier']
        .filter(city => city.toLocaleLowerCase().includes(input.toLocaleLowerCase())).map(label => ({ label }));
    };
  }
  if (config.setup === 'utils') {
    const select = document.getElementById('boolean-value');
    const render = () => { document.getElementById('utils-result').textContent = JSON.stringify({
      boolean: ds.checkBoolean(select.value, 'Storybook', 'value', false),
      integer: ds.checkInt('42', 'Storybook', 'value', 0),
      camelCase: ds.toCamelCase('ft-design-system'),
    }, null, 2); };
    select.addEventListener('change', render);
    render();
  }

  root.addEventListener('click', event => {
    const path = event.composedPath();
    const trigger = path.find(node => node instanceof HTMLElement && node.dataset.action);
    const anchor = path.find(node => node instanceof HTMLAnchorElement);
    if (anchor) event.preventDefault();
    if (!trigger) return;
    const action = trigger.dataset.action;
    if (action === 'open') {
      if (typeof demo.show === 'function') demo.show();
      else if (typeof demo.open === 'function') demo.open();
    }
    if (action === 'close') {
      if (typeof demo.hide === 'function') demo.hide();
      else if (typeof demo.close === 'function') demo.close();
    }
    if (action === 'validate') demo.validate();
    if (action === 'add-spinner') {
      const spinner = document.createElement('ft-spinner');
      spinner.setAttribute('label', 'Ajouté dynamiquement');
      document.getElementById('dynamic-components').append(spinner);
      document.getElementById('loader-state').textContent = `Composants connus : ${globalThis.ftAutoloader.knownComponents.size}. Spinner enregistré : ${!!customElements.get('ft-spinner')}.`;
    }
  }, { signal: controller.signal });
  for (const name of config.events) root.addEventListener(name, event => {
    onEvent?.(event);
    let detail;
    try { detail = JSON.stringify(event.detail ?? null, null, 2); } catch { detail = '[objet non sérialisable]'; }
    if (output) output.textContent = `${name}\n${detail}`;
    if (name === 'ft-pagination-page-change') demo.current = event.detail.current;
    if (name === 'ft-tablesort-sort-change') {
      const body = root.querySelector('tbody');
      const rows = [...body.rows];
      const direction = event.detail.direction;
      if (direction !== 'none') rows.sort((a, b) => a.cells[0].textContent.localeCompare(b.cells[0].textContent, 'fr') * (direction === 'ascending' ? 1 : -1));
      body.append(...rows);
    }
  }, { signal: controller.signal });
  initDirectives(document);
  if (config.setup === 'calendar-open') demo.$openBtn.click();

  let ready = Promise.resolve();
  if (config.setup === 'autoloader') {
    delete globalThis.ftAutoloader;
    ready = new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = new URL('dsft/ft-autoloader.js', document.baseURI).href;
      script.onload = () => resolve();
      script.onerror = () => reject(new Error('FTAutoloader failed to load'));
      document.head.append(script);
    });
  }
  return { ready, destroy() { controller.abort(); } };

}
