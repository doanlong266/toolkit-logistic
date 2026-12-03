import type { ContainerSpec, UldSpec } from '../contracts/container.contract';
import type { TransportMode } from '../contracts/freight.contract';
import type {
  ChecklistItem,
  GlossaryCategory,
  GlossaryTerm,
  IncotermRule,
  IReferenceRepository,
  PortLocation,
  ShipmentDirection,
} from '../contracts/reference.contract';
import { CHECKLISTS_DATA } from '../data/checklists.data';
import { CONTAINERS_DATA } from '../data/containers.data';
import { GLOSSARY_DATA } from '../data/glossary.data';
import { INCOTERMS_DATA } from '../data/incoterms.data';
import { PORTS_DATA } from '../data/ports.data';
import { ULDS_DATA } from '../data/ulds.data';

/**
 * Repository implementation encapsulating static logistics reference catalogs.
 */
export class ReferenceService implements IReferenceRepository {
  getContainers(): ContainerSpec[] {
    return CONTAINERS_DATA;
  }

  getUlds(): UldSpec[] {
    return ULDS_DATA;
  }

  getIncoterms(): IncotermRule[] {
    return INCOTERMS_DATA;
  }

  getPorts(mode?: TransportMode): PortLocation[] {
    if (!mode) {
      return PORTS_DATA;
    }
    return PORTS_DATA.filter((p) => p.mode === mode);
  }

  getChecklists(mode: TransportMode, direction: ShipmentDirection): ChecklistItem[] {
    return CHECKLISTS_DATA.filter((item) => item.mode === mode && item.direction === direction);
  }

  getGlossaryTerms(category?: GlossaryCategory): GlossaryTerm[] {
    if (!category) {
      return GLOSSARY_DATA;
    }
    return GLOSSARY_DATA.filter((item) => item.category === category);
  }
}
