// Central lookup for state detail pages.
import type { StateDetailContent } from "./types";
import { statesData } from "../statesData";

import jammu_kashmir from "./jammu_kashmir";
import ladakh from "./ladakh";
import himachal_pradesh from "./himachal_pradesh";
import punjab from "./punjab";
import haryana from "./haryana";
import delhi from "./delhi";
import uttarakhand from "./uttarakhand";
import uttar_pradesh from "./uttar_pradesh";
import rajasthan from "./rajasthan";
import gujarat from "./gujarat";
import madhya_pradesh from "./madhya_pradesh";
import chhattisgarh from "./chhattisgarh";
import maharashtra from "./maharashtra";
import goa from "./goa";
import karnataka from "./karnataka";
import kerala from "./kerala";
import tamil_nadu from "./tamil_nadu";
import telangana from "./telangana";
import andhra_pradesh from "./andhra_pradesh";
import odisha from "./odisha";
import jharkhand from "./jharkhand";
import bihar from "./bihar";
import west_bengal from "./west_bengal";
import sikkim from "./sikkim";
import assam from "./assam";
import arunachal_pradesh from "./arunachal_pradesh";
import meghalaya from "./meghalaya";
import nagaland from "./nagaland";
import manipur from "./manipur";
import mizoram from "./mizoram";
import tripura from "./tripura";
import chandigarh from "./chandigarh";
import andaman_nicobar_islands from "./andaman_nicobar_islands";
import lakshadweep from "./lakshadweep";
import dadra_nagar_haveli_and_daman_diu from "./dadra_nagar_haveli_and_daman_diu";
import puducherry from "./puducherry";

const registry: Record<string, StateDetailContent> = {
  JK: jammu_kashmir,
  LA: ladakh,
  HP: himachal_pradesh,
  PB: punjab,
  HR: haryana,
  DL: delhi,
  UK: uttarakhand,
  UP: uttar_pradesh,
  RJ: rajasthan,
  GJ: gujarat,
  MP: madhya_pradesh,
  CG: chhattisgarh,
  MH: maharashtra,
  GA: goa,
  KA: karnataka,
  KL: kerala,
  TN: tamil_nadu,
  TS: telangana,
  AP: andhra_pradesh,
  OD: odisha,
  JH: jharkhand,
  BR: bihar,
  WB: west_bengal,
  SK: sikkim,
  AS: assam,
  AR: arunachal_pradesh,
  ML: meghalaya,
  NL: nagaland,
  MN: manipur,
  MZ: mizoram,
  TR: tripura,
  CH: chandigarh,
  AN: andaman_nicobar_islands,
  LD: lakshadweep,
  DN: dadra_nagar_haveli_and_daman_diu,
  PY: puducherry,
};

function makePlaceholder(stateId: string, stateName: string): StateDetailContent {
  return {
    stateId,
    heroTitle: stateName,
    heroSubtitle: `Discover the agricultural heritage of ${stateName}.`,
    sections: []
  };
}

export function getStateDetail(stateId: string): StateDetailContent | null {
  if (registry[stateId]) return registry[stateId];
  const state = statesData.find((s) => s.id === stateId);
  if (!state) return null;
  return makePlaceholder(stateId, state.name);
}
