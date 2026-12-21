// 홈 서랍장의 '무료 컬러 샘플칩' 서랍을 열린 채로 여는 링크
// ids를 주면 그 컬러가 미리 골라져 있어요 (최대 6가지)
export const SAMPLE_MAX = 6;
export const sampleLink = (ids = []) => {
  const list = [...new Set(ids.filter(Boolean))].slice(0, SAMPLE_MAX);
  return list.length ? `/?sample=${list.join(',')}#sample` : '/#sample';
};
