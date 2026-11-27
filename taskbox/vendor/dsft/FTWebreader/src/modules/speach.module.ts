import { getVisibleTextNodes, getReadableElements, getReadableTableText, getVisibleTables, shouldRejectNode } from "./filter/filter";

const SYNTH: SpeechSynthesis = globalThis.speechSynthesis;

const SELECTION_HIGHLIGHT_STYLES = {
  background: "rgba(215, 215, 189, 0.3)",
  border: "2px solid rgba(73, 71, 65, 0.6)",
  borderRadius: "4px",
  padding: "2px 4px",
  margin: "0",
} as const;

type Sentence = {
  text: string;
  start: number;
  end: number;
};

let speechRate = 1;

let fullTextToRead = "";
let sentences: Sentence[] = [];
let currentSentence = 0;
let sentenceStart = 0;

let nodeOffsets: { node: Text; start: number; end: number }[] = [];

// Stocke les limites de chaque bloc (index de la première phrase du bloc suivant)
let blockBoundaries: { startSentence: number; endSentence: number; isTable: boolean }[] = [];

let isCancelled = false;
let shouldStop = false;

let selectionSpan: HTMLSpanElement | null = null;
let isReadingSelection = false;
let isPausedByUser = false;
let textSelectedByUser = false;

document.addEventListener("selectionchange", () => {
  const selection = window.getSelection();
  const selectedText = selection?.toString().trim() || "";

  if (SYNTH.speaking && selectedText.length < 50 && !/\s/.test(selectedText)) {
    return;
  }

  if (SYNTH.paused && selectedText) {
    textSelectedByUser = true;
  } else if (!selectedText) {
    textSelectedByUser = false;
  }
});

function cancelSpeech() {
  isCancelled = true;
  shouldStop = true;
  SYNTH.cancel();
}

function cleanupSelectionSpan() {
  if (selectionSpan && selectionSpan.parentNode) {
    const parent = selectionSpan.parentNode;
    while (selectionSpan.firstChild) {
      parent.insertBefore(selectionSpan.firstChild, selectionSpan);
    }
    parent.removeChild(selectionSpan);
    selectionSpan = null;
  }
}

function stopReading() {
  cancelSpeech();
  cleanupSelectionSpan();
  isReadingSelection = false;
  globalThis.getSelection()?.removeAllRanges();
  setTimeout(() => globalThis.getSelection()?.removeAllRanges(), 10);
}

function startReading() {
  if (SYNTH.paused && textSelectedByUser) {
    const selection = globalThis.getSelection();
    if (selection && selection.toString().trim()) {
      cancelSpeech();
      textSelectedByUser = false;
      readSelectedText(selection.toString());
      return;
    }
  }

  if (SYNTH.paused || SYNTH.speaking) {
    shouldStop = false;
    textSelectedByUser = false;
    SYNTH.resume();
  } else {
    const selection = getSelection();
    if (selection) readSelectedText(selection);
    else readAllPage();
  }
}

function pauseReading() {
  isPausedByUser = true;
  if (!SYNTH.paused) SYNTH.pause();
}

function resumeReading() {
  isPausedByUser = false;
  if (SYNTH.paused) SYNTH.resume();
}

function getReadingState() {
  return {
    speaking: SYNTH.speaking,
    paused: SYNTH.paused || isPausedByUser,
    playingChunks: !isReadingSelection && sentences.length > 0,
    readingSelection: isReadingSelection,
  };
}

function changeRate(rate: number) {
  speechRate = rate;

  if (SYNTH.speaking && !SYNTH.paused) {
    cancelSpeech();
    readSentence();
  }
}

function changeSentence(order: "previous" | "next") {
  if (SYNTH.speaking || SYNTH.paused) {
    cancelSpeech();

    // Trouver le bloc actuel
    const currentBlockIndex = blockBoundaries.findIndex((b) => currentSentence >= b.startSentence && currentSentence < b.endSentence);
    const currentBlock = blockBoundaries[currentBlockIndex];

    if (order === "next") {
      // Sauter au début du bloc suivant
      if (currentBlock) {
        currentSentence = currentBlock.endSentence;
      } else {
        currentSentence++;
      }
    } else {
      // Si on n'est pas au début du bloc courant, revenir au début du bloc courant
      if (currentBlock && currentSentence > currentBlock.startSentence) {
        currentSentence = currentBlock.startSentence;
      } else {
        // Sinon, aller au début du bloc précédent
        const prevBlock = currentBlockIndex > 0 ? blockBoundaries[currentBlockIndex - 1] : undefined;
        if (prevBlock) {
          currentSentence = prevBlock.startSentence;
        } else {
          currentSentence = 0;
        }
      }
    }

    currentSentence = Math.max(0, Math.min(currentSentence, sentences.length - 1));

    readSentence();
  }
}

