// Types internes au composant qui ne seront pas exposés dans le paquet de types
export interface FTCaptchaValidationMessage {
  valid: string;
  notSameTxt: string;
  notSameCalcul: string;
  botSuspicion: string;
}

export interface FTCaptchaModeTexts {
  text: FTCaptchaInputTexts;
  calcul: FTCaptchaInputTexts;
}

interface FTCaptchaInputTexts {
  label: string;
  placeholder: string;
}
