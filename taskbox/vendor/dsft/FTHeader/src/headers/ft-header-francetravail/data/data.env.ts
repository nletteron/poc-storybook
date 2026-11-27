import { AUTRES_LIENS_CANDIDAT } from "./candidat/autres-liens";
import { PLUS_SERVICES_CANDIDAT } from "./candidat/plus-services";
import { SERVICES_CANDIDAT } from "./candidat/services";
import { FTHeaderServicesGlobaux, FTHeaderAutresLiens, FTHeaderServicesConnecte } from "./data";
import { AUTRES_LIENS_PARTICULIER } from "./particulier/autres-liens";
import { AUTRES_LIENS_PRO } from "./pro/autres-liens";
import { PLUS_SERVICES_PRO } from "./pro/plus-services";
import { SERVICES_PRO } from "./pro/services";
import { SERVICES_CONNECTE_PRO } from "./pro/services-connecte";

export const SERVICES: FTHeaderServicesGlobaux = {
  candidat: SERVICES_CANDIDAT,
  pro: SERVICES_PRO,
};

export const SERVICES_CONNECTE: FTHeaderServicesConnecte = {
  pro: SERVICES_CONNECTE_PRO,
};

export const PLUS_SERVICES: FTHeaderServicesGlobaux = {
  candidat: PLUS_SERVICES_CANDIDAT,
  pro: PLUS_SERVICES_PRO,
};

export const AUTRES_LIENS: FTHeaderAutresLiens = {
  candidat: AUTRES_LIENS_CANDIDAT,
  pro: AUTRES_LIENS_PRO,
  particulier: AUTRES_LIENS_PARTICULIER,
};