function buildSentences(text: string): Sentence[] {
  const result: Sentence[] = [];
  const regex = /[^.!?]+[.!?]+[\])'"`’”]*|.+/g;

  let match: RegExpExecArray | null;

  while ((match = regex.exec(text)) !== null) {
    result.push({
      text: match[0], // ← remove trim
      start: match.index,
      end: match.index + match[0].length,
    });
  }

  return result;
}

function getTableHeaders(table: HTMLTableElement): string[] {
  const headers: string[] = [];
  const rows = Array.from(table.querySelectorAll("tr"));
  const headerRow = table.querySelector("thead tr") || rows[0];
  const headerCells = headerRow?.querySelectorAll("th") || [];

  headerCells.forEach((th) => {
    headers.push(th.textContent?.trim().replace(/\s+/g, " ") || "");
  });

  return headers;
}

function appendTableText(table: HTMLTableElement) {
  const rows = Array.from(table.querySelectorAll("tr"));
  if (rows.length === 0) return;

  const headers = getTableHeaders(table);
  const headerRow = table.querySelector("thead tr") || rows[0];
  const hasHeaders = headers.length > 0 && headerRow?.querySelectorAll("th").length > 0;

  fullTextToRead += " Tableau.";

  for (const row of rows) {
    // Sauter la ligne d'en-tête
    if (row === headerRow && hasHeaders) continue;

    const cells = row.querySelectorAll("td, th");
    cells.forEach((cell, index) => {
      // Trouver le premier nœud texte dans la cellule
      const textNode = findFirstTextNode(cell);
      if (!textNode || !textNode.textContent?.trim()) return;

      // Ajouter le préfixe d'en-tête
      if (hasHeaders && headers[index]) {
        fullTextToRead += " " + headers[index] + ":";
      }

      // Ajouter le texte de la cellule avec référence au nœud DOM
      const start = fullTextToRead.length;
      fullTextToRead += " " + textNode.textContent.trim();
      const end = fullTextToRead.length;

      nodeOffsets.push({ node: textNode, start, end });

      // Virgule entre les cellules, point en fin de ligne
      if (index < cells.length - 1) {
        fullTextToRead += ",";
      }
    });

    fullTextToRead += ".";
  }
}

function findFirstTextNode(element: Node): Text | null {
  if (element.nodeType === Node.TEXT_NODE && element.textContent?.trim()) {
    return element as Text;
  }
  for (const child of element.childNodes) {
    const found = findFirstTextNode(child);
    if (found) return found;
  }
  return null;
}

function readAllPage() {
  const main = document.querySelector("main");
  if (!main) return;

  // Collecter tous les éléments lisibles ET les tableaux, triés par ordre DOM
  const readableElements = getReadableElements(main);
  const tables = getVisibleTables(main);

  // Fusionner et trier par position dans le DOM
  const allItems: { type: "element" | "table"; el: HTMLElement }[] = [
    ...readableElements.map((el) => ({ type: "element" as const, el })),
    ...tables.map((el) => ({ type: "table" as const, el: el as HTMLElement })),
  ];

  // Trier par ordre d'apparition dans le DOM
  allItems.sort((a, b) => {
    const pos = a.el.compareDocumentPosition(b.el);
    if (pos & Node.DOCUMENT_POSITION_FOLLOWING) return -1;
    if (pos & Node.DOCUMENT_POSITION_PRECEDING) return 1;
    return 0;
  });

  if (allItems.length === 0) return;

  fullTextToRead = "";
  nodeOffsets = [];
  blockBoundaries = [];

  for (const item of allItems) {
    // Compter les phrases avant ce bloc
    const blockStartCharIndex = fullTextToRead.length;

    if (item.type === "table") {
      appendTableText(item.el as HTMLTableElement);
    } else {
      const textNodes = getVisibleTextNodes(item.el);

      for (const node of textNodes) {
        if (node.textContent) {
          const start = fullTextToRead.length;
          fullTextToRead += " " + node.textContent;
          const end = fullTextToRead.length;

          nodeOffsets.push({ node, start, end });
        }
      }

      if (fullTextToRead.length > 0 && !/[.!?]$/.test(fullTextToRead.trim())) {
        fullTextToRead += ".";
      }
    }

    // Enregistrer les bornes du bloc (sera rempli après buildSentences)
    blockBoundaries.push({
      startSentence: -1,
      endSentence: -1,
      isTable: item.type === "table",
    });
    // Stocker temporairement les indices de caractères pour résolution ultérieure
    (blockBoundaries[blockBoundaries.length - 1] as any)._charStart = blockStartCharIndex;
    (blockBoundaries[blockBoundaries.length - 1] as any)._charEnd = fullTextToRead.length;
  }

  sentences = buildSentences(fullTextToRead);

  // Résoudre les limites de blocs en indices de phrases
  for (const block of blockBoundaries) {
    const charStart = (block as any)._charStart as number;
    const charEnd = (block as any)._charEnd as number;
    block.startSentence = sentences.findIndex((s) => s.end > charStart);
    if (block.startSentence === -1) block.startSentence = sentences.length;
    const lastIdx = sentences.findIndex((s) => s.start >= charEnd);
    block.endSentence = lastIdx === -1 ? sentences.length : lastIdx;
    delete (block as any)._charStart;
    delete (block as any)._charEnd;
  }

  currentSentence = 0;

  readSentence();
}

