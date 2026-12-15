import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App.jsx';
import { CartProvider } from './lib/cart.jsx';
import { WishlistProvider } from './lib/wishlist.jsx';
import { BASE } from './lib/site.js';
import './styles.css';

// StrictMode는 쓰지 않습니다: 결제위젯이 두 번 그려지거나 결제 승인이 두 번 요청되는 것을 막기 위해서예요.
createRoot(document.getElementById('root')).render(
  <BrowserRouter basename={BASE || '/'}>
    <CartProvider>
      <WishlistProvider>
        <App />
      </WishlistProvider>
    </CartProvider>
  </BrowserRouter>
);
