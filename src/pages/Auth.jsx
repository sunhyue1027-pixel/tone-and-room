// 로그인 · 회원가입 화면
// 아직 회원 서버가 없어서 실제 가입 · 로그인은 되지 않아요. 입력한 내용(비밀번호 포함)은 어디에도 저장하거나 보내지 않고,
// 확인을 누르면 '준비 중' 안내만 보여 줘요. 회원 서버(예: Supabase · Firebase)를 연결하면 submit 부분만 바꾸면 돼요.
import { useState } from 'react';
import { Link } from 'react-router-dom';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function Auth({ mode = 'login' }) {
  const signup = mode === 'signup';
  const [form, setForm] = useState({ name: '', email: '', pw: '', pw2: '', agree: false });
  const [error, setError] = useState('');
  const [done, setDone] = useState(false);
  const update = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }));

  const submit = (e) => {
    e.preventDefault();
    if (signup && !form.name.trim()) return setError('이름을 입력해 주세요.');
    if (!EMAIL_RE.test(form.email.trim())) return setError('이메일 주소를 확인해 주세요.');
    if (form.pw.length < 8) return setError('비밀번호는 8자 이상으로 입력해 주세요.');
    if (signup && form.pw !== form.pw2) return setError('비밀번호가 서로 달라요.');
    if (signup && !form.agree) return setError('이용약관과 개인정보 수집·이용에 동의해 주세요.');
    setError('');
    // 비밀번호는 저장하지 않고 바로 지워요
    setForm((f) => ({ ...f, pw: '', pw2: '' }));
    setDone(true);
  };

  return (
    <div className="container page auth-page">
      <div className="auth-card">
        <h1>{signup ? '회원가입' : '로그인'}</h1>
        <p className="auth-note">회원 기능은 준비 중이에요. 지금은 로그인 없이도 주문 · 찜하기를 모두 쓸 수 있어요.</p>

        {done ? (
          <div className="auth-done" role="status">
            <p><b>{signup ? '가입' : '로그인'} 기능은 곧 열려요.</b></p>
            <p className="muted small">입력하신 정보는 저장되지 않았어요. 회원 기능이 열리면 다시 이용해 주세요.</p>
            <div className="auth-done-actions">
              <Link to="/shop" className="btn hc-primary">가구 둘러보기</Link>
              <button type="button" className="btn" onClick={() => setDone(false)}>돌아가기</button>
            </div>
          </div>
        ) : (
          <form onSubmit={submit} noValidate className="auth-form">
            {signup && (
              <label>
                <span>이름</span>
                <input value={form.name} onChange={update('name')} autoComplete="name" />
              </label>
            )}
            <label>
              <span>이메일</span>
              <input type="email" value={form.email} onChange={update('email')} autoComplete="email" inputMode="email" />
            </label>
            <label>
              <span>비밀번호 {signup && <small>8자 이상</small>}</span>
              <input type="password" value={form.pw} onChange={update('pw')} autoComplete={signup ? 'new-password' : 'current-password'} />
            </label>
            {signup && (
              <label>
                <span>비밀번호 확인</span>
                <input type="password" value={form.pw2} onChange={update('pw2')} autoComplete="new-password" />
              </label>
            )}
            {signup && (
              <label className="auth-check">
                <input type="checkbox" checked={form.agree} onChange={update('agree')} />
                <span>이용약관과 개인정보 수집·이용에 동의해요</span>
              </label>
            )}
            {error && <p className="auth-error" role="alert">{error}</p>}
            <button type="submit" className="btn hc-primary auth-submit">{signup ? '가입하기' : '로그인'}</button>
          </form>
        )}

        <p className="auth-switch muted small">
          {signup ? (
            <>이미 회원이신가요? <Link to="/login">로그인</Link></>
          ) : (
            <>아직 회원이 아니신가요? <Link to="/signup">회원가입</Link></>
          )}
        </p>
      </div>
    </div>
  );
}