function readSentence() {
  if (currentSentence >= sentences.length) {
    cleanupSelectionSpan();
    isReadingSelection = false;
    globalThis.dispatchEvent(new CustomEvent("ft-webreader-speech-ended"));
    return;
  }

  isCancelled = false;
  shouldStop = false;

  const sentence = sentences[currentSentence];
  sentenceStart = sentence.start;

  const utter = new SpeechSynthesisUtterance(sentence.text);

  utter.lang = "fr-FR";
  utter.pitch = 1;
  utter.rate = speechRate;

  utter.onboundary = handleSpeechBoundary;
  utter.onend = handleSpeechEnd;

  SYNTH.speak(utter);
}

function readSelectedText(selection: string) {
  if (SYNTH.speaking && !SYNTH.paused) cancelSpeech();
  shouldStop = false;

  const sel = globalThis.getSelection();
  if (!sel || sel.rangeCount === 0) return;

  const range = sel.getRangeAt(0);
  if (range.collapsed) return;

  cleanupSelectionSpan();
  wrapSelectionWithHighlight(range);

  prepareTextForReading(selectionSpan!);

  isReadingSelection = true;
  readSentence();
}

function wrapSelectionWithHighlight(range: Range): void {
  const wrapper = document.createElement("div");

  wrapper.dataset["ftReader"] = "selection";

  Object.entries(SELECTION_HIGHLIGHT_STYLES).forEach(([property, value]) => {
    const cssProperty = property.replace(/[A-Z]/g, (match) => `-${match.toLowerCase()}`);
    wrapper.style.setProperty(cssProperty, value, "important");
  });

  const fragment = range.extractContents();
  wrapper.appendChild(fragment);

  range.insertNode(wrapper);

  selectionSpan = wrapper;
}

function prepareTextForReading(container: HTMLElement): void {
  const textNodes = getAllTextNodes(container);

  fullTextToRead = "";
  nodeOffsets = [];

  for (const node of textNodes) {
    if (node.textContent) {
      const start = fullTextToRead.length;
      fullTextToRead += node.textContent;

      nodeOffsets.push({
        node,
        start,
        end: fullTextToRead.length,
      });
    }
  }

  sentences = buildSentences(fullTextToRead);
  currentSentence = 0;
}

function handleSpeechBoundary(event: SpeechSynthesisEvent) {
  if (isCancelled) return;

  if (event.name === "word" && typeof event.charIndex === "number") {
    const absIndex = sentenceStart + event.charIndex;

    const offsetData = nodeOffsets.find(({ start, end }) => absIndex >= start && absIndex < end);

    if (!offsetData) return;

    const { node, start } = offsetData;

    const localIndex = absIndex - start;
    const nodeText = node.textContent || "";

    let wordStart = localIndex;
    while (wordStart > 0 && !/\s/.test(nodeText[wordStart - 1])) wordStart--;

    let wordEnd = localIndex;
    while (wordEnd < nodeText.length && !/\s/.test(nodeText[wordEnd])) wordEnd++;

    const range = document.createRange();
    range.setStart(node, wordStart);
    range.setEnd(node, wordEnd);

    const sel = globalThis.getSelection();
    sel?.removeAllRanges();
    sel?.addRange(range);
  }
}

function handleSpeechEnd() {
  if (isCancelled || shouldStop) {
    cleanupSelectionSpan();
    isReadingSelection = false;
    return;
  }

  currentSentence++;
  readSentence();
}

function getAllTextNodes(node: Node): Text[] {
  let nodes: Text[] = [];

  if (node.nodeType === Node.TEXT_NODE) {
    nodes.push(node as Text);
  } else {
    for (const child of node.childNodes) {
      nodes = nodes.concat(getAllTextNodes(child));
    }
  }

  return nodes;
}

function getSelection(): string | null {
  const selection = globalThis.getSelection();
  if (!selection || selection.rangeCount === 0) return null;

  const selectedText = selection.toString().trim();
  return selectedText || null;
}

export const speachModule = {
  startReading,
  stopReading,
  pauseReading,
  resumeReading,
  changeSentence,
  changeRate,
  getReadingState,
};
