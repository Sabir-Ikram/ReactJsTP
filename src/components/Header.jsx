import { Link, useNavigate } from "react-router-dom";

export default function Header() {
  const navigate = useNavigate();

  const logout = () => {
    localStorage.removeItem("token");
    navigate("/login");
  };

  return (
    <nav className="navbar navbar-dark bg-dark px-3">
      <span className="navbar-brand">📚 Bibliothèque React</span>

      <div>
        <Link className="btn btn-outline-light me-2" to="/users">Utilisateurs</Link>
        <Link className="btn btn-outline-light me-2" to="/books">Livres</Link>
        <Link className="btn btn-outline-light me-3" to="/loans">Prêts</Link>

        <button onClick={logout} className="btn btn-danger">
          Déconnexion
        </button>
      </div>
    </nav>
  );
}
