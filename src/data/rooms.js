// 공간(Room) 장면. x = 가구 가운데 위치(px, 장면 가로 1200 기준). 모든 가구는 같은 배율(px/cm)로 그려 실제 크기 비율을 지킵니다.
import { configLink, defaultColors } from '../lib/parts.js';

export const ROOM_SCALE = 2.1;

export const ROOMS = [
  {
    id: 'living',
    name: '거실',
    headline: '거실 폭에 딱 맞춘 소파 하나로 달라지는 공간',
    intro: '거실은 가족이 가장 오래 머무는 곳이에요. 벽과 벽 사이 폭을 재서 소파를 맞추면 동선이 넓어지고, 서랍장 색으로 포인트를 줄 수 있어요.',
    wall: '#EDE3D6',
    floor: '#D9C9B4',
    decor: ['window', 'lamp', 'plant', 'rug', 'frame'],
    items: [
      { productId: 'chair', x: 170, size: { w: 55, d: 52, h: 78 }, color: 'stripe-green', leg: 'sheesham' },
      { productId: 'sofa', x: 560, size: { w: 210, d: 92, h: 80 }, color: 'dustyblue', leg: 'oak' },
      { productId: 'drawer', x: 1000, size: { w: 90, d: 45, h: 90 }, color: 'terracotta', leg: 'walnut' },
    ],
  },
  {
    id: 'bedroom',
    name: '침실',
    headline: '자투리 벽까지 남김없이 쓰는 침실 수납',
    intro: '침대 옆 남는 폭, 창문 아래 낮은 공간처럼 기성품이 안 맞는 자리에 서랍장을 맞춰 넣어 보세요.',
    wall: '#E8E6E1',
    floor: '#CDBBA6',
    decor: ['window', 'frame', 'plant'],
    items: [
      { productId: 'drawer', x: 330, size: { w: 140, d: 45, h: 80 }, color: 'sage', leg: 'oak' },
      { productId: 'chair', x: 700, size: { w: 55, d: 52, h: 78 }, color: 'rose', leg: 'oak' },
      { productId: 'drawer', x: 980, size: { w: 70, d: 45, h: 120 }, color: 'warmwhite', leg: 'oak' },
    ],
  },
  {
    id: 'dining',
    name: '다이닝',
    headline: '식구 수와 공간에 맞춘 식탁, 의자는 색을 다르게',
    intro: '식탁은 놓을 자리와 앉을 사람 수에 맞춰 폭을 정하고, 의자마다 다른 색을 골라 경쾌하게 꾸밀 수 있어요.',
    wall: '#F0E7D8',
    floor: '#D4BFA3',
    decor: ['pendant', 'frame', 'plant'],
    items: [
      { productId: 'chair', x: 455, size: { w: 55, d: 52, h: 78 }, color: 'stripe-terracotta', leg: 'sheesham' },
      { productId: 'chair', x: 745, size: { w: 55, d: 52, h: 78 }, color: 'terracotta', leg: 'walnut' },
      { productId: 'table', x: 600, size: { w: 160, d: 85, h: 74 }, color: 'oatmeal', leg: 'walnut' },
      { productId: 'drawer', x: 995, size: { w: 100, d: 45, h: 80 }, color: 'charcoal', leg: 'black' },
    ],
  },
];

export const getRoom = (id) => ROOMS.find((r) => r.id === id);

// 공간·사례에 쓰인 가구의 부분별 색과 구성 링크 (color = 주 색, leg = 다리·손잡이)
export const lookColors = (it) => ({ ...defaultColors(it.productId, it.size, it.color, it.leg), ...(it.colors || {}) });
export const itemLink = (it) => configLink(it.productId, it.size, lookColors(it));
