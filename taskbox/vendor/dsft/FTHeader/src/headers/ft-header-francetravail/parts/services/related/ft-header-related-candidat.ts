import { FTElementWithoutShadowRoot } from "@dsft/ft-element/ft-element-without-shadowroot";

export default class FTHeaderRelatedCandidat extends FTElementWithoutShadowRoot {
  // ***** INTERFACE HTMLElement *****
  protected _initContent(): void {
    const $template = document.createElement("template");
    $template.innerHTML = /*html*/ `<div class="related-container advice-container">
  <div class="advice-block">
    <div class="block-header flex-column-list">
      <h2 class="title section-title"><span aria-hidden="true" class="icon icon-bulb"></span><span>France Travail vous accompagne</span></h2>
      <p class="subtitle mb-0">Trouvez les informations et les services utiles à votre retour à l'emploi.</p>
    </div>
    <div id="related-services-candidat" class="body flex-column-list">
      <section class="group flex-column-list">
        <h3 class="title">Vos allocations et aides</h3>
        <ul class="advice-list flex-column-list mb-0">
          <li><a href="%JAHIA%aCyDm" class="text-link">Droits et démarches</a></li>
          <li><a href="https://monallocation.francetravail.fr/" class="text-link">Comprendre le calcul de mon allocation</a></li>
        </ul>
      </section>
      <section class="group flex-column-list">
        <h3 class="title">Votre recherche d’emploi</h3>
        <ul class="advice-list flex-column-list mb-0">
          <li>
            <a href="%JAHIA%HgNha#preparer-candidature" class="text-link">Préparer sa candidature</a>
          </li>
          <li><a href="%JAHIA%HgNha#trouver-un-emploi" class="text-link">Trouver un emploi</a></li>
          <li>
            <a href="%JAHIA%HgNha#souvrir-a-linternational" class="text-link">S’ouvrir à l’international</a>
          </li>
          <li>
            <a href="%JAHIA%HgNha#creation-entreprise" class="text-link">Création ou reprise d’entreprise</a>
          </li>
        </ul>
      </section>
      <section class="group flex-column-list">
        <h3 class="title">Votre projet de formation</h3>
        <ul class="advice-list flex-column-list mb-0">
          <li>
            <a href="%JAHIA%xuxXh#choisir-un-metier" class="text-link">Choisir un métier</a>
          </li>
          <li><a href="%JAHIA%xuxXh#se-former" class="text-link">Se former</a></li>
        </ul>
      </section>
    </div>
  </div>
</div>`;
    this.appendChild($template.content.cloneNode(true));
  }
}

if (!globalThis.customElements.get("ft-header-related-candidat"))
  globalThis.customElements.define("ft-header-related-candidat", FTHeaderRelatedCandidat);
