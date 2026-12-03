import type {
  ILithiumDgChecker,
  LithiumDgInput,
  LithiumDgResult,
  LithiumUnCode,
} from '../contracts/operations.contract';

const UN_META: Record<
  LithiumUnCode,
  {
    unNumber: LithiumDgResult['unNumber'];
    pi: string;
    isLithiumIon: boolean;
    isStandalone: boolean;
  }
> = {
  UN3480: { unNumber: 'UN3480', pi: 'PI 965', isLithiumIon: true, isStandalone: true },
  'UN3481-PI966': { unNumber: 'UN3481', pi: 'PI 966', isLithiumIon: true, isStandalone: false },
  'UN3481-PI967': { unNumber: 'UN3481', pi: 'PI 967', isLithiumIon: true, isStandalone: false },
  UN3090: { unNumber: 'UN3090', pi: 'PI 968', isLithiumIon: false, isStandalone: true },
  'UN3091-PI969': { unNumber: 'UN3091', pi: 'PI 969', isLithiumIon: false, isStandalone: false },
  'UN3091-PI970': { unNumber: 'UN3091', pi: 'PI 970', isLithiumIon: false, isStandalone: false },
};

/**
 * Evaluates IATA DGR (PI 965-970) and Sea IMDG (SP 188 / Class 9) rules for Lithium batteries.
 */
