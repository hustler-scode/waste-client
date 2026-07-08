// src/components/ProfileSummary.jsx
export default function ProfileSummary({ user }) {
    return (
      <div className="profile-summary glass-card">
        <div className="avatar">{user.fullName[0]}</div>
        <h4>{user.fullName}</h4>
        <p>{user.email}</p>
        <span className="badge">{user.accountType}</span>
        <div className="progress-bar">
          <div style={{ width: `${user.profileCompletion}%` }}></div>
        </div>
        <small>Member since {new Date(user.createdAt).toLocaleDateString()}</small>
      </div>
    );
  }
  