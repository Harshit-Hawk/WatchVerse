import { NavLink } from 'react-router-dom';
import {
  HiHome,
  HiMagnifyingGlass,
  HiBookmark,
  HiSparkles,
  HiUser,
} from 'react-icons/hi2';
import './MobileNav.css';

const items = [
  { to: '/app', icon: HiHome, label: 'Home', end: true },
  { to: '/app/search', icon: HiMagnifyingGlass, label: 'Search' },
  { to: '/app/watchlist', icon: HiBookmark, label: 'Watchlist' },
  { to: '/app/recommendations', icon: HiSparkles, label: 'For You' },
  { to: '/app/profile', icon: HiUser, label: 'Profile' },
];

export default function MobileNav() {
  return (
    <nav className="wv-mobile-nav">
      {items.map((item) => (
        <NavLink
          key={item.to}
          to={item.to}
          end={item.end}
          className={({ isActive }) =>
            `wv-mobile-nav__link ${isActive ? 'wv-mobile-nav__link--active' : ''}`
          }
        >
          <item.icon className="wv-mobile-nav__icon" />
          <span className="wv-mobile-nav__label">{item.label}</span>
        </NavLink>
      ))}
    </nav>
  );
}
