import { Outlet, Link, useNavigate } from 'react-router-dom'

const AdminLayout = () => {
  const navigate = useNavigate()

  const handleLogout = () => {
    localStorage.removeItem('token')
    navigate('/login')
  }

  return (
    <div style={{ display: 'flex', height: '100vh' }}>
      {/* Sidebar */}
      <div style={{ width: '200px', background: '#eee', padding: '20px' }}>
        <h3>Admin Panel</h3>

        <nav>
          <div>
            <Link to="/dashboard">Dashboard</Link>
          </div>
        </nav>

        <button onClick={handleLogout} style={{ marginTop: '20px' }}>
          Logout
        </button>
      </div>

      {/* Main Content */}
      <div style={{ flex: 1, padding: '20px' }}>
        <Outlet />
      </div>
    </div>
  )
}

export default AdminLayout