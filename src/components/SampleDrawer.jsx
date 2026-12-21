// 홈 '주문부터 설치까지' 서랍장의 01번 서랍: 누르면 서랍처럼 앞으로 빠지면서
// 안쪽에 샘플칩 신청서(전화번호 · 주소 · 받고 싶은 컬러 최대 6가지)가 나와요.
// 포트폴리오용이라 신청 내용은 화면에서만 접수 처리해요.
import { useEffect, useId, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { SAMPLE_MAX } from '../lib/sample.js';
import { COLORS, WOODS, swatchBg } from '../data/colors.js';

const MAX = SAMPLE_MAX;
const GROUPS = [
  { label: '도장 컬러', list: COLORS },
  { label: '원목 · 금속', list: WOODS },
];
const NAME = Object.fromEntries([...COLORS, ...WOODS].map((c) => [c.id, c.name]));
const EMPTY = { phone: '', address: '', detail: '', agree: false };

export default function SampleDrawer({ no, title, desc, note }) {
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(EMPTY);
  const [picked, setPicked] = useState([]);
  const [error, setError] = useState('');
  const [sent, setSent] = useState(null);
  const panelId = useId();
  const frontRef = useRef(null);
  const location = useLocation();

  // 다른 페이지의 '샘플칩 받기' 링크(/#sample, /?sample=oak,sage#sample)로 오면 서랍을 열고 컬러를 미리 골라 둬요
  useEffect(() => {
    if (location.hash !== '#sample') return;
    setOpen(true);
    setSent(null);
    const ids = (new URLSearchParams(location.search).get('sample') || '').split(',').filter((id) => NAME[id]);
    if (ids.length) setPicked((p) => [...new Set([...p, ...ids])].slice(0, MAX));
  }, [location.key, location.hash, location.search]);

  const update = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }));

  const toggle = (id) => {
    setError('');
    setPicked((p) => {
      if (p.includes(id)) return p.filter((x) => x !== id);
      if (p.length >= MAX) {
        setError(`샘플칩은 최대 ${MAX}가지까지 고를 수 있어요.`);
        return p;
      }
      return [...p, id];
    });
  };

  const submit = (e) => {
    e.preventDefault();
    if (!/^01[0-9]-?\d{3,4}-?\d{4}$/.test(form.phone.trim())) return setError('휴대폰 번호를 010-0000-0000 형식으로 입력해 주세요.');
    if (!form.address.trim()) return setError('샘플칩을 받을 주소를 입력해 주세요.');
    if (picked.length === 0) return setError('받고 싶은 컬러를 하나 이상 골라 주세요.');
    if (!form.agree) return setError('배송을 위한 개인정보 수집·이용에 동의해 주세요.');
    setError('');
    setSent({ count: picked.length, names: picked.map((id) => NAME[id]) });
  };

  const reset = () => {
    setSent(null);
    setForm(EMPTY);
    setPicked([]);
  };

  const close = () => {
    setOpen(false);
    frontRef.current?.focus();
  };

  return (
    <div id="sample" data-scroll="start" className={`drawer sample-drawer ${open ? 'open' : ''}`}>
      <button
        ref={frontRef}
        type="button"
        className="drawer-front"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((v) => !v)}
      >
        <span className="drawer-handle" aria-hidden="true" />
        <span className="drawer-no" aria-hidden="true">{no}</span>
        <h3>{title}</h3>
        <p className="muted small">{desc}</p>
        {note && <p className="service-note small">{note}</p>}
        <span className="drawer-pull">{open ? '서랍 닫기 ↑' : '서랍을 열어 신청하기 ↓'}</span>
      </button>

      <div id={panelId} className="drawer-box" role="region" aria-label="무료 컬러 샘플칩 신청" inert={open ? undefined : ''}>
        <div className="drawer-box-inner">
          {sent ? (
            <div className="sample-sent" role="status">
              <b>샘플칩 {sent.count}가지 신청이 접수됐어요.</b>
              <p className="muted small">{sent.names.join(' · ')}</p>
              <p className="muted small">받을 곳: {[form.address.trim(), form.detail.trim()].filter(Boolean).join(' ')}<br />2~3일 안에 도착해요. 발송하면 {form.phone.trim()}(으)로 문자를 보내 드려요.</p>
              <p className="muted small">포트폴리오용 데모라 실제로 전송되지는 않았어요.</p>
              <div className="sample-actions">
                <button type="button" className="btn small-btn" onClick={reset}>다른 컬러로 다시 신청</button>
                <button type="button" className="btn small-btn" onClick={close}>서랍 닫기</button>
              </div>
            </div>
          ) : (
            <form className="sample-form" onSubmit={submit} noValidate>
              <fieldset className="sample-colors">
                <legend>
                  받고 싶은 컬러 <span className="muted small">{picked.length} / {MAX}</span>
                </legend>
                {GROUPS.map((g) => (
                  <div key={g.label} className="sample-group">
                    <span className="sample-group-label">{g.label}</span>
                    <div className="swatches">
                      {g.list.map((c) => {
                        const on = picked.includes(c.id);
                        return (
                          <button
                            key={c.id}
                            type="button"
                            className={`swatch ${on ? 'on' : ''}`}
                            style={{ background: swatchBg(c) }}
                            aria-pressed={on}
                            aria-label={c.name}
                            title={c.name}
                            onClick={() => toggle(c.id)}
                          />
                        );
                      })}
                    </div>
                  </div>
                ))}
                <p className="sample-picked small" aria-live="polite">
                  {picked.length ? picked.map((id) => NAME[id]).join(' · ') : '동그라미를 눌러 최대 6가지까지 골라요.'}
                </p>
              </fieldset>

              <div className="form-grid">
                <label className="full">
                  휴대폰 번호
                  <input value={form.phone} onChange={update('phone')} inputMode="tel" autoComplete="tel" placeholder="010-0000-0000" />
                </label>
                <label className="full">
                  받을 주소
                  <input value={form.address} onChange={update('address')} autoComplete="street-address" placeholder="예: 서울시 마포구 월드컵로 00" />
                </label>
                <label className="full">
                  <span>상세 주소 <span className="muted small">선택</span></span>
                  <input value={form.detail} onChange={update('detail')} placeholder="동 · 호수" />
                </label>
              </div>

              <label className="check">
                <input type="checkbox" checked={form.agree} onChange={update('agree')} />
                샘플칩 배송을 위해 전화번호와 주소를 수집·이용하는 데 동의해요. (발송 후 3개월 보관)
              </label>
              {error && <p className="error-text" role="alert">{error}</p>}
              <button type="submit" className="btn primary block">무료 샘플칩 신청하기</button>
              <p className="muted small demo-note">포트폴리오용 데모라 신청 내용은 실제로 전송되지 않아요.</p>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
