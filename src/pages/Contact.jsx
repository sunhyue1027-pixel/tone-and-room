import { useState } from 'react';
import PageHero from '../components/PageHero.jsx';
import { FAQ, PROCESS, SERVICES } from '../data/content.js';

const TOPICS = ['치수 상담', '컬러 상담', '샘플칩 신청', '주문 · 배송 문의', '쇼룸 방문 예약'];
const FAQ_CATS = ['전체', ...new Set(FAQ.map((f) => f.cat))];

export default function Contact() {
  const [form, setForm] = useState({ topic: TOPICS[0], name: '', contact: '', message: '', agree: false });
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');
  const [faqCat, setFaqCat] = useState('전체');
  const update = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }));

  // 포트폴리오에서는 화면에서만 접수 처리합니다. 실제 운영 시 EmailJS 등으로 전송하도록 연결하세요.
  const submit = (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.contact.trim() || !form.message.trim()) {
      setError('이름, 연락처, 문의 내용을 모두 입력해 주세요.');
      return;
    }
    if (!form.agree) {
      setError('개인정보 수집·이용에 동의해 주세요.');
      return;
    }
    setError('');
    setSent(true);
  };

  const faqs = FAQ.filter((f) => faqCat === '전체' || f.cat === faqCat);

  return (
    <>
      <PageHero eyebrow="SERVICE" title="고르는 순간부터 놓이는 순간까지" lead="치수 재는 법부터 컬러 샘플, 배송과 설치까지 함께해요." art={['Sideboard', 'Stool']} />

      <section className="section">
        <div className="container">
          <div className="grid-4">
            {SERVICES.map((s, i) => (
              <div key={s.id} className="service-card">
                <span className="value-num">0{i + 1}</span>
                <h3>{s.t}</h3>
                <p className="muted small">{s.d}</p>
                <p className="service-note small">{s.note}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section alt">
        <div className="container">
          <h2 className="section-title">이렇게 진행돼요</h2>
          <ol className="process">
            {PROCESS.map((p) => (
              <li key={p.n}>
                <b>{p.n}</b>
                <h3>{p.t}</h3>
                <p className="muted small">{p.d}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="section" id="consult">
        <div className="container contact-grid">
          <div className="panel">
            <h2>상담 신청</h2>
            {sent ? (
              <div className="sent">
                <p className="lead">{form.topic} 신청이 접수됐어요.</p>
                <p className="muted">운영 시간 안에 {form.contact}로 연락드릴게요. <span className="small">(데모라 실제로 전송되지는 않았어요)</span></p>
                <button className="btn" onClick={() => { setSent(false); setForm((f) => ({ ...f, message: '' })); }}>다른 문의 남기기</button>
              </div>
            ) : (
              <form onSubmit={submit} className="form-grid" noValidate>
                <div className="full">
                  <span className="form-label">문의 종류</span>
                  <div className="chips small">
                    {TOPICS.map((t) => (
                      <button type="button" key={t} className={`chip ${form.topic === t ? 'on' : ''}`} onClick={() => setForm((f) => ({ ...f, topic: t }))}>{t}</button>
                    ))}
                  </div>
                </div>
                <label>이름<input value={form.name} onChange={update('name')} autoComplete="name" /></label>
                <label>연락처<input value={form.contact} onChange={update('contact')} placeholder="휴대폰 또는 이메일" /></label>
                <label className="full">
                  문의 내용
                  <textarea rows={5} value={form.message} onChange={update('message')} placeholder={form.topic === '샘플칩 신청' ? '받고 싶은 컬러와 받으실 주소를 적어 주세요. (최대 6가지)' : '원하는 가구와 놓을 공간의 크기를 알려 주시면 더 정확히 안내해 드려요.'} />
                </label>
                <label className="check full">
                  <input type="checkbox" checked={form.agree} onChange={update('agree')} />
                  상담을 위해 이름과 연락처를 수집·이용하는 데 동의해요. (상담 후 6개월 보관)
                </label>
                {error && <p className="error-text full" role="alert">{error}</p>}
                <button className="btn primary full" type="submit">신청하기</button>
                <p className="muted small full demo-note">포트폴리오용 데모라 신청 내용은 실제로 전송되지 않아요.</p>
              </form>
            )}
          </div>

          <div>
            <div className="contact-info panel">
              <h2>연락처</h2>
              <dl>
                <div><dt>카카오톡</dt><dd>@toneandroom <span className="muted small">(포트폴리오용 예시 ID)</span></dd></div>
                <div><dt>운영 시간</dt><dd>평일 10:00 – 18:00 · 점심 12:30 – 13:30</dd></div>
                <div><dt>쇼룸</dt><dd>방문 상담은 예약제로 운영해요</dd></div>
                <div><dt>휴무</dt><dd>주말 · 공휴일</dd></div>
              </dl>
            </div>
          </div>
        </div>
      </section>

      <section className="section alt">
        <div className="container faq-wrap">
          <h2 className="section-title">자주 묻는 질문</h2>
          <div className="chips small" role="group" aria-label="질문 분류">
            {FAQ_CATS.map((c) => (
              <button key={c} className={`chip ${faqCat === c ? 'on' : ''}`} onClick={() => setFaqCat(c)}>{c}</button>
            ))}
          </div>
          <div className="faq">
            {faqs.map((f) => (
              <details key={f.q}>
                <summary><span className="faq-cat">{f.cat}</span>{f.q}</summary>
                <p className="muted">{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
