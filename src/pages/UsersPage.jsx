import { useEffect, useState } from "react";
import api from "../api/apiClient";

export default function UsersPage() {
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState("");

  // Formulaire (ajout / modification)
  const [form, setForm] = useState({
    id: null,
    nom: "",
    prenom: "",
    age: "",
    ecole: "",
    email: "",
    password: "",
  });

  const [isEditing, setIsEditing] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  // Charger les utilisateurs
  const loadUsers = async () => {
    try {
      const res = await api.get("/users");
      setUsers(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    loadUsers();
  }, []);

  // -------------------- Recherche --------------------
  const filteredUsers = users.filter((u) =>
    u.nom.toLowerCase().includes(search.toLowerCase())
  );

  // -------------------- Gérer formulaire --------------------
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");

    try {
      if (isEditing) {
        // MODIFICATION
        await api.put(`/users/${form.id}`, form);
        setMessage("Utilisateur modifié avec succès !");
      } else {
        // AJOUT
        await api.post("/users", form);
        setMessage("Utilisateur ajouté avec succès !");
      }

      setForm({
        id: null,
        nom: "",
        prenom: "",
        age: "",
        ecole: "",
        email: "",
        password: "",
      });

      setIsEditing(false);
      loadUsers();
    } catch (err) {
      setError(err.response?.data?.error || "Erreur lors de l’envoi.");
    }
  };

  // -------------------- Modifier --------------------
  const handleEdit = (user) => {
    setForm({
      id: user.id,
      nom: user.nom,
      prenom: user.prenom,
      age: user.age,
      ecole: user.ecole,
      email: user.email,
      password: "",
    });
    setIsEditing(true);
  };

  // -------------------- Supprimer --------------------
  const handleDelete = async (id) => {
    if (!confirm("Voulez-vous vraiment supprimer cet utilisateur ?")) return;

    try {
      await api.delete(`/users/${id}`);
      loadUsers();
    } catch (err) {
      alert("Erreur lors de la suppression.");
    }
  };

  return (
    <div>
      <h2 className="mb-4">📋 Gestion des utilisateurs</h2>

      {/* Messages */}
      {error && <div className="alert alert-danger">{error}</div>}
      {message && <div className="alert alert-success">{message}</div>}

      {/* Champ recherche */}
      <div className="d-flex mb-3">
        <input
          type="text"
          className="form-control me-3"
          placeholder="Rechercher par nom..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {/* Formulaire ajout / modification */}
      <div className="card p-3 mb-4">
        <h5>{isEditing ? "Modifier un utilisateur" : "Ajouter un utilisateur"}</h5>

        <form onSubmit={handleSubmit}>
          <div className="row mt-2">
            <div className="col-md-4 mb-3">
              <input
                type="text"
                className="form-control"
                placeholder="Nom"
                value={form.nom}
                onChange={(e) => setForm({ ...form, nom: e.target.value })}
                required
              />
            </div>

            <div className="col-md-4 mb-3">
              <input
                type="text"
                className="form-control"
                placeholder="Prénom"
                value={form.prenom}
                onChange={(e) => setForm({ ...form, prenom: e.target.value })}
                required
              />
            </div>

            <div className="col-md-2 mb-3">
              <input
                type="number"
                className="form-control"
                placeholder="Âge"
                value={form.age}
                onChange={(e) => setForm({ ...form, age: e.target.value })}
                required
              />
            </div>

            <div className="col-md-4 mb-3">
              <input
                type="text"
                className="form-control"
                placeholder="École"
                value={form.ecole}
                onChange={(e) => setForm({ ...form, ecole: e.target.value })}
                required
              />
            </div>

            {!isEditing && (
              <>
                <div className="col-md-4 mb-3">
                  <input
                    type="email"
                    className="form-control"
                    placeholder="Email"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    required
                  />
                </div>

                <div className="col-md-4 mb-3">
                  <input
                    type="password"
                    className="form-control"
                    placeholder="Mot de passe"
                    value={form.password}
                    onChange={(e) =>
                      setForm({ ...form, password: e.target.value })
                    }
                    required
                  />
                </div>
              </>
            )}
          </div>

          <button className="btn btn-primary">
            {isEditing ? "Modifier" : "Ajouter"}
          </button>

          {isEditing && (
            <button
              className="btn btn-secondary ms-2"
              onClick={() => {
                setIsEditing(false);
                setForm({
                  id: null,
                  nom: "",
                  prenom: "",
                  age: "",
                  ecole: "",
                  email: "",
                  password: "",
                });
              }}
            >
              Annuler
            </button>
          )}
        </form>
      </div>

      {/* Tableau des utilisateurs */}
      <table className="table table-striped">
        <thead className="table-dark">
          <tr>
            <th>ID</th>
            <th>Nom</th>
            <th>Prénom</th>
            <th>Âge</th>
            <th>École</th>
            <th>Actions</th>
          </tr>
        </thead>

        <tbody>
          {filteredUsers.map((u) => (
            <tr key={u.id}>
              <td>{u.id}</td>
              <td>{u.nom}</td>
              <td>{u.prenom}</td>
              <td>{u.age}</td>
              <td>{u.ecole}</td>
              <td>
                <button
                  className="btn btn-warning btn-sm me-2"
                  onClick={() => handleEdit(u)}
                >
                  Modifier
                </button>

                <button
                  className="btn btn-danger btn-sm"
                  onClick={() => handleDelete(u.id)}
                >
                  Supprimer
                </button>
              </td>
            </tr>
          ))}

          {filteredUsers.length === 0 && (
            <tr>
              <td colSpan={6} className="text-center py-3">
                Aucun utilisateur trouvé.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
