import { NavLink, Outlet } from 'react-router';

export default function TribunalLayout() {
  return (
    <div className="tribunal-frame">
      <aside className="sidebar">
        <h1>Fair-Play Tribunal</h1>
        <nav aria-label="Danh sách hồ sơ tuyển thủ">
          <NavLink
            to="/dossier/himass"
            className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}
          >
            Himass (CERBERUS)
          </NavLink>
          <NavLink
            to="/dossier/tanvuu"
            className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}
          >
            TanVuu (All Gamers)
          </NavLink>
        </nav>
      </aside>
      <main className="content-area">
        <Outlet />
      </main>
    </div>
  );
}
