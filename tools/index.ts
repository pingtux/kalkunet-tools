import type { ToolModule, ToolCategory } from "./types";
import { meta as subnetMeta } from "./subnet-ipv4-calculator/meta";
import { Tool as SubnetTool } from "./subnet-ipv4-calculator/Tool";
import { meta as anonMeta } from "./log-config-anonymizer/meta";
import { Tool as AnonTool } from "./log-config-anonymizer/Tool";
import { meta as bankMeta } from "./pdf-bank-statement-to-excel/meta";
import { Tool as BankTool } from "./pdf-bank-statement-to-excel/Tool";
import { meta as feeMeta } from "./payment-fee-margin-calculator/meta";
import { Tool as FeeTool } from "./payment-fee-margin-calculator/Tool";
import { meta as fireMeta } from "./fire-retirement-calculator/meta";
import { Tool as FireTool } from "./fire-retirement-calculator/Tool";
import { meta as cutMeta } from "./cut-list-2d-optimizer/meta";
import { Tool as CutTool } from "./cut-list-2d-optimizer/Tool";

export const TOOLS: ToolModule[] = [
  { meta: subnetMeta, Component: SubnetTool },
  { meta: anonMeta, Component: AnonTool },
  { meta: bankMeta, Component: BankTool },
  { meta: feeMeta, Component: FeeTool },
  { meta: fireMeta, Component: FireTool },
  { meta: cutMeta, Component: CutTool },
];

export const CATEGORY_LABELS: Record<ToolCategory, { en: string; id: string }> = {
  image: { en: "Image", id: "Gambar" },
  pdf: { en: "PDF & Docs", id: "PDF & Dokumen" },
  finance: { en: "Finance", id: "Keuangan" },
  network: { en: "Network", id: "Jaringan" },
  developer: { en: "Developer & Privacy", id: "Developer & Privasi" },
  productivity: { en: "Productivity", id: "Produktivitas" },
};
