import { useEffect, useState } from "react";
import "./App.css";

const API_URL = "http://localhost:8082/api/expenses";

function App() {
  const [expenses, setExpenses] = useState([]);
  const [editId, setEditId] = useState(null);
  const [search, setSearch] = useState("");
  const [message, setMessage] = useState("");

  const emptyForm = {
    title: "",
    amount: "",
    category: "",
    date: "",
    paymentMethod: "",
    description: ""
  };

  const [form, setForm] = useState(emptyForm);

  // GET ALL EXPENSES
  const fetchExpenses = async () => {
    try {
      const response = await fetch(API_URL);

      if (!response.ok) {
        throw new Error("Unable to fetch expenses");
      }

      const data = await response.json();
      setExpenses(data);
    } catch (error) {
      console.error(error);
      setMessage("❌ Cannot connect to Spring Boot backend on port 8082.");
    }
  };

  useEffect(() => {
    fetchExpenses();
  }, []);

  // HANDLE FORM INPUT
  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((previousForm) => ({
      ...previousForm,
      [name]: value
    }));
  };

  // ADD OR UPDATE EXPENSE
  const handleSubmit = async (event) => {
    event.preventDefault();

    const expenseData = {
      title: form.title.trim(),
      amount: Number(form.amount),
      category: form.category,
      date: form.date,
      paymentMethod: form.paymentMethod,
      description: form.description.trim()
    };

    try {
      const url = editId ? `${API_URL}/${editId}` : API_URL;
      const method = editId ? "PUT" : "POST";

      const response = await fetch(url, {
        method: method,
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(expenseData)
      });

      if (!response.ok) {
        throw new Error("Unable to save expense");
      }

      setMessage(
        editId
          ? "✅ Expense updated successfully!"
          : "✅ Expense added successfully!"
      );

      setForm(emptyForm);
      setEditId(null);

      await fetchExpenses();
    } catch (error) {
      console.error(error);
      setMessage("❌ Failed to save. Check Spring Boot and MongoDB.");
    }
  };

  // EDIT EXPENSE
  const handleEdit = (expense) => {
    setForm({
      title: expense.title || "",
      amount: expense.amount || "",
      category: expense.category || "",
      date: expense.date || "",
      paymentMethod: expense.paymentMethod || "",
      description: expense.description || ""
    });

    setEditId(expense.id);
    setMessage("");

    window.scrollTo({
      top: 0,
      behavior: "smooth"
    });
  };

  // DELETE EXPENSE
  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this expense?"
    );

    if (!confirmed) return;

    try {
      const response = await fetch(`${API_URL}/${id}`, {
        method: "DELETE"
      });

      if (!response.ok) {
        throw new Error("Unable to delete expense");
      }

      setMessage("✅ Expense deleted successfully!");
      await fetchExpenses();
    } catch (error) {
      console.error(error);
      setMessage("❌ Failed to delete expense.");
    }
  };

  // CANCEL EDIT
  const handleCancel = () => {
    setForm(emptyForm);
    setEditId(null);
    setMessage("");
  };

  // TOTAL EXPENSE
  const totalExpense = expenses.reduce(
    (total, expense) => total + Number(expense.amount || 0),
    0
  );

  // HIGHEST EXPENSE
  const highestExpense =
    expenses.length > 0
      ? Math.max(...expenses.map((expense) => Number(expense.amount || 0)))
      : 0;

  // SEARCH
  const filteredExpenses = expenses.filter((expense) => {
    const text = search.toLowerCase();

    return (
      (expense.title || "").toLowerCase().includes(text) ||
      (expense.category || "").toLowerCase().includes(text) ||
      (expense.paymentMethod || "").toLowerCase().includes(text)
    );
  });

  return (
    <div className="app">
      {/* HEADER */}
      <header className="hero">
        <nav className="navbar">
          <div className="logo">
            <span className="logo-icon">₹</span>
            <span>ExpenseFlow</span>
          </div>

          <div className="nav-badge">Smart Finance Dashboard</div>
        </nav>

        <div className="hero-content">
          <p className="hero-tag">PERSONAL FINANCE MANAGEMENT</p>
          <h1>Take control of your spending.</h1>
          <p className="hero-description">
            Track expenses, understand your spending and manage your money
            from one simple dashboard.
          </p>
        </div>
      </header>

      <main className="main-container">
        {/* DASHBOARD CARDS */}
        <section className="dashboard">
          <div className="stat-card">
            <div className="stat-icon blue">₹</div>
            <div>
              <p>Total Spending</p>
              <h2>₹{totalExpense.toFixed(2)}</h2>
              <span>Across all transactions</span>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon purple">↗</div>
            <div>
              <p>Transactions</p>
              <h2>{expenses.length}</h2>
              <span>Total expense records</span>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon orange">★</div>
            <div>
              <p>Highest Expense</p>
              <h2>₹{highestExpense.toFixed(2)}</h2>
              <span>Your largest transaction</span>
            </div>
          </div>
        </section>

        {/* FORM */}
        <section className="panel">
          <div className="panel-heading">
            <div>
              <p className="section-label">
                {editId ? "EDIT TRANSACTION" : "NEW TRANSACTION"}
              </p>
              <h2>{editId ? "Update Expense" : "Add a New Expense"}</h2>
              <p>Enter the details of your transaction below.</p>
            </div>
          </div>

          {message && <div className="message">{message}</div>}

          <form className="expense-form" onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Expense Title</label>
              <input
                type="text"
                name="title"
                value={form.title}
                onChange={handleChange}
                placeholder="e.g. College lunch"
                required
              />
            </div>

            <div className="form-group">
              <label>Amount (₹)</label>
              <input
                type="number"
                name="amount"
                value={form.amount}
                onChange={handleChange}
                placeholder="e.g. 250"
                min="1"
                step="0.01"
                required
              />
            </div>

            <div className="form-group">
              <label>Category</label>
              <select
                name="category"
                value={form.category}
                onChange={handleChange}
                required
              >
                <option value="">Choose a category</option>
                <option value="Food">🍔 Food</option>
                <option value="Travel">🚌 Travel</option>
                <option value="Shopping">🛍️ Shopping</option>
                <option value="Education">📚 Education</option>
                <option value="Health">🏥 Health</option>
                <option value="Bills">💡 Bills</option>
                <option value="Entertainment">🎬 Entertainment</option>
                <option value="Other">📦 Other</option>
              </select>
            </div>

            <div className="form-group">
              <label>Date</label>
              <input
                type="date"
                name="date"
                value={form.date}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label>Payment Method</label>
              <select
                name="paymentMethod"
                value={form.paymentMethod}
                onChange={handleChange}
                required
              >
                <option value="">Choose payment method</option>
                <option value="UPI">UPI</option>
                <option value="Cash">Cash</option>
                <option value="Card">Debit / Credit Card</option>
                <option value="Net Banking">Net Banking</option>
              </select>
            </div>

            <div className="form-group full-width">
              <label>Description</label>
              <textarea
                name="description"
                value={form.description}
                onChange={handleChange}
                placeholder="Add a note about this expense..."
                rows="4"
              />
            </div>

            <div className="form-actions full-width">
              <button type="submit" className="primary-button">
                {editId ? "Update Expense" : "+ Add Expense"}
              </button>

              {editId && (
                <button
                  type="button"
                  className="secondary-button"
                  onClick={handleCancel}
                >
                  Cancel
                </button>
              )}
            </div>
          </form>
        </section>

        {/* EXPENSE HISTORY */}
        <section className="panel">
          <div className="history-header">
            <div>
              <p className="section-label">TRANSACTIONS</p>
              <h2>Expense History</h2>
              <p>View and manage all your expenses.</p>
            </div>

            <input
              type="search"
              className="search-input"
              placeholder="Search expenses..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>

          {filteredExpenses.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">₹</div>
              <h3>No expenses found</h3>
              <p>Add your first expense using the form above.</p>
            </div>
          ) : (
            <div className="expense-list">
              {filteredExpenses.map((expense) => (
                <article className="expense-item" key={expense.id}>
                  <div className="expense-main">
                    <div className="category-icon">
                      {expense.category === "Food"
                        ? "🍔"
                        : expense.category === "Travel"
                        ? "🚌"
                        : expense.category === "Shopping"
                        ? "🛍️"
                        : expense.category === "Education"
                        ? "📚"
                        : expense.category === "Health"
                        ? "🏥"
                        : expense.category === "Bills"
                        ? "💡"
                        : expense.category === "Entertainment"
                        ? "🎬"
                        : "📦"}
                    </div>

                    <div>
                      <h3>{expense.title}</h3>
                      <div className="expense-meta">
                        <span>{expense.category}</span>
                        <span>•</span>
                        <span>{expense.date}</span>
                        <span>•</span>
                        <span>{expense.paymentMethod}</span>
                      </div>

                      {expense.description && (
                        <p className="description">{expense.description}</p>
                      )}
                    </div>
                  </div>

                  <div className="expense-right">
                    <h3>- ₹{Number(expense.amount).toFixed(2)}</h3>

                    <div className="action-buttons">
                      <button
                        className="edit-button"
                        onClick={() => handleEdit(expense)}
                      >
                        Edit
                      </button>

                      <button
                        className="delete-button"
                        onClick={() => handleDelete(expense.id)}
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </main>

      <footer className="footer">
        <p>ExpenseFlow • Smart Expense Tracker</p>
        <span>React + Spring Boot + MongoDB</span>
      </footer>
    </div>
  );
}

export default App;