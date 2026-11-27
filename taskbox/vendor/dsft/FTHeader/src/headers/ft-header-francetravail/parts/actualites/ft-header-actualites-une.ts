// Ce webco est utilisé pour le mode Desktop et pour le mode Mobile
// Il n'est pas intégré dans le même parent dans les deux cas et nécessite donc un webcomposant à part entière

import { FTElementWithoutShadowRoot } from "@dsft/ft-element/ft-element-without-shadowroot";
import { FTHeaderNewsModel } from "../../data/data";
import { ftHeaderUtils } from "../../ft-header-francetravail-utils";

export class FTHeaderActualitesUne extends FTElementWithoutShadowRoot {
  // Références HTML
  $newsList!: HTMLUListElement;

  // Variables internes
  #news: FTHeaderNewsModel[] = [];
  /** Nombre de news maximum à afficher dans la liste */
  readonly #newsLimit = 3;
  readonly #apiNewsCandidat = "https://api%FT_SUFFIXE_URL%/json/za-hpc-d2ia";
  readonly #apiNewsPro = "https://api%FT_SUFFIXE_URL%/json/za-hpe";

  // ***** INTERFACE HTMLElement *****
  protected _initContent(): void {
    const $template = document.createElement("template");
    $template.innerHTML = /*html*/ `<div class="article-container flex-column-list">
  <div class="article-section flex-column-list">
    <h3 class="title section-title"><span aria-hidden="true" class="icon icon-pin"></span><span>Actualités à la Une</span></h3>
    <ul id="news-list" class="list-unstyled article-list flex-column-list mb-0"></ul>
  </div>
  <p class="mb-0"><a class="access-link" href="https://www%FT_SUFFIXE_URL%/actualites/">Voir toutes les actualités</a></p>
</div>`;
    this.appendChild($template.content.cloneNode(true));
  }

  protected _initHTMLRefs(): void {
    this.$newsList = this.querySelector("#news-list") as HTMLUListElement;
  }

  protected _init(): void {
    this._initNews();
  }

  // ***** FONCTIONS PRIVEES *****
  /** Récupère les news via l'API dédiée */
  private async _getNews() {
    const espace = ftHeaderUtils.getEspace();
    const url = espace === "candidat" ? this.#apiNewsCandidat : this.#apiNewsPro;
    try {
      const response = await fetch(url);
      if (!response.ok) {
        throw new Error(`Response status: ${response.status}`);
      }
      const json = await response.json();
      const newsList = espace === "candidat" ? json.sectionALaUne.listeALaUne : json.Shortnews;
      this.#news = (newsList.slice(0, this.#newsLimit) || []) as FTHeaderNewsModel[];
    } catch (error: any) {
      console.error("FTHeader - ", error.message);
    }
  }

  /** Initialise la liste avec toutes les news */
  private async _initNews() {
    this.$newsList.hidden = true;
    await this._getNews();
    this.$newsList.innerHTML = this._getNewsHTML();
    this.$newsList.removeAttribute("hidden");
  }

  private _getActualitesHTML(): string {
    const lienActualites = ftHeaderUtils.getEspace() === "candidat" ? "actualites" : "employeur";

    return /*html*/ `<div class="article-container flex-column-list">
  <div class="article-section flex-column-list">
    <h3 class="title section-title"><span aria-hidden="true" class="icon icon-pin"></span><span>Actualités à la Une</span></h3>
    <ul id="news-list" class="list-unstyled article-list flex-column-list mb-0"></ul>
  </div>
  <p class="mb-0"><a class="access-link" href="https://www%FT_SUFFIXE_URL%/${lienActualites}/">Voir toutes les actualités</a></p>
</div>`;
  }

  /**
   * Génère le HTML d'une liste de news
   * @returns HTML généré
   */
  private _getNewsHTML(): string {
    let html = "";
    this.#news.forEach((n) => {
      // L'API renvoie parfois une URL complète, parfois une URL relative
      const newsUrl = n.url.includes("http") ? n.url : `https://www%FT_SUFFIXE_URL%${n.url}`;
      html += `
    <li class="item">
      <article class="media has-block-link">
        <img
          loading="lazy"
          class="illustration align-self-center"
          src="${n.image || n.urlImage}"
          alt="${n.imageAlt}"
        />
        <div class="media-body"> 
          <h4 class="title mb-0">
            <a href="${newsUrl}" class="block-link text-link">${n.titre}</a>
          </h4>
          <p class="content mb-0">${n.chapo}</p>
        </div>
      </article>
    </li>`;
    });

    return html;
  }
}

if (!globalThis.customElements.get("ft-header-actualites-une")) globalThis.customElements.define("ft-header-actualites-une", FTHeaderActualitesUne);
