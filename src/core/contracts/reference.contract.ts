import type { ContainerSpec, UldSpec } from './container.contract';
import type { TransportMode } from './freight.contract';

export type IncotermGroup = 'any-mode' | 'sea-only';
export type PartyResponsibility = 'seller' | 'buyer' | 'shared';

export interface IncotermRule {
  code: string;
  name: string;
  group: IncotermGroup;
  riskTransferPoint: string;
  costTransferPoint: string;
  exportCustoms: PartyResponsibility;
  mainCarriage: PartyResponsibility;
  insurance: 'seller-min' | 'seller-all' | 'optional-buyer';
  importCustoms: PartyResponsibility;
  summaryVi: string;
  bestForVi: string;
}

export interface PortLocation {
  code: string;
  name: string;
  country: string;
  region: string;
  mode: TransportMode;
  hubType: string;
  notes: string;
}

export type ShipmentDirection = 'export' | 'import';

export interface ChecklistItem {
  id: string;
  mode: TransportMode;
  direction: ShipmentDirection;
  stage: string;
  title: string;
  owner: string;
  critical: boolean;
  description: string;
}

export interface IReferenceRepository {
  getContainers(): ContainerSpec[];
  getUlds(): UldSpec[];
  getIncoterms(): IncotermRule[];
  getPorts(mode?: TransportMode): PortLocation[];
  getChecklists(mode: TransportMode, direction: ShipmentDirection): ChecklistItem[];
}
