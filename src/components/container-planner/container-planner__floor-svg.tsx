import { DownloadOutlined } from '@ant-design/icons';
import { Button, Card, message, Segmented, Select, Space, Tag } from 'antd';
import gsap from 'gsap';
import { useEffect, useMemo, useRef, useState } from 'react';
import type { ContainerSpec } from '../../core/contracts/container.contract';
import type { CargoPackage } from '../../core/contracts/freight.contract';
import { useToolkitServices } from '../../core/di/toolkit-context';

export interface ContainerPlannerFloorSvgProps {
  container: ContainerSpec;
  packages: CargoPackage[];
}

const SVG_WIDTH = 1200;
const SVG_HEIGHT = 704;
const FLOOR_X = 139;
const FLOOR_Y = 211;
const FLOOR_MAX_W = 944;
const FLOOR_MAX_H = 376;

export function ContainerPlannerFloorSvg({
  container,
  packages,
}: ContainerPlannerFloorSvgProps) {
  const { unitConverter, floorPacker } = useToolkitServices();
  const [selectedPkgId, setSelectedPkgId] = useState<string>(packages[0]?.id ?? 'custom-pallet');
  const [fillMode, setFillMode] = useState<'max-layer' | 'requested'>('max-layer');
  const svgRef = useRef<SVGSVGElement | null>(null);

  const activePkg = useMemo(() => {
    const found = packages.find((p) => p.id === selectedPkgId) ?? packages[0];
    if (found) return found;
    return {
      id: 'default-pallet',
      label: 'Pallet 1.20 × 1.00 m',
      quantity: 9,
      length: 120,
      width: 100,
      height: 110,
      lengthUnit: 'cm' as const,
      weightPerUnit: 500,
      weightUnit: 'kg' as const,
      stackable: false,
    };
  }, [packages, selectedPkgId]);

  const itemLengthCm = unitConverter.toCentimeters(activePkg.length, activePkg.lengthUnit);
  const itemWidthCm = unitConverter.toCentimeters(activePkg.width, activePkg.lengthUnit);
  const itemHeightCm = unitConverter.toCentimeters(activePkg.height, activePkg.lengthUnit);

  const floorPlan = useMemo(
    () =>
      floorPacker.packFloor(
        container,
        itemLengthCm,
        itemWidthCm,
        itemHeightCm,
        activePkg.stackable,
        fillMode === 'requested' ? activePkg.quantity : undefined,
      ),
    [floorPacker, container, itemLengthCm, itemWidthCm, itemHeightCm, activePkg, fillMode],
  );

  // Scale container proportionally inside the 944 x 376 floor viewport
  const scale = Math.min(
    FLOOR_MAX_W / Math.max(1, container.internalLengthCm),
    FLOOR_MAX_H / Math.max(1, container.internalWidthCm),
  );
  const drawFloorW = container.internalLengthCm * scale;
  const drawFloorH = container.internalWidthCm * scale;
  const drawFloorX = FLOOR_X + (FLOOR_MAX_W - drawFloorW) / 2;
  const drawFloorY = FLOOR_Y + (FLOOR_MAX_H - drawFloorH) / 2;

  const ribStep = 21;
  const ribPositions = useMemo(() => {
    const start = drawFloorX + 16;
    const end = drawFloorX + drawFloorW - 16;
    const list: number[] = [];
    for (let x = start; x <= end; x += ribStep) {
      list.push(x);
    }
    return list;
  }, [drawFloorX, drawFloorW]);

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;

    const ctx = gsap.context(() => {
      const nodes = svg.querySelectorAll('[data-floor-item]');
      if (nodes.length > 0) {
        gsap.fromTo(
          nodes,
          { opacity: 0, scale: 0.92, transformOrigin: 'center center' },
          {
            opacity: 1,
            scale: 1,
            duration: 0.35,
            stagger: 0.025,
            ease: 'power2.out',
            clearProps: 'transform',
          },
        );
      }
    }, svgRef);

    return () => ctx.revert();
  }, [container.code, activePkg.id, fillMode, floorPlan.placedCount]);

  const handleDownloadSvg = () => {
    const svgEl = svgRef.current;
    if (!svgEl) return;
    const serializer = new XMLSerializer();
    const source = serializer.serializeToString(svgEl);
    const blob = new Blob([source], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `LogiKit-VN-FCL-${container.code.replace(/'/g, '')}.svg`;
    link.click();
    URL.revokeObjectURL(url);
    message.success('Đã tải sơ đồ xếp container SVG!');
  };

  const uid = container.code.replace(/[^a-zA-Z0-9]/g, '');

  return (
    <Card
      size="small"
      title="Sơ Đồ Xếp Container 2D (Nhìn Từ Trên Xuống — Tối Ưu Xoay 0° / 90°)"
      extra={
        <Space wrap size={8}>
          <Select
            size="small"
            value={activePkg.id}
            onChange={setSelectedPkgId}
            style={{ width: 220 }}
            options={packages.map((p) => ({
              value: p.id,
              label: `${p.label} (${p.length}×${p.width} ${p.lengthUnit})`,
            }))}
          />
          <Segmented<'max-layer' | 'requested'>
            size="small"
            value={fillMode}
            onChange={setFillMode}
            options={[
              { label: `Đầy 1 lớp (${floorPlan.maxPerLayer})`, value: 'max-layer' },
              { label: `Theo SL (${activePkg.quantity})`, value: 'requested' },
            ]}
          />
          <Button size="small" icon={<DownloadOutlined />} onClick={handleDownloadSvg}>
            Tải SVG
          </Button>
        </Space>
      }
      data-gsap-stagger
    >
      <div style={{ marginBottom: 10, display: 'flex', flexWrap: 'wrap', gap: 8 }}>
        <Tag color="cyan">
          Tối đa 1 lớp: <strong>{floorPlan.maxPerLayer} kiện</strong> ({floorPlan.uprightCount} dọc +{' '}
          {floorPlan.rotatedCount} xoay 90°)
        </Tag>
        <Tag color="blue">
          Xếp chồng theo chiều cao: <strong>{floorPlan.layersFit} lớp</strong> (tối đa{' '}
          {floorPlan.maxPerLayer * floorPlan.layersFit} kiện/cont)
        </Tag>
      </div>

      <div style={{ width: '100%', overflow: 'hidden', borderRadius: 12 }}>
        <svg
          ref={svgRef}
          xmlns="http://www.w3.org/2000/svg"
          viewBox={`0 0 ${SVG_WIDTH} ${SVG_HEIGHT}`}
          role="img"
          aria-labelledby={`fcl-title-${uid}`}
          style={{ width: '100%', height: 'auto', display: 'block' }}
        >
          <title id={`fcl-title-${uid}`}>
            Sơ đồ xếp container {container.code} nhìn từ trên xuống
          </title>
          <defs>
            <linearGradient
              id={`fcl-bg-${uid}`}
              x1="0"
              y1="0"
              x2="1"
              y2="1"
              gradientUnits="objectBoundingBox"
            >
              <stop stopColor="#142f45" />
              <stop offset="1" stopColor="#0e2336" />
            </linearGradient>
            <pattern
              id={`fcl-empty-${uid}`}
              width="12"
              height="12"
              patternUnits="userSpaceOnUse"
            >
              <rect width="12" height="12" fill="#20394d" />
              <path
                d="M-3 3l6 -6M0 12L12 0M9 15l6 -6"
                fill="none"
                stroke="#425f73"
                strokeWidth="1.6"
              />
            </pattern>
          </defs>

          <rect x="0" y="0" width="1200" height="704" rx="20" fill={`url(#fcl-bg-${uid})`} />

          {/* Header */}
          <text
            x="54"
            y="72"
            fontFamily="Momo Trust Display, Momo Trust Sans, Inter, sans-serif"
            fontSize="40"
            fontWeight="700"
            fill="#f3f7fa"
          >
            Sơ đồ xếp container {container.code}
          </text>
          <text
            x="56"
            y="112"
            fontFamily="Momo Trust Sans, Inter, sans-serif"
            fontSize="20"
            fontWeight="400"
            fill="#c0d3df"
          >
            {fillMode === 'max-layer' ? 'Xếp tối ưu một lớp' : `Xếp ${floorPlan.placedCount} kiện`} •
            Đáy mỗi kiện {(itemLengthCm / 100).toFixed(2)} × {(itemWidthCm / 100).toFixed(2)} m
          </text>

          <text
            x="1145"
            y="74"
            textAnchor="end"
            fontFamily="Momo Trust Display, Momo Trust Sans, Inter, sans-serif"
            fontSize="44"
            fontWeight="700"
            fill="#6de2d1"
          >
            {floorPlan.floorUtilizationPct.toFixed(1).replace('.', ',')}%
          </text>
          <text
            x="1145"
            y="107"
            textAnchor="end"
            fontFamily="Momo Trust Sans, Inter, sans-serif"
            fontSize="18"
            fontWeight="400"
            fill="#c0d3df"
          >
            diện tích sàn đã xếp
          </text>

          <path d="M54 136H1146" fill="none" stroke="#355064" strokeWidth="1" />

          {/* Top Length Dimension */}
          <path
            d={`M${drawFloorX} 167v18M${drawFloorX + drawFloorW} 167v18 M${drawFloorX} 176H${drawFloorX + drawFloorW / 2 - 54} M${drawFloorX + drawFloorW / 2 + 54} 176H${drawFloorX + drawFloorW}`}
            fill="none"
            stroke="#809cab"
            strokeWidth="1.4"
            strokeLinecap="round"
          />
          <text
            x={drawFloorX + drawFloorW / 2}
            y="182"
            textAnchor="middle"
            fontFamily="Momo Trust Sans, Inter, sans-serif"
            fontSize="20"
            fontWeight="600"
            fill="#d2e1e9"
          >
            {(container.internalLengthCm / 100).toFixed(2).replace('.', ',')} m
          </text>

          {/* Left Width Dimension */}
          <path
            d={`M${drawFloorX - 55} ${drawFloorY}h18M${drawFloorX - 55} ${drawFloorY + drawFloorH}h18 M${drawFloorX - 46} ${drawFloorY}V${drawFloorY + drawFloorH / 2 - 52} M${drawFloorX - 46} ${drawFloorY + drawFloorH / 2 + 52}V${drawFloorY + drawFloorH}`}
            fill="none"
            stroke="#809cab"
            strokeWidth="1.4"
            strokeLinecap="round"
          />
          <text
            x="0"
            y="0"
            textAnchor="middle"
            fontFamily="Momo Trust Sans, Inter, sans-serif"
            fontSize="20"
            fontWeight="600"
            fill="#d2e1e9"
            transform={`translate(${drawFloorX - 40} ${drawFloorY + drawFloorH / 2}) rotate(-90)`}
          >
            {(container.internalWidthCm / 100).toFixed(2).replace('.', ',')} m
          </text>

          {/* Container Outer Shell */}
          <rect
            x={drawFloorX - 13}
            y={drawFloorY - 13}
            width={drawFloorW + 26}
            height={drawFloorH + 26}
            rx="5"
            fill="#3c5669"
            stroke="#89a0ae"
            strokeWidth="1.5"
          />

          {/* Corrugated Side Ribs */}
          {ribPositions.map((rx) => (
            <path
              key={rx}
              d={`M${rx} ${drawFloorY - 10}l3 6m-3 ${drawFloorH + 8}l3 6`}
              fill="none"
              stroke="#688191"
              strokeWidth="1.6"
              strokeLinecap="round"
            />
          ))}

          {/* Empty Floor Hatched Pattern */}
          <rect
            x={drawFloorX}
            y={drawFloorY}
            width={drawFloorW}
            height={drawFloorH}
            fill={`url(#fcl-empty-${uid})`}
          />

          {/* Placed Packages */}
          {floorPlan.placedItems.map((item) => {
            const px = drawFloorX + item.xCm * scale;
            const py = drawFloorY + item.yCm * scale;
            const pw = item.widthCm * scale;
            const ph = item.heightCm * scale;
            const isUpright = item.rotationDeg === 0;
            const fillColor = isUpright ? '#74d7c8' : '#7db9ee';
            const stripeColor = isUpright ? '#99e5d8' : '#a2cef2';
            const lineColor = isUpright ? '#397f7c' : '#426d95';
            const textColor = isUpright ? '#123e42' : '#163855';
            const labelStr = String(item.index).padStart(2, '0');
            const showLabel = pw > 34 && ph > 30;
            const showStripe = pw > 18 && ph > 18;

            return (
              <g key={item.index} data-floor-item data-rotation={item.rotationDeg}>
                <title>
                  Kiện {labelStr} · {item.rotationDeg}° ({(item.widthCm / 100).toFixed(2)} ×{' '}
                  {(item.heightCm / 100).toFixed(2)} m)
                </title>
                <rect x={px} y={py} width={pw} height={ph} fill={fillColor} />
                <rect
                  x={px + 0.8}
                  y={py + 0.8}
                  width={Math.max(1, pw - 1.6)}
                  height={Math.max(1, ph - 1.6)}
                  rx="1"
                  fill="none"
                  stroke="#163345"
                  strokeWidth="1.8"
                />
                {showStripe &&
                  (isUpright ? (
                    <>
                      <rect
                        x={px + 2}
                        y={py + ph / 2 - 6}
                        width={Math.max(2, pw - 4)}
                        height={12}
                        fill={stripeColor}
                      />
                      <path
                        d={`M${px + 3} ${py + ph / 2}h${Math.max(1, pw - 6)}`}
                        fill="none"
                        stroke={lineColor}
                        strokeWidth="0.8"
                      />
                    </>
                  ) : (
                    <>
                      <rect
                        x={px + pw / 2 - 6}
                        y={py + 2}
                        width={12}
                        height={Math.max(2, ph - 4)}
                        fill={stripeColor}
                      />
                      <path
                        d={`M${px + pw / 2} ${py + 3}v${Math.max(1, ph - 6)}`}
                        fill="none"
                        stroke={lineColor}
                        strokeWidth="0.8"
                      />
                    </>
                  ))}
                {showLabel && (
                  <text
                    x={px + 10}
                    y={py + 26}
                    fontFamily="Momo Trust Sans, Inter, sans-serif"
                    fontSize={pw < 60 || ph < 50 ? 13 : 20}
                    fontWeight="700"
                    fill={textColor}
                  >
                    {labelStr}
                  </text>
                )}
              </g>
            );
          })}

          {/* 4 Corner Castings */}
          {[
            [drawFloorX - 14, drawFloorY - 14],
            [drawFloorX + drawFloorW - 3, drawFloorY - 14],
            [drawFloorX - 14, drawFloorY + drawFloorH - 1],
            [drawFloorX + drawFloorW - 3, drawFloorY + drawFloorH - 1],
          ].map(([cx, cy], idx) => (
            <g key={idx}>
              <rect x={cx} y={cy} width="17" height="15" rx="2" fill="#93a8b3" />
              <rect x={cx + 5} y={cy + 5} width="7" height="5" rx="1" fill="#344e61" />
            </g>
          ))}

          {/* Right Double Doors */}
          <rect
            x={drawFloorX + drawFloorW + 2}
            y={drawFloorY + 8}
            width="9"
            height={drawFloorH / 2 - 11}
            rx="1"
            fill="#bed0d9"
          />
          <rect
            x={drawFloorX + drawFloorW + 2}
            y={drawFloorY + drawFloorH / 2 + 3}
            width="9"
            height={drawFloorH / 2 - 11}
            rx="1"
            fill="#bed0d9"
          />
          <path
            d={`M${drawFloorX + drawFloorW + 15} ${drawFloorY + drawFloorH / 2}h14`}
            fill="none"
            stroke="#91a8b6"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
          <text
            x={drawFloorX + drawFloorW + 34}
            y={drawFloorY + drawFloorH / 2 + 6}
            fontFamily="Momo Trust Sans, Inter, sans-serif"
            fontSize="17"
            fontWeight="600"
            fill="#cfdee7"
          >
            Cửa
          </text>

          {/* Bottom Divider & Legend */}
          <path d="M54 628H1146" fill="none" stroke="#355064" strokeWidth="1" />

          <rect x="57" y="653" width="26" height="22" rx="3" fill="#74d7c8" />
          <path d="M62 664h16" fill="none" stroke="#204c50" strokeWidth="2" strokeLinecap="round" />
          <text
            x="96"
            y="672"
            fontFamily="Momo Trust Sans, Inter, sans-serif"
            fontSize="21"
            fontWeight="600"
            fill="#dce8ef"
          >
            {floorPlan.uprightCount} kiện đặt dọc
          </text>

          <rect x="392" y="653" width="26" height="22" rx="3" fill="#7db9ee" />
          <path d="M405 657v14" fill="none" stroke="#234762" strokeWidth="2" strokeLinecap="round" />
          <text
            x="431"
            y="672"
            fontFamily="Momo Trust Sans, Inter, sans-serif"
            fontSize="21"
            fontWeight="600"
            fill="#dce8ef"
          >
            {floorPlan.rotatedCount} kiện xoay 90°
          </text>

          <rect
            x="781"
            y="653"
            width="26"
            height="22"
            rx="3"
            fill={`url(#fcl-empty-${uid})`}
            stroke="#819bad"
            strokeWidth="1"
          />
          <text
            x="820"
            y="672"
            fontFamily="Momo Trust Sans, Inter, sans-serif"
            fontSize="21"
            fontWeight="600"
            fill="#dce8ef"
          >
            Sàn trống · {floorPlan.emptyFloorPct.toFixed(1).replace('.', ',')}%
          </text>
        </svg>
      </div>
    </Card>
  );
}
