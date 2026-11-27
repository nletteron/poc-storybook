export const htmlTemplateDistant = document.createElement("template");
htmlTemplateDistant.innerHTML = /*html*/ `
<div class="ft-captcha">
  <h2 class="sr-only">Vérification de sécurité</h2>

  <div class="sr-only" aria-hidden="true">
    <label for="ft-captcha-hn">
      Pour continuer, recopier le texte dans le champ ci-dessous CAPTCHA captcha humain (champ à destination des robots)
    </label>
    <input id="ft-captcha-hn" type="text" pattern="[a-zA-Z0-9]*" placeholder="Recopiez le texte" required tabindex="-1" />
  </div>

  <div id="ft-captcha-content">
    <h3 class="ft-captcha-title">Cochez la case "Je ne suis pas un robot" pour continuer</h3>
    <div class="form-check with-checked-bg mb-0">
      <input type="checkbox" id="ft-captcha-answer" class="form-check-input" required />
      <label for="ft-captcha-answer" class="form-check-label">Je ne suis pas un robot</label>
    </div>
    <div role="status"></div>
    <div role="alert"></div>
  </div>
</div>`;

export const htmlTemplate = document.createElement("template");
htmlTemplate.innerHTML = /*html*/ `
<div class="ft-captcha">
  <h2 class="sr-only">Vérification de sécurité</h2>
  <div class="ft-captcha-left">
    <p class="ft-captcha-operation with-line-through"><span id="ft-captcha-generated"></span></p>
    <div class="sr-only" aria-hidden="true">
      <label for="ft-captcha-hn">
        Pour continuer, recopier le texte dans le champ ci-dessous CAPTCHA captcha humain (champ à destination des robots)
      </label>
      <input id="ft-captcha-hn" type="text" pattern="[a-zA-Z0-9]*" placeholder="Recopiez le texte" required tabindex="-1" />
    </div>
    <div id="ft-captcha-group" class="form-group">
      <label for="ft-captcha-answer" id="ft-captcha-label" class="form-label"></label>
      <div class="input-group">
        <input id="ft-captcha-answer" type="text" class="form-control" pattern="[a-zA-Z0-9]*" required />
        <div class="input-group-append">
          <button type="button" class="btn btn-primary" id="ft-captcha-validate">
            Valider
            <span class="sr-only">
              &nbsp;le test de sécurité (si vous avez des difficultés, vous pouvez écouter ou changer le test avec les boutons ci-dessous)
            </span>
          </button>
        </div>
      </div>
      <div class="help-block" role="status" id="ft-captcha-status"></div>
    </div>
  </div>
  <div class="ft-captcha-right">
    <div class="ft-captcha-helpers">
      <button type="button" class="btn btn-secondary mb-2" id="ft-captcha-audio">
        <span aria-hidden="true" class="icon icon-sound-on"></span>
        <span class="btn-content">Écouter<span class="sr-only">&nbsp;le test de sécurité</span></span>
      </button>
      <button type="button" class="btn btn-secondary" id="ft-captcha-init">
        <span aria-hidden="true" class="icon icon-reload"></span>
        <span class="btn-content">Changer<span class="sr-only">&nbsp;(mettre à jour le test de sécurité)</span></span>
      </button>
    </div>
  </div>
</div>`;
