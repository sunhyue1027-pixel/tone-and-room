import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div className="container page narrow center">
      <h1>페이지를 찾을 수 없어요</h1>
      <p className="muted">주소가 바뀌었거나 없는 페이지예요.</p>
      <Link to="/" className="btn primary">홈으로</Link>
    </div>
  );
}
