import catalogData from "@/data/catalog.json";
import acentuacionBaseData from "@/data/modules/acentuacion-base.json";
import diptongosHiatosData from "@/data/modules/diptongos-hiatos.json";
import grafiasDudosasData from "@/data/modules/grafias-dudosas.json";
import interrogativosExclamativosData from "@/data/modules/interrogativos-exclamativos.json";
import type {
  ChallengeItem,
  SaberId,
  SaberModuleCatalog,
} from "@/types/pedagogy";

export const SABER_CATALOG: SaberModuleCatalog[] =
  catalogData as SaberModuleCatalog[];

const CHALLENGES_BY_MODULE: Partial<Record<SaberId, ChallengeItem[]>> = {
  "acentuacion-base": acentuacionBaseData as ChallengeItem[],
  "interrogativos-exclamativos":
    interrogativosExclamativosData as ChallengeItem[],
  "diptongos-hiatos": diptongosHiatosData as ChallengeItem[],
  "grafias-dudosas": grafiasDudosasData as ChallengeItem[],
};

export function getModuleCatalogItem(
  moduleId: SaberId
): SaberModuleCatalog | undefined {
  return SABER_CATALOG.find((item) => item.id === moduleId);
}

export function getChallengesForModule(moduleId: SaberId): ChallengeItem[] {
  return CHALLENGES_BY_MODULE[moduleId] ?? [];
}

export function getChallengeById(
  moduleId: SaberId,
  challengeId: string
): ChallengeItem | undefined {
  return getChallengesForModule(moduleId).find((c) => c.id === challengeId);
}
