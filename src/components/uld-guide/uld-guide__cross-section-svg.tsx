import { DownloadOutlined } from '@ant-design/icons';
import { Button, Card, InputNumber, message, Select, Space, Switch, Tag } from 'antd';
import gsap from 'gsap';
import { useEffect, useMemo, useRef, useState } from 'react';
import type { UldSpec } from '../../core/contracts/container.contract';
import type { CargoPackage } from '../../core/contracts/freight.contract';
import { useToolkitServices } from '../../core/di/toolkit-context';

export interface UldGuideCrossSectionSvgProps {
  ulds: UldSpec[];
  selectedUldCode: string;
  onSelectUld: (code: string) => void;
  packages?: CargoPackage[];
}

const SVG_WIDTH = 1200;
const SVG_HEIGHT = 704;
const VIEW_LEFT = 260;
const VIEW_TOP = 184;
const VIEW_MAX_W = 580;
const VIEW_MAX_H = 404;

export function UldGuideCrossSectionSvg({
  ulds,
  selectedUldCode,
  onSelectUld,
  packages = [],
}: UldGuideCrossSectionSvgProps) {
  const { uldPacker, unitConverter } = useToolkitServices();
  const [itemWidthCm, setItemWidthCm] = useState<number>(48);
  const [itemHeightCm, setItemHeightCm] = useState<number>(60);
  const [stackable, setStackable] = useState<boolean>(true);
  const svgRef = useRef<SVGSVGElement | null>(null);

  const uld = useMemo(
    () => ulds.find((u) => u.code === selectedUldCode) ?? ulds[0],
    [ulds, selectedUldCode],
  );

  const result = useMemo(
    () => uldPacker.packCrossSection(uld, itemWidthCm, itemHeightCm, stackable),
    [uldPacker, uld, itemWidthCm, itemHeightCm, stackable],
  );

  const handleApplyPackage = (pkgId: string) => {
    const pkg = packages.find((p) => p.id === pkgId);
    if (!pkg) return;
    setItemWidthCm(Math.round(unitConverter.toCentimeters(pkg.width, pkg.lengthUnit)));
    setItemHeightCm(Math.round(unitConverter.toCentimeters(pkg.height, pkg.lengthUnit)));
    setStackable(pkg.stackable);
  };

  // Proportional scaling into viewport
  const scale = Math.min(
    VIEW_MAX_W / Math.max(1, uld.outerWidthCm),
    VIEW_MAX_H / Math.max(1, uld.outerHeightCm),
  );
  const drawOuterW = uld.outerWidthCm * scale;
  const drawOuterH = uld.outerHeightCm * scale;
  const drawBaseW = uld.baseWidthCm * scale;
  const xLeft = VIEW_LEFT + (VIEW_MAX_W - drawOuterW) / 2;
  const xRight = xLeft + drawOuterW;
  const yTop = VIEW_TOP + (VIEW_MAX_H - drawOuterH) / 2;
  const yBottom = yTop + drawOuterH;
  const xBaseLeft = xRight - drawBaseW;
  const yBevelStart = yBottom - uld.bevelHeightCm * scale;
  const wallPx = 3 * scale;

  const outerPoints = uld.hasBevel
    ? `${xLeft.toFixed(1)},${yTop.toFixed(1)} ${xRight.toFixed(1)},${yTop.toFixed(1)} ${xRight.toFixed(1)},${yBottom.toFixed(1)} ${xBaseLeft.toFixed(1)},${yBottom.toFixed(1)} ${xLeft.toFixed(1)},${yBevelStart.toFixed(1)}`
    : `${xLeft.toFixed(1)},${yTop.toFixed(1)} ${xRight.toFixed(1)},${yTop.toFixed(1)} ${xRight.toFixed(1)},${yBottom.toFixed(1)} ${xLeft.toFixed(1)},${yBottom.toFixed(1)}`;

  const innerPoints = uld.hasBevel
    ? `${(xLeft + wallPx).toFixed(1)},${(yTop + wallPx).toFixed(1)} ${(xRight - wallPx).toFixed(1)},${(yTop + wallPx).toFixed(1)} ${(xRight - wallPx).toFixed(1)},${(yBottom - wallPx).toFixed(1)} ${(xBaseLeft + wallPx * 0.6).toFixed(1)},${(yBottom - wallPx).toFixed(1)} ${(xLeft + wallPx).toFixed(1)},${(yBevelStart - wallPx * 0.4).toFixed(1)}`
    : `${(xLeft + wallPx).toFixed(1)},${(yTop + wallPx).toFixed(1)} ${(xRight - wallPx).toFixed(1)},${(yTop + wallPx).toFixed(1)} ${(xRight - wallPx).toFixed(1)},${(yBottom - wallPx).toFixed(1)} ${(xLeft + wallPx).toFixed(1)},${(yBottom - wallPx).toFixed(1)}`;

  const rivets = useMemo(() => {
    const pts: Array<[number, number]> = [];
    const topCount = 9;
    for (let i = 1; i <= topCount; i++) {
      pts.push([xLeft + (drawOuterW * i) / (topCount + 1), yTop + wallPx / 2]);
    }
    const sideCount = 7;
    for (let i = 1; i <= sideCount; i++) {
      pts.push([xRight - wallPx / 2, yTop + (drawOuterH * i) / (sideCount + 1)]);
    }
    const baseCount = 6;
    for (let i = 1; i <= baseCount; i++) {
      pts.push([xBaseLeft + (drawBaseW * i) / (baseCount + 1), yBottom - wallPx / 2]);
    }
    if (uld.hasBevel) {
      for (let i = 1; i <= 3; i++) {
        const t = i / 4;
        pts.push([
          xBaseLeft + (xLeft - xBaseLeft) * t + wallPx * 0.35,
          yBottom + (yBevelStart - yBottom) * t - wallPx * 0.35,
        ]);
      }
      for (let i = 1; i <= 5; i++) {
        pts.push([xLeft + wallPx / 2, yTop + ((yBevelStart - yTop) * i) / 6]);
      }
    } else {
      for (let i = 1; i <= sideCount; i++) {
        pts.push([xLeft + wallPx / 2, yTop + (drawOuterH * i) / (sideCount + 1)]);
      }
    }
    return pts;
  }, [xLeft, xRight, yTop, yBottom, xBaseLeft, yBevelStart, drawOuterW, drawOuterH, drawBaseW, wallPx, uld.hasBevel]);

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;

    const ctx = gsap.context(() => {
      const nodes = svg.querySelectorAll('[data-uld-item]');
      if (nodes.length > 0) {
        gsap.fromTo(
          nodes,
          { opacity: 0, y: 10 },
          {
            opacity: 1,
            y: 0,
            duration: 0.34,
            stagger: 0.04,
            ease: 'power2.out',
            clearProps: 'transform',
          },
        );
      }
    }, svgRef);

    return () => ctx.revert();
  }, [uld.code, itemWidthCm, itemHeightCm, stackable, result.placedItems.length]);

  const handleDownloadSvg = () => {
    const svgEl = svgRef.current;
    if (!svgEl) return;
    const serializer = new XMLSerializer();
    const source = serializer.serializeToString(svgEl);
    const blob = new Blob([source], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `LogiKit-VN-ULD-${uld.code}.svg`;
    link.click();
    URL.revokeObjectURL(url);
    message.success(`Đã tải sơ đồ mặt cắt ULD ${uld.code}!`);
  };

  const uid = uld.code.replace(/[^a-zA-Z0-9]/g, '');
  const stackTopY = yBottom - wallPx - result.totalStackHeightCm * scale;
  const stackBottomY = yBottom - wallPx;

  return (
    <Card
      size="small"
      title={`Mô Phỏng Mặt Cắt Xếp Hàng ULD: ${uld.code} (${uld.iataCode})`}
      extra={
        <Space wrap size={8}>
          <Select
            size="small"
            value={uld.code}
            onChange={onSelectUld}
            style={{ width: 170 }}
            options={ulds.map((u) => ({ value: u.code, label: `${u.code} (${u.iataCode})` }))}
          />
          {packages.length > 0 && (
            <Select
              size="small"
              placeholder="Lấy KT từ Packing List"
              onChange={handleApplyPackage}
              style={{ width: 175 }}
              options={packages.map((p) => ({ value: p.id, label: p.label }))}
            />
          )}
          <Space size={4}>
            <span style={{ fontSize: 12, color: '#64748b' }}>Rộng:</span>
            <InputNumber
              size="small"
              min={10}
              max={240}
              value={itemWidthCm}
              onChange={(v) => setItemWidthCm(v ?? 48)}
              suffix="cm"
              style={{ width: 88 }}
            />
          </Space>
          <Space size={4}>
            <span style={{ fontSize: 12, color: '#64748b' }}>Cao:</span>
            <InputNumber
              size="small"
              min={10}
              max={240}
              value={itemHeightCm}
              onChange={(v) => setItemHeightCm(v ?? 60)}
              suffix="cm"
              style={{ width: 88 }}
            />
          </Space>
          <Space size={4}>
            <span style={{ fontSize: 12, color: '#64748b' }}>Chồng tầng:</span>
            <Switch size="small" checked={stackable} onChange={setStackable} />
          </Space>
          <Button size="small" icon={<DownloadOutlined />} onClick={handleDownloadSvg}>
            Tải SVG
          </Button>
        </Space>
      }
      data-gsap-stagger
    >
      <div style={{ marginBottom: 10, display: 'flex', flexWrap: 'wrap', gap: 8 }}>
        <Tag color="cyan">
          Xếp được: <strong>{result.placedItems.length} kiện</strong> ({result.layersUsed} tầng)
        </Tag>
        <Tag color="blue">
          Chiều cao xếp: <strong>{result.totalStackHeightCm} / {Math.round(result.usableHeightCm)} cm</strong>
        </Tag>
        {uld.hasBevel && (
          <Tag color="geekblue">Có vách vát đáy theo contour khoang bụng tàu bay</Tag>
        )}
      </div>

      <div style={{ width: '100%', overflow: 'hidden', borderRadius: 12 }}>
        <svg
          ref={svgRef}
          xmlns="http://www.w3.org/2000/svg"
          viewBox={`0 0 ${SVG_WIDTH} ${SVG_HEIGHT}`}
          role="img"
          aria-labelledby={`uld-title-${uid}`}
          style={{ width: '100%', height: 'auto', display: 'block' }}
        >
          <title id={`uld-title-${uid}`}>
            Sơ đồ xếp {uld.type === 'container' ? 'thùng' : 'mâm'} hàng không {uld.code} / {uld.iataCode}
          </title>
          <defs>
            <linearGradient id={`uld-bg-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#142f45" />
              <stop offset="100%" stopColor="#0e2336" />
            </linearGradient>
            <pattern id={`uld-empty-${uid}`} width="12" height="12" patternUnits="userSpaceOnUse">
              <rect x="0" y="0" width="12" height="12" fill="#20394d" />
              <path
                d="M-3 3l6 -6M0 12L12 0M9 15l6 -6"
                stroke="#425f73"
                strokeWidth="1.6"
                fill="none"
              />
            </pattern>
          </defs>

          <rect x="0" y="0" width="1200" height="704" fill={`url(#uld-bg-${uid})`} rx="20" />

          {/* Header */}
          <text
            x="54"
            y="72"
            fontFamily="Momo Trust Display, Momo Trust Sans, Inter, sans-serif"
            fontSize="41"
            fontWeight="700"
            fill="#f3f7fa"
          >
            Sơ đồ xếp {uld.type === 'container' ? 'thùng' : 'mâm'} hàng không
          </text>
          <text
            x="56"
            y="112"
            fontFamily="Momo Trust Sans, Inter, sans-serif"
            fontSize="21"
            fontWeight="400"
            fill="#c0d3df"
          >
            {uld.code} / {uld.iataCode} · Mặt cắt ngang · Mỗi kiện {itemWidthCm} × {itemHeightCm} cm
          </text>

          <text
            x="1145"
            y="74"
            fontFamily="Momo Trust Display, Momo Trust Sans, Inter, sans-serif"
            fontSize="44"
            fontWeight="700"
            fill="#6de2d1"
            textAnchor="end"
          >
            {uld.outerHeightCm.toFixed(1).replace('.', ',')} cm
          </text>
          <text
            x="1145"
            y="107"
            fontFamily="Momo Trust Sans, Inter, sans-serif"
            fontSize="18"
            fontWeight="400"
            fill="#c0d3df"
            textAnchor="end"
          >
            chiều cao ngoài của {uld.type === 'container' ? 'thùng' : 'mâm'}
          </text>

          <line x1="54" y1="136" x2="1146" y2="136" stroke="#355064" strokeWidth="1" />

          {/* Top Outer Width */}
          <line x1={xLeft} y1={yTop - 30} x2={xLeft} y2={yTop - 16} stroke="#829eaf" strokeWidth="1.5" />
          <line x1={xRight} y1={yTop - 30} x2={xRight} y2={yTop - 16} stroke="#829eaf" strokeWidth="1.5" />
          <line
            x1={xLeft}
            y1={yTop - 23}
            x2={(xLeft + xRight) / 2 - 58}
            y2={yTop - 23}
            stroke="#829eaf"
            strokeWidth="1.4"
          />
          <line
            x1={(xLeft + xRight) / 2 + 58}
            y1={yTop - 23}
            x2={xRight}
            y2={yTop - 23}
            stroke="#829eaf"
            strokeWidth="1.4"
          />
          <text
            x={(xLeft + xRight) / 2}
            y={yTop - 17}
            fontFamily="Momo Trust Sans, Inter, sans-serif"
            fontSize="19"
            fontWeight="600"
            fill="#d4e1e9"
            textAnchor="middle"
          >
            {uld.outerWidthCm.toFixed(1).replace('.', ',')} cm
          </text>

          {/* Bottom Base Width */}
          <line x1={xBaseLeft} y1={yBottom + 12} x2={xBaseLeft} y2={yBottom + 26} stroke="#829eaf" strokeWidth="1.5" />
          <line x1={xRight} y1={yBottom + 12} x2={xRight} y2={yBottom + 26} stroke="#829eaf" strokeWidth="1.5" />
          <line
            x1={xBaseLeft}
            y1={yBottom + 19}
            x2={(xBaseLeft + xRight) / 2 - 58}
            y2={yBottom + 19}
            stroke="#829eaf"
            strokeWidth="1.4"
          />
          <line
            x1={(xBaseLeft + xRight) / 2 + 58}
            y1={yBottom + 19}
            x2={xRight}
            y2={yBottom + 19}
            stroke="#829eaf"
            strokeWidth="1.4"
          />
          <text
            x={(xBaseLeft + xRight) / 2}
            y={yBottom + 25}
            fontFamily="Momo Trust Sans, Inter, sans-serif"
            fontSize="19"
            fontWeight="600"
            fill="#d4e1e9"
            textAnchor="middle"
          >
            {uld.baseWidthCm.toFixed(1).replace('.', ',')} cm
          </text>

          {/* ULD Shell & Inner Hatched Cavity */}
          <polygon
            points={outerPoints}
            fill="#5e788b"
            stroke="#9fb5c3"
            strokeWidth="1.3"
            strokeLinejoin="round"
          />
          <polygon
            points={innerPoints}
            fill={`url(#uld-empty-${uid})`}
            stroke="#294558"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />

          {/* Frame Rivets */}
          {rivets.map(([rx, ry], idx) => (
            <circle key={idx} cx={rx} cy={ry} r="1.35" fill="#c1d1d9" />
          ))}

          {/* Placed Cartons */}
          {result.placedItems.map((item) => {
            const px = xLeft + item.xCm * scale;
            const pw = item.widthCm * scale;
            const ph = item.heightCm * scale;
            const py = yBottom - wallPx - (item.bottomCm + item.heightCm) * scale;
            const isBottom = item.layer === 1;
            const fillColor = isBottom ? '#74d7c8' : '#7db9ee';
            const stripeColor = isBottom ? '#99e5d8' : '#a2cef2';
            const lineColor = isBottom ? '#538f8b' : '#517b9c';
            const labelStr = String(item.index).padStart(2, '0');

            return (
              <g key={item.index} data-uld-item>
                <title>
                  Kiện {labelStr}, tầng {item.layer}, cao {item.heightCm} cm
                </title>
                <rect x={px} y={py} width={pw} height={ph} fill={fillColor} />
                <rect
                  x={px + 0.8}
                  y={py + 0.8}
                  width={Math.max(1, pw - 1.6)}
                  height={Math.max(1, ph - 1.6)}
                  fill="none"
                  stroke="#1f4357"
                  strokeWidth="1.8"
                  rx="1"
                />
                {pw > 24 && ph > 36 && (
                  <>
                    <rect x={px + pw / 2 - 7} y={py + 2} width="14" height="18" fill={stripeColor} />
                    <line
                      x1={px + pw / 2}
                      y1={py + 2}
                      x2={px + pw / 2}
                      y2={py + 19}
                      stroke={lineColor}
                      strokeWidth="0.85"
                    />
                    <rect x={px + pw / 2 - 7} y={py + ph - 14} width="14" height="12" fill={stripeColor} />
                  </>
                )}
                {pw > 30 && ph > 30 && (
                  <text
                    x={px + 10}
                    y={py + 30}
                    fontFamily="Momo Trust Sans, Inter, sans-serif"
                    fontSize={pw < 60 ? 15 : 22}
                    fontWeight="700"
                    fill="#163b48"
                  >
                    {labelStr}
                  </text>
                )}
              </g>
            );
          })}

          {/* Slanted Bevel Callout */}
          {uld.hasBevel && (
            <>
              <text
                x="78"
                y={(yBevelStart + yBottom) / 2 - 8}
                fontFamily="Momo Trust Sans, Inter, sans-serif"
                fontSize="22"
                fontWeight="600"
                fill="#dce8ef"
              >
                Vách vát
              </text>
              <path
                d={`M79 ${(yBevelStart + yBottom) / 2 + 4} H${((xLeft + xBaseLeft) / 2).toFixed(1)}`}
                stroke="#8ca9b9"
                strokeWidth="1.5"
                fill="none"
              />
              <circle
                cx={(xLeft + xBaseLeft) / 2}
                cy={(yBevelStart + yBottom) / 2 + 4}
                r="3.2"
                fill="#bad0da"
              />
            </>
          )}

          {/* Stack Height Callout on Right */}
          {result.placedItems.length > 0 && (
            <>
              <line
                x1={xRight + 6}
                y1={stackTopY}
                x2={xRight + 62}
                y2={stackTopY}
                stroke="#a8c1d0"
                strokeWidth="1.2"
                strokeDasharray="4 4"
              />
              <line
                x1={xRight + 6}
                y1={stackBottomY}
                x2={xRight + 62}
                y2={stackBottomY}
                stroke="#a8c1d0"
                strokeWidth="1.2"
                strokeDasharray="4 4"
              />
              <line
                x1={xRight + 54}
                y1={stackTopY}
                x2={xRight + 54}
                y2={stackBottomY}
                stroke="#a8c1d0"
                strokeWidth="1.6"
              />
              <line
                x1={xRight + 48}
                y1={stackTopY}
                x2={xRight + 61}
                y2={stackTopY}
                stroke="#afc6d3"
                strokeWidth="2"
              />
              <line
                x1={xRight + 48}
                y1={stackBottomY}
                x2={xRight + 61}
                y2={stackBottomY}
                stroke="#afc6d3"
                strokeWidth="2"
              />
              <text
                x={xRight + 74}
                y={(stackTopY + stackBottomY) / 2 - 4}
                fontFamily="Momo Trust Display, Momo Trust Sans, Inter, sans-serif"
                fontSize="34"
                fontWeight="700"
                fill="#f3f7fa"
              >
                {result.totalStackHeightCm} cm
              </text>
              <text
                x={xRight + 74}
                y={(stackTopY + stackBottomY) / 2 + 26}
                fontFamily="Momo Trust Sans, Inter, sans-serif"
                fontSize="20"
                fontWeight="400"
                fill="#c0d3df"
              >
                chiều cao xếp
              </text>
            </>
          )}

          {/* Bottom Legend */}
          <line x1="54" y1="628" x2="1146" y2="628" stroke="#355064" strokeWidth="1" />

          <rect x="57" y="653" width="26" height="22" fill="#74d7c8" rx="3" />
          <line x1="70" y1="654" x2="70" y2="661" stroke="#396273" strokeWidth="1.8" />
          <text
            x="96"
            y="672"
            fontFamily="Momo Trust Sans, Inter, sans-serif"
            fontSize="21"
            fontWeight="600"
            fill="#dce8ef"
          >
            Tầng dưới · {result.bottomLayerCount} kiện
          </text>

          <rect x="402" y="653" width="26" height="22" fill="#7db9ee" rx="3" />
          <line x1="415" y1="654" x2="415" y2="661" stroke="#396273" strokeWidth="1.8" />
          <text
            x="441"
            y="672"
            fontFamily="Momo Trust Sans, Inter, sans-serif"
            fontSize="21"
            fontWeight="600"
            fill="#dce8ef"
          >
            Tầng trên · {result.upperLayerCount} kiện
          </text>

          <rect
            x="761"
            y="653"
            width="26"
            height="22"
            fill={`url(#uld-empty-${uid})`}
            rx="3"
            stroke="#819bad"
          />
          <text
            x="800"
            y="672"
            fontFamily="Momo Trust Sans, Inter, sans-serif"
            fontSize="21"
            fontWeight="600"
            fill="#dce8ef"
          >
            Khoảng trống trong {uld.type === 'container' ? 'thùng' : 'mâm'}
          </text>
        </svg>
      </div>
    </Card>
  );
}
