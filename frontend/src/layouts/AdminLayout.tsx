import { Outlet, Link, useNavigate } from 'react-router-dom'
import { useAuthStore } from '../store/authStore'

const AdminLayout = () => {
  const logout = useAuthStore((s) => s.logout)
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <div style={{ display: 'flex', height: '100vh' }}>
      <div style={{ width: 200, background: '#eee', padding: 20 }}>
        <h3>WCMS</h3>

        <nav>
          <Link to="/dashboard">Dashboard</Link>
        </nav>

        <button onClick={handleLogout} style={{ marginTop: 20 }}>
          Logout
        </button>
      </div>

      <div style={{ flex: 1, padding: 20 }}>
        <Outlet />
      </div>
    </div>
  )
}

export default AdminLayout