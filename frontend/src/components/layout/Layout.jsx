import Navbar from './Navbar'
import styles from './Layout.module.css'

const Layout = ({ children }) => {
  return (
    <div className={styles.layout}>
      <Navbar />
      <main className={styles.main}>
        {children}
      </main>
      <footer className={styles.footer}>
        <p>© 2026 StudentConnect. Built for a better campus community.</p>
      </footer>
    </div>
  )
}

export default Layout
