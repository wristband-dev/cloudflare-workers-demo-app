import { useState } from 'react';
import { AiOutlineClose, AiOutlineMenu } from 'react-icons/ai';
import { redirectToLogout } from '@wristband/react-client-auth';

const NAV_LINKS = [
  { href: '/', title: 'Home' },
  { href: '/server', title: 'Server API Call' },
];

const desktopItemClass = 'ml-8 capitalize border-b-2 transition ease-in-out duration-200 text-xl';
const mobileItemClass = 'py-4 cursor-pointer hover:text-pink transition ease-in-out duration-200';

/* WRISTBAND_TOUCHPOINT - AUTHENTICATION */
const logout = () => redirectToLogout('/api/auth/logout');

export function Navbar() {
  const [menuOpen, setMenuOpen] = useState<boolean>(false);

  const { pathname } = window.location;

  return (
    <nav className="fixed z-[999] w-full h-16 shadow-xl bg-slate-900 text-white border-b border-white">
      <div className="flex justify-between items-center h-full w-full pl-6 pr-8 2xl:px-16">
        <div className="flex left items-center">
          <a href="/" className="cursor-pointer mr-4">
            <img src="/wristband-logo.png" alt="Logo" height="40" className="h-10 w-auto cursor-pointer" />
          </a>
          <p className="text-sm font-semibold">
            Cloudflare Workers Demo
            <br /> (React SPA)
          </p>
        </div>
        <div className="hidden sm:flex">
          <ul className="hidden sm:flex">
            {NAV_LINKS.map(({ href, title }) => (
              <li key={href}>
                <a
                  href={href}
                  className={`block ${desktopItemClass} ${
                    pathname === href ? 'border-pink text-pink' : 'border-transparent hover:border-pink hover:text-pink'
                  }`}
                >
                  {title}
                </a>
              </li>
            ))}
            <li>
              <button
                type="button"
                onClick={logout}
                className={`${desktopItemClass} border-transparent hover:border-pink hover:text-pink`}
              >
                Log Out
              </button>
            </li>
          </ul>
        </div>
        <button
          type="button"
          aria-label="Open menu"
          onClick={() => setMenuOpen(true)}
          className="sm:hidden cursor-pointer pl-24 hover:text-pink transition ease-in-out duration-200"
        >
          <AiOutlineMenu size={25} />
        </button>
      </div>
      <div
        className={
          menuOpen
            ? 'fixed left-0 top-0 w-[100%] sm:hidden h-screen bg-[#ecf0f3] p-10 ease-in duration-300'
            : 'fixed left-[-100%] top-0 p-10 h-screen ease-in duration-300'
        }
      >
        <div className="flex w-full items-center justify-end text-black">
          <button
            type="button"
            aria-label="Close menu"
            onClick={() => setMenuOpen(false)}
            className="cursor-pointer hover:text-pink transition ease-in-out duration-200"
          >
            <AiOutlineClose size={25} />
          </button>
        </div>
        <div className="flex-col py-4 text-black">
          <ul>
            {NAV_LINKS.map(({ href, title }) => (
              <li key={href}>
                <a href={href} className={`block ${mobileItemClass}`}>
                  {title}
                </a>
              </li>
            ))}
            <li>
              <button type="button" onClick={logout} className={mobileItemClass}>
                Log Out
              </button>
            </li>
          </ul>
        </div>
      </div>
    </nav>
  );
}
