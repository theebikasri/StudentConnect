import { useState, useEffect } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { 
  FiHome, FiCalendar, FiStar, FiUser, FiLogOut, FiMenu, FiX, FiBell, FiMessageSquare, FiCheckSquare, FiUsers, FiShield 
} from 'react-icons/fi'
import { MdRestaurantMenu } from 'react-icons/md'
import { notificationAPI } from '../../services/api'
import styles from './Navbar.module.css'

const Navbar = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [unreadCount, setUnreadCount] = useState(0)
  const { user, isRep, logout } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()

  useEffect(() => {
    fetchUnreadCount()
    const interval = setInterval(fetchUnreadCount, 30000)
    return () => clearInterval(interval)
  }, [])

  const fetchUnreadCount = async () => {
    try {
      const response = await notificationAPI.getUnreadCount()
      if (response.data.success) {
        setUnreadCount(response.data.data.unread)
      }
    } catch (error) {
      // Silently fail
    }
  }

  const navLinks = [
    { path: '/dashboard', label: 'Dashboard', icon: FiHome },
    { path: '/complaints', label: 'Issues & Reports', icon: FiMessageSquare },
    { path: '/representatives', label: 'Reps Directory', icon: FiUsers },
  ]

  if (isRep) {
    navLinks.push({ path: '/rep-dashboard', label: 'Rep Portal', icon: FiShield })
  }

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  const isActive = (path) => location.pathname === path

  return (
    <nav className={styles.navbar}>
      <div className={styles.container}>
        {/* Logo */}
        <Link to="/dashboard" className={styles.logo}>
          <FiShield className={styles.logoIcon} style={{ color: "#10b981", fontSize: "1.5rem" }} />
          <span className={styles.logoText}>StudentConnect</span>
        </Link>

        {/* Desktop Navigation */}
        <div className={styles.desktopNav}>
          {navLinks.map((link) => (
            <Link
              key={link.path}
              to={link.path}
              className={`${styles.navLink} ${isActive(link.path) ? styles.active : ''}`}
            >
              <link.icon className={styles.navIcon} />
              <span>{link.label}</span>
            </Link>
          ))}
        </div>

        {/* User Menu */}
        <div className={styles.userSection}>
          <Link to="/notifications" className={styles.notificationBtn}>
            <FiBell />
            {unreadCount > 0 && (
              <span className={styles.notificationBadge}>{unreadCount}</span>
            )}
          </Link>
          <Link to="/profile" className={styles.userInfo}>
            <div className={styles.avatar}>
              {user?.name?.charAt(0).toUpperCase() || 'U'}
            </div>
            <span className={styles.userName}>{user?.name || 'User'}</span>
          </Link>
          <button onClick={handleLogout} className={styles.logoutBtn}>
            <FiLogOut />
          </button>
        </div>

        {/* Mobile Menu Button */}
        <button 
          className={styles.mobileMenuBtn}
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
        >
          {mobileMenuOpen ? <FiX /> : <FiMenu />}
        </button>
      </div>

      {/* Mobile Navigation */}
      {mobileMenuOpen && (
        <div className={styles.mobileNav}>
          {navLinks.map((link) => (
            <Link
              key={link.path}
              to={link.path}
              className={`${styles.mobileNavLink} ${isActive(link.path) ? styles.active : ''}`}
              onClick={() => setMobileMenuOpen(false)}
            >
              <link.icon className={styles.navIcon} />
              <span>{link.label}</span>
            </Link>
          ))}
          <Link 
            to="/profile" 
            className={styles.mobileNavLink}
            onClick={() => setMobileMenuOpen(false)}
          >
            <FiUser className={styles.navIcon} />
            <span>Profile</span>
          </Link>
          <button onClick={handleLogout} className={styles.mobileLogout}>
            <FiLogOut className={styles.navIcon} />
            <span>Logout</span>
          </button>
        </div>
      )}
    </nav>
  )
}

export default Navbar
