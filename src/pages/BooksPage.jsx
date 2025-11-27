import { useEffect, useState } from "react";
import api from "../api/apiClient";

export default function BooksPage() {
  const [books, setBooks] = useState([]);
  const [search, setSearch] = useState("");

  // Form state (add / edit)
  const [form, setForm] = useState({ id: null, titre: "", auteur: "", edition: "" });
  const [isEditing, setIsEditing] = useState(false);

  // UI messages / errors
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const loadBooks = async () => {
    try {
      const res = await api.get("/books");
      setBooks(res.data);
    } catch (err) {
      setError("Impossible de charger les livres.");
      console.error(err);
    }
  };

  useEffect(() => {
    loadBooks();
  }, []);

  const filtered = books.filter((b) =>
    b.titre?.toLowerCase().includes(search.toLowerCase())
  );

  // Submit add or edit
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");

    if (!form.titre?.trim()) {
      setError("Le titre est obligatoire.");
      return;
    }

    try {
      if (isEditing) {
        await api.put(`/books/${form.id}`, {
          titre: form.titre,
          auteur: form.auteur,
          edition: form.edition,
        });
        setMessage("Livre modifié avec succès.");
      } else {
        await api.post("/books", {
          titre: form.titre,
          auteur: form.auteur,
          edition: form.edition,
        });
        setMessage("Livre ajouté avec succès.");
      }

      setForm({ id: null, titre: "", auteur: "", edition: "" });
      setIsEditing(false);
      loadBooks();
    } catch (err) {
      setError(err.response?.data?.error || "Erreur lors de l'enregistrement.");
      console.error(err);
    }
  };

  const handleEdit = (book) => {
    setForm({
      id: book.id,
      titre: book.titre || "",
      auteur: book.auteur || "",
      edition: book.edition || "",
    });
    setIsEditing(true);
    setMessage("");
    setError("");
  };

  const handleDelete = async (id) => {
    if (!confirm("Confirmez-vous la suppression de ce livre ?")) return;
    try {
      await api.delete(`/books/${id}`);
      setMessage("Livre supprimé.");
      loadBooks();
    } catch (err) {
      setError("Impossible de supprimer le livre.");
      console.error(err);
    }
  };

  const handleCancelEdit = () => {
    setIsEditing(false);
    setForm({ id: null, titre: "", auteur: "", edition: "" });
    setError("");
    setMessage("");
  };

  return (
    <div>
      <h2 className="mb-4">📚 Gestion des livres</h2>

      {error && <div className="alert alert-danger">{error}</div>}
      {message && <div className="alert alert-success">{message}</div>}

      <div className="d-flex mb-3">
        <input
          className="form-control me-3"
          placeholder="Rechercher par titre..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {/* Formulaire ajout / modification */}
      <div className="card p-3 mb-4">
        <h5>{isEditing ? "Modifier un livre" : "Ajouter un livre"}</h5>

        <form onSubmit={handleSubmit}>
          <div className="row mt-2">
            <div className="col-md-4 mb-3">
              <input
                className="form-control"
                placeholder="Titre"
                value={form.titre}
                onChange={(e) => setForm({ ...form, titre: e.target.value })}
                required
              />
            </div>

            <div className="col-md-4 mb-3">
              <input
                className="form-control"
                placeholder="Auteur"
                value={form.auteur}
                onChange={(e) => setForm({ ...form, auteur: e.target.value })}
              />
            </div>

            <div className="col-md-4 mb-3">
              <input
                className="form-control"
                placeholder="Édition"
                value={form.edition}
                onChange={(e) => setForm({ ...form, edition: e.target.value })}
              />
            </div>
          </div>

          <button className="btn btn-primary">
            {isEditing ? "Enregistrer les modifications" : "Ajouter"}
          </button>

          {isEditing && (
            <button
              type="button"
              className="btn btn-secondary ms-2"
              onClick={handleCancelEdit}
            >
              Annuler
            </button>
          )}
        </form>
      </div>

      {/* Tableau */}
      <table className="table table-striped">
        <thead className="table-dark">
          <tr>
            <th>ID</th>
            <th>Titre</th>
            <th>Auteur</th>
            <th>Édition</th>
            <th>Actions</th>
          </tr>
        </thead>

        <tbody>
          {filtered.map((b) => (
            <tr key={b.id}>
              <td>{b.id}</td>
              <td>{b.titre}</td>
              <td>{b.auteur}</td>
              <td>{b.edition}</td>
              <td>
                <button
                  className="btn btn-warning btn-sm me-2"
                  onClick={() => handleEdit(b)}
                >
                  Modifier
                </button>

                <button
                  className="btn btn-danger btn-sm"
                  onClick={() => handleDelete(b.id)}
                >
                  Supprimer
                </button>
              </td>
            </tr>
          ))}

          {filtered.length === 0 && (
            <tr>
              <td colSpan={5} className="text-center py-3">
                Aucun livre trouvé.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
