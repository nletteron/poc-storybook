// Types internes au composant qui ne seront pas exposés dans le paquet de types
import {
  FTHeaderGenericConfig,
  FTHeaderGenericLogo,
  FTHeaderGenericLogoAgent,
  FTHeaderGenericMenuCustom,
  FTHeaderGenericMenuLink,
  FTHeaderGenericMenuSubnav,
} from "./ft-header";

/**
 * Type pour définir le style du header
 * - "web": Style standard pour un site web public
 * - "agent": Style pour une application interne
 */
export type FTHeaderType = "web" | "agent";
export type FTHeaderMenuModel = (FTHeaderMenuLinkModel | FTHeaderMenuSubnavModel | FTHeaderMenuCustomModel)[] | undefined;

export class FTHeaderLogoModel implements FTHeaderGenericLogoAgent {
  href: string;
  marianne: boolean;
  title: string;
  src: string;
  width: string;
  height: string;
  isApplication?: boolean;
  description?: string;

  constructor(logo: FTHeaderGenericLogo | FTHeaderGenericLogoAgent, type: FTHeaderType) {
    this.href = logo.href;
    this.marianne = type === "web" ? logo.marianne : false;
    this.title = logo.title;
    this.src = logo.src;
    this.width = logo.width;
    this.height = logo.height;
    this.isApplication = "isApplication" in logo ? logo.isApplication : false;
    this.description = "description" in logo ? logo.description : "";
  }
}

export class FTHeaderMenuLinkModel implements FTHeaderGenericMenuLink {
  content: string;
  current: boolean;
  href: string;

  constructor(link: FTHeaderGenericMenuLink) {
    this.content = link.content;
    this.href = link.href;
    this.current = "current" in link ? link.current! : false;
  }
}

export class FTHeaderMenuSubnavModel implements FTHeaderGenericMenuSubnav {
  content: string;
  current: boolean;
  items: FTHeaderMenuLinkModel[];

  constructor(subnav: FTHeaderGenericMenuSubnav) {
    this.content = subnav.content;
    this.current = "current" in subnav ? subnav.current! : false;
    this.items = subnav.items.map((link) => new FTHeaderMenuLinkModel(link));
  }
}

export class FTHeaderMenuCustomModel implements FTHeaderGenericMenuCustom {
  content: string;

  constructor(custom: FTHeaderGenericMenuCustom) {
    this.content = custom.content;
  }
}

export class FTHeaderConfigModel implements FTHeaderGenericConfig {
  logo: FTHeaderLogoModel;
  menu?: FTHeaderMenuModel;

  constructor(config: FTHeaderGenericConfig, type: FTHeaderType) {
    this.logo = new FTHeaderLogoModel(config.logo, type);
    this.menu = config.menu?.map((link) => {
      if ("items" in link) {
        return new FTHeaderMenuSubnavModel(link);
      } else if ("href" in link) {
        return new FTHeaderMenuLinkModel(link);
      } else {
        return new FTHeaderMenuCustomModel(link);
      }
    });
  }
}
