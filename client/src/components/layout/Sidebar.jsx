import { NavLink, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  HiHome,
  HiMagnifyingGlass,
  HiFire,
  HiBookmark,
  HiPlayCircle,
  HiSparkles,
  HiChartBar,
  HiSquares2X2,
  HiUser,
  HiCog6Tooth,
  HiArrowLeftOnRectangle,
  HiChevronDoubleLeft,
  HiChevronDoubleRight,
} from 'react-icons/hi2';
import { useAuthStore } from '@/store/authStore';
import { useUIStore } from '@/store/uiStore';
import './Sidebar.css';

const navItems = [
  { to: '/app', icon: HiHome, label: 'Home', end: true },
  { to: '/app/search', icon: HiMagnifyingGlass, label: 'Search' },
  { to: '/app/trending', icon: HiFire, label: 'Trending' },
  { to: '/app/genres', icon: HiSquares2X2, label: 'Genres' },
  { type: 'divider' },
  { to: '/app/tracking', icon: HiBookmark, label: 'My List' },
  { to: '/app/continue', icon: HiPlayCircle, label: 'Continue' },
  { to: '/app/recommendations', icon: HiSparkles, label: 'For You' },
  { type: 'divider' },
  { to: '/app/analytics', icon: HiChartBar, label: 'Analytics' },
];

const bottomItems = [
  { to: '/app/profile', icon: HiUser, label: 'Profile' },
  { to: '/app/settings', icon: HiCog6Tooth, label: 'Settings' },
];

export default function Sidebar() {
  const navigate = useNavigate();
  const logout = useAuthStore((s) => s.logout);
  const user = useAuthStore((s) => s.user);
  const { sidebarCollapsed, setSidebarCollapsed } = useUIStore();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <motion.aside
      className={`wv-sidebar ${sidebarCollapsed ? 'wv-sidebar--collapsed' : ''}`}
      animate={{ width: sidebarCollapsed ? 72 : 240 }}
      transition={{ type: 'spring', stiffness: 300, damping: 30 }}
    >
      {/* Logo */}
      <div className="wv-sidebar__header">
        <div className="wv-sidebar__logo">
          <span className="wv-sidebar__logo-icon">▶</span>
          <AnimatePresence>
            {!sidebarCollapsed && (
              <motion.span
                className="wv-sidebar__logo-text"
                initial={{ opacity: 0, width: 0 }}
                animate={{ opacity: 1, width: 'auto' }}
                exit={{ opacity: 0, width: 0 }}
              >
                WatchVerse
              </motion.span>
            )}
          </AnimatePresence>
        </div>
        <button
          className="wv-sidebar__collapse-btn"
          onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
          title={sidebarCollapsed ? 'Expand' : 'Collapse'}
        >
          {sidebarCollapsed ? <HiChevronDoubleRight /> : <HiChevronDoubleLeft />}
        </button>
      </div>

      {/* Navigation */}
      <nav className="wv-sidebar__nav">
        <ul className="wv-sidebar__list">
          {navItems.map((item, i) =>
            item.type === 'divider' ? (
              <li key={`div-${i}`} className="wv-sidebar__divider" />
            ) : (
              <li key={item.to}>
                <NavLink
                  to={item.to}
                  end={item.end}
                  className={({ isActive }) =>
                    `wv-sidebar__link ${isActive ? 'wv-sidebar__link--active' : ''}`
                  }
                  title={sidebarCollapsed ? item.label : undefined}
                >
                  <item.icon className="wv-sidebar__link-icon" />
                  <AnimatePresence>
                    {!sidebarCollapsed && (
                      <motion.span
                        className="wv-sidebar__link-label"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                      >
                        {item.label}
                      </motion.span>
                    )}
                  </AnimatePresence>
                </NavLink>
              </li>
            )
          )}
        </ul>
      </nav>

      {/* Bottom section */}
      <div className="wv-sidebar__bottom">
        <ul className="wv-sidebar__list">
          {bottomItems.map((item) => (
            <li key={item.to}>
              <NavLink
                to={item.to}
                className={({ isActive }) =>
                  `wv-sidebar__link ${isActive ? 'wv-sidebar__link--active' : ''}`
                }
                title={sidebarCollapsed ? item.label : undefined}
              >
                <item.icon className="wv-sidebar__link-icon" />
                <AnimatePresence>
                  {!sidebarCollapsed && (
                    <motion.span
                      className="wv-sidebar__link-label"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                    >
                      {item.label}
                    </motion.span>
                  )}
                </AnimatePresence>
              </NavLink>
            </li>
          ))}
          <li>
            <button className="wv-sidebar__link wv-sidebar__link--logout" onClick={handleLogout}>
              <HiArrowLeftOnRectangle className="wv-sidebar__link-icon" />
              <AnimatePresence>
                {!sidebarCollapsed && (
                  <motion.span
                    className="wv-sidebar__link-label"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                  >
                    Logout
                  </motion.span>
                )}
              </AnimatePresence>
            </button>
          </li>
        </ul>
      </div>
    </motion.aside>
  );
}