export class LithiumDgService implements ILithiumDgChecker {
  evaluate(input: LithiumDgInput): LithiumDgResult {
    const meta = UN_META[input.unCode];
    const whBatt = Math.max(0, input.wattHoursPerBattery ?? 0);
    const whCell = Math.max(0, input.wattHoursPerCell ?? 0);
    const gBatt = Math.max(0, input.lithiumGramsPerBattery ?? 0);
    const gCell = Math.max(0, input.lithiumGramsPerCell ?? 0);
    const netPkgKg = Math.max(0, input.netBatteryWeightPerPkgKg || 0);

    const withinSmallThreshold = meta.isLithiumIon
      ? whBatt <= 100 && whCell <= 20
      : gBatt <= 2 && gCell <= 1;

    if (input.mode === 'sea') {
      const isSp188 = withinSmallThreshold;
      const advisories = [
        isSp188
          ? 'Đáp ứng điều kiện miễn trừ IMDG Special Provision 188 (SP 188): Không cần khai báo DGD đầy đủ nhưng phải đóng gói chống đoản mạch.'
          : 'Vượt ngưỡng SP 188 — Phải khai báo hàng nguy hiểm đường biển Class 9 (IMDG Dangerous Goods Declaration) & xin chấp thuận hãng tàu trước khi cấp cont.',
        'Luôn chuẩn bị MSDS (16 mục) và UN38.3 Test Summary theo yêu cầu của hãng tàu/cảng.',
      ];

      return {
        unNumber: meta.unNumber,
        packingInstruction: isSp188 ? 'IMDG SP 188' : 'IMDG Class 9 (P903)',
        section: isSp188
          ? 'IMDG SP 188 (Miễn trừ đường biển)'
          : 'IMDG Class 9 (Hàng nguy hiểm đường biển)',
        airPassengerAllowed: false,
        airCargoOnly: false,
        requiresDgd: !isSp188,
        maxNetWeightPerPkgKg: isSp188 ? 30 : null,
        requiredLabels: isSp188
          ? [`Lithium Battery Mark (${meta.unNumber})`]
          : ['Nhãn Class 9A (Lithium Battery)', `UN Number ${meta.unNumber}`],
        requiredDocuments: isSp188
          ? ['MSDS (16 mục)', 'UN38.3 Test Summary', 'Thư cam kết đóng gói SP 188']
          : ['IMDG Dangerous Goods Declaration (DGD)', 'MSDS (16 mục)', 'UN38.3 Test Summary', 'Container Packing Certificate'],
        advisories,
      };
    }

    // Air Freight (IATA DGR)
    const advisories: string[] = [];
    if (meta.isStandalone) {
      advisories.push(
        `Pin rời (${meta.unNumber} - ${meta.pi}) BỊ CẤM trên máy bay chở khách (PAX) — Chỉ được phép vận chuyển bằng máy bay chở hàng (Cargo Aircraft Only - CAO).`,
      );
    }
    if (input.unCode === 'UN3480') {
      advisories.push('Pin Li-ion rời (UN3480) bắt buộc mức sạc (State of Charge - SoC) ≤ 30% khi lên máy bay.');
    }

    if (withinSmallThreshold) {
      // Check Section II weight limits for Air
      const maxSec2Kg = meta.isStandalone ? (meta.isLithiumIon ? 10 : 2.5) : 5;
      const fitsSectionII = !meta.isStandalone && netPkgKg <= maxSec2Kg;

      if (fitsSectionII) {
        return {
          unNumber: meta.unNumber,
          packingInstruction: meta.pi,
          section: 'Section II (Miễn trừ một phần)',
          airPassengerAllowed: true,
          airCargoOnly: false,
          requiresDgd: false,
          maxNetWeightPerPkgKg: maxSec2Kg,
          requiredLabels: [`Lithium Battery Mark (${meta.unNumber})`],
          requiredDocuments: ['MSDS (16 mục)', 'UN38.3 Test Summary', 'Non-DG / Section II Statement trên AWB'],
          advisories: [
            ...advisories,
            `Đạt chuẩn ${meta.pi} Section II (≤ ${maxSec2Kg} kg pin/kiện). Đi được máy bay chở khách (PAX) và không cần DGD.`,
          ],
        };
      }

      // Standalone UN3480/UN3090 small batteries -> Section IB (if <= 10kg Li-ion / <= 2.5kg Li-metal) or IA
      if (meta.isStandalone && netPkgKg <= maxSec2Kg) {
        return {
          unNumber: meta.unNumber,
          packingInstruction: meta.pi,
          section: 'Section IB',
          airPassengerAllowed: false,
          airCargoOnly: true,
          requiresDgd: true,
          maxNetWeightPerPkgKg: maxSec2Kg,
          requiredLabels: [
            'Nhãn Class 9A (Lithium Battery)',
            `Lithium Battery Mark (${meta.unNumber})`,
            'Nhãn Cargo Aircraft Only (CAO)',
          ],
          requiredDocuments: [
            'Shipper’s Declaration for Dangerous Goods (DGD)',
            'MSDS (16 mục)',
            'UN38.3 Test Summary',
          ],
          advisories: [
            ...advisories,
            `Thuộc ${meta.pi} Section IB (tối đa ${maxSec2Kg} kg/kiện). Bắt buộc khai DGD và dán đủ cả nhãn Class 9A + Lithium Battery Mark + CAO.`,
          ],
        };
      }
    }

    // Section IA (Full Class 9 DG)
    const maxSecIaKg = meta.isStandalone ? 35 : 35;
    return {
      unNumber: meta.unNumber,
      packingInstruction: meta.pi,
      section: 'Section IA (Class 9 Full DG)',
      airPassengerAllowed: !meta.isStandalone && netPkgKg <= 5,
      airCargoOnly: meta.isStandalone || netPkgKg > 5,
      requiresDgd: true,
      maxNetWeightPerPkgKg: maxSecIaKg,
      requiredLabels: [
        'Nhãn Class 9A (Lithium Battery)',
        meta.isStandalone || netPkgKg > 5 ? 'Nhãn Cargo Aircraft Only (CAO)' : 'Nhãn PAX / CAO theo khối lượng',
      ],
      requiredDocuments: [
        'Shipper’s Declaration for Dangerous Goods (DGD)',
        'MSDS (16 mục)',
        'UN38.3 Test Summary',
        'Thùng đạt chuẩn UN Specification Packaging (PG II)',
      ],
      advisories: [
        ...advisories,
        'Vượt ngưỡng Section II/IB — Thuộc hàng nguy hiểm đầy đủ Section IA: Bắt buộc đóng thùng đạt chuẩn UN (Packing Group II) và làm DGD.',
      ],
    };
  }
}
