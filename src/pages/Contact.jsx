import { useState } from 'react';
import { FAQ } from '../data/content.js';

export default function Contact() {
  const [form, setForm] = useState({ name: '', contact: '', message: '' });
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');
  const update = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  // 포트폴리오에서는 화면에서만 접수 처리합니다. 실제 운영 시 EmailJS 등으로 전송하도록 연결하세요.
  const submit = (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.contact.trim() || !form.message.trim()) {
      setError('이름, 연락처, 문의 내용을 모두 입력해 주세요.');
      return;
    }
    setError('');
    setSent(true);
  };

  return (
    <div className="container page">
      <p className="eyebrow">Contact</p>
      <h1>상담 · 문의</h1>
      <div className="contact-grid">
        <section className="panel">
          <h2>상담 문의</h2>
          {sent ? (
            <p className="lead">문의가 접수됐어요. 운영 시간 안에 {form.contact}로 연락드릴게요.</p>
          ) : (
            <form onSubmit={submit} className="form-grid" noValidate>
              <label>이름<input value={form.name} onChange={update('name')} /></label>
              <label>연락처<input value={form.contact} onChange={update('contact')} placeholder="휴대폰 또는 이메일" /></label>
              <label className="full">문의 내용<textarea rows={5} value={form.message} onChange={update('message')} placeholder="원하는 가구와 놓을 공간의 크기를 알려 주시면 더 정확히 안내해 드려요." /></label>
              {error && <p className="error-text full">{error}</p>}
              <button className="btn primary full" type="submit">문의 보내기</button>
            </form>
          )}
          <div className="contact-info">
            <p><b>카카오톡 채널</b> @toneandroom</p>
            <p><b>운영 시간</b> 평일 10:00 – 18:00 (주말·공휴일 휴무)</p>
            <p><b>쇼룸</b> 방문 상담은 예약제로 운영해요</p>
          </div>
        </section>
        <section>
          <h2>자주 묻는 질문</h2>
          <div className="faq">
            {FAQ.map((f) => (
              <details key={f.q}>
                <summary>{f.q}</summary>
                <p className="muted">{f.a}</p>
              </details>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
