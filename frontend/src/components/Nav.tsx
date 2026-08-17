"use client";

import Link from "next/link";
import { useAuthStore } from "@/lib/auth";

function CoinIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <circle cx="8" cy="8" r="6.5" stroke="currentColor" strokeWidth="1.5" />
      <path d="M8 4.5v7M6 6.2c0-.9.9-1.4 2-1.4s2 .5 2 1.3c0 1.8-4 1.1-4 3 0 .8.9 1.4 2 1.4s2-.5 2-1.4" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
    </svg>
  );
}

export default function Nav() {
  const { user, logout } = useAuthStore();

  return (
    <nav className="site-nav">
      <Link href="/" className="site-nav__logo">
        PixelHub Arcade
      </Link>
      <div className="site-nav__right">
        {user ? (
          <>
            <span className="coin-badge" aria-label={`${user.coins} monedas`}>
              <CoinIcon />
              {user.coins}
            </span>
            <span className="text-dim">{user.username}</span>
            <button onClick={logout} className="btn--secondary" style={{ background: "transparent" }}>
              Salir
            </button>
          </>
        ) : (
          <>
            <Link href="/login" className="btn">
              Entrar
            </Link>
            <Link href="/register" className="btn btn--secondary">
              Registro
            </Link>
          </>
        )}
      </div>
    </nav>
  );
}
