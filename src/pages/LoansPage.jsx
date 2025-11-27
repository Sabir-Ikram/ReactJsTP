import { useEffect, useState } from "react";
import api from "../api/apiClient";

export default function LoansPage() {
  const [users, setUsers] = useState([]);
  const [books, setBooks] = useState([]);

  const [selectedUserId, setSelectedUserId] = useState("");
  const [loans, setLoans] = useState([]);

  // Form for creating a loan
  const today = new Date().toISOString().slice(0, 10); // YYYY-MM-DD
  const [loanForm, setLoanForm] = useState({
    bookId: "",
    startDate: today,
    endDate: today,
  });

  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const loadUsers = async () => {
    try {
      const res = await api.get("/users");
      setUsers(res.data);
    } catch (err) {
      console.error(err);
      setError("Impossible de charger les utilisateurs.");
    }
  };

  const loadBooks = async () => {
    try {
      const res = await api.get("/books");
      setBooks(res.data);
    } catch (err) {
      console.error(err);
      setError("Impossible de charger les livres.");
    }
  };

  useEffect(() => {
    loadUsers();
    loadBooks();
  }, []);

  // Load loans for the selected user
  const loadLoans = async (userId) => {
    if (!userId) {
      setLoans([]);
      return;
    }
    try {
      const res = await api.get(`/loans/${userId}`);
      setLoans(res.data);
    } catch (err) {
      console.error(err);
      setError("Impossible de charger les prêts pour cet utilisateur.");
    }
  };

  useEffect(() => {
    if (selectedUserId) {
      loadLoans(selectedUserId);
      setMessage("");
      setError("");
    }
  }, [selectedUserId]);

  const handleCreateLoan = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");

    // Basic frontend validation: endDate >= startDate and duration <= 15 days
    const sd = new Date(loanForm.startDate);
    const ed = new Date(loanForm.endDate);
    const diffDays = Math.ceil((ed - sd) / (1000 * 60 * 60 * 24)) + 1; // inclusive days

    if (!selectedUserId) {
      setError("Veuillez sélectionner un utilisateur.");
      return;
    }
    if (!loanForm.bookId) {
      setError("Veuillez sélectionner un livre.");
      return;
    }
    if (ed < sd) {
      setError("La date de fin doit être postérieure ou égale à la date de début.");
      return;
    }
    if (diffDays > 15) {
      setError("La durée du prêt ne peut pas dépasser 15 jours.");
      return;
    }

    try {
      await api.post("/loans", {
        userId: selectedUserId,
        bookId: loanForm.bookId,
        startDate: loanForm.startDate,
        endDate: loanForm.endDate,
      });

      setMessage("Prêt créé avec succès.");
      setLoanForm({ bookId: "", startDate: today, endDate: today });
      loadLoans(selectedUserId);
    } catch (err) {
      const serverMsg = err.response?.data?.error || "Erreur lors de la création du prêt.";
      setError(serverMsg);
      console.error(err);
    }
  };

  const handleReturnLoan = async (loanId) => {
    if (!confirm("Confirmez-vous la restitution (suppression) de ce prêt ?")) return;

    try {
      await api.delete(`/loans/${loanId}`);
      setMessage("Prêt annulé / livre rendu.");
      loadLoans(selectedUserId);
    } catch (err) {
      setError("Impossible d'annuler ce prêt.");
      console.error(err);
    }
  };

  // Helper: derive book title from loan item (best-effort)
  const getBookTitleFromLoan = (loan) => {
    // backend may return included book as loan.Book or loan.book or loan.bookTitle or loan.titre
    return (
      loan.Book?.titre ||
      loan.book?.titre ||
      loan.bookTitle ||
      loan.titre ||
      loan.title ||
      "Titre indisponible"
    );
  };

  return (
    <div>
      <h2 className="mb-4">🔄 Gestion des prêts</h2>

      {error && <div className="alert alert-danger">{error}</div>}
      {message && <div className="alert alert-success">{message}</div>}

      {/* Select user */}
      <div className="row mb-4">
        <div className="col-md-6">
          <label className="form-label">Sélectionner un utilisateur :</label>
          <select
            className="form-select"
            value={selectedUserId}
            onChange={(e) => setSelectedUserId(e.target.value)}
          >
            <option value="">-- Choisir un utilisateur --</option>
            {users.map((u) => (
              <option key={u.id} value={u.id}>
                {u.nom} {u.prenom} (id:{u.id})
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Create loan form */}
      <div className="card p-3 mb-4">
        <h5>Créer un prêt</h5>
        <form onSubmit={handleCreateLoan}>
          <div className="row mt-2">
            <div className="col-md-4 mb-3">
              <label className="form-label">Livre :</label>
              <select
                className="form-select"
                value={loanForm.bookId}
                onChange={(e) => setLoanForm({ ...loanForm, bookId: e.target.value })}
              >
                <option value="">-- Choisir un livre --</option>
                {books.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.titre} {b.auteur ? `- ${b.auteur}` : ""}
                  </option>
                ))}
              </select>
            </div>

            <div className="col-md-3 mb-3">
              <label className="form-label">Date début :</label>
              <input
                type="date"
                className="form-control"
                value={loanForm.startDate}
                onChange={(e) => setLoanForm({ ...loanForm, startDate: e.target.value })}
              />
            </div>

            <div className="col-md-3 mb-3">
              <label className="form-label">Date fin :</label>
              <input
                type="date"
                className="form-control"
                value={loanForm.endDate}
                onChange={(e) => setLoanForm({ ...loanForm, endDate: e.target.value })}
              />
            </div>

            <div className="col-md-2 d-flex align-items-end mb-3">
              <button className="btn btn-primary w-100" type="submit">
                Créer
              </button>
            </div>
          </div>
        </form>
      </div>

      {/* Loans table */}
      <h5>Prêts de l'utilisateur</h5>
      <table className="table table-striped">
        <thead className="table-dark">
          <tr>
            <th>ID prêt</th>
            <th>Titre du livre</th>
            <th>Date début</th>
            <th>Date fin</th>
            <th>Actions</th>
          </tr>
        </thead>

        <tbody>
          {loans.length === 0 && (
            <tr>
              <td colSpan={5} className="text-center py-3">
                Aucun prêt pour cet utilisateur.
              </td>
            </tr>
          )}

          {loans.map((loan) => (
            <tr key={loan.id}>
              <td>{loan.id}</td>
              <td>{getBookTitleFromLoan(loan)}</td>
              <td>{loan.startDate?.slice(0, 10) || loan.startDate}</td>
              <td>{loan.endDate?.slice(0, 10) || loan.endDate}</td>
              <td>
                <button
                  className="btn btn-danger btn-sm"
                  onClick={() => handleReturnLoan(loan.id)}
                >
                  Rendre / Supprimer
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
