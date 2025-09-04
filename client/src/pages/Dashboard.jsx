import { useEffect, useState } from "react";
import api from "../utils/axios";
import { useAuth } from "../context/AuthContext";
import { PieChart, Pie, Cell, Tooltip, Legend } from "recharts";

export default function Dashboard() {
  const { user, logout } = useAuth();
  const [expenses, setExpenses] = useState([]);
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState("Food");
  const [description, setDescription] = useState("");

  // For editing
  const [editingId, setEditingId] = useState(null);
  const [editAmount, setEditAmount] = useState("");
  const [editCategory, setEditCategory] = useState("");
  const [editDescription, setEditDescription] = useState("");

  // Fetch expenses
  useEffect(() => {
    fetchExpenses();
  }, []);

  const fetchExpenses = async () => {
    try {
      const res = await api.get("/expenses");
      setExpenses(res.data);
    } catch (error) {
      console.error(error);
    }
  };

  // Add expense
  const handleAddExpense = async (e) => {
    e.preventDefault();
    try {
      await api.post("/expenses", { amount, category, description });
      setAmount("");
      setCategory("Food");
      setDescription("");
      fetchExpenses();
    } catch (error) {
      alert(error.response?.data?.message || "Failed to add expense");
    }
  };

  // Delete expense
  const handleDelete = async (id) => {
    try {
      await api.delete(`/expenses/${id}`);
      fetchExpenses();
    } catch (error) {
      alert("Failed to delete expense");
    }
  };

  // Start editing
  const startEdit = (exp) => {
    setEditingId(exp._id);
    setEditAmount(exp.amount);
    setEditCategory(exp.category);
    setEditDescription(exp.description);
  };

  // Save edit
  const handleUpdate = async (e) => {
    e.preventDefault();
    try {
      await api.put(`/expenses/${editingId}`, {
        amount: editAmount,
        category: editCategory,
        description: editDescription,
      });
      setEditingId(null);
      fetchExpenses();
    } catch (error) {
      alert("Failed to update expense");
    }
  };

  // Prepare chart data
  const chartData = expenses.reduce((acc, exp) => {
    const found = acc.find((c) => c.name === exp.category);
    if (found) {
      found.value += exp.amount;
    } else {
      acc.push({ name: exp.category, value: exp.amount });
    }
    return acc;
  }, []);

  const COLORS = ["#0088FE", "#00C49F", "#FFBB28", "#FF8042", "#8884D8"];

  return (
    <div className="p-6 bg-gray-100 min-h-screen">
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">Welcome, {user?.name} 👋</h1>
        <button
          onClick={logout}
          className="bg-red-500 text-white px-4 py-2 rounded"
        >
          Logout
        </button>
      </div>

      {/* Add Expense Form */}
      <div className="bg-white p-6 rounded shadow-md mb-6">
        <h2 className="text-xl font-bold mb-4">Add Expense</h2>
        <form onSubmit={handleAddExpense} className="flex gap-3 flex-wrap">
          <input
            type="number"
            placeholder="Amount"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className="border p-2 rounded flex-1"
            required
          />
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="border p-2 rounded"
          >
            <option>Food</option>
            <option>Travel</option>
            <option>Shopping</option>
            <option>Bills</option>
            <option>Other</option>
          </select>
          <input
            type="text"
            placeholder="Description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="border p-2 rounded flex-1"
          />
          <button className="bg-green-500 text-white px-4 py-2 rounded">
            Add
          </button>
        </form>
      </div>

      {/* Expense List */}
      <div className="bg-white p-6 rounded shadow-md mb-6">
        <h2 className="text-xl font-bold mb-4">Your Expenses</h2>
        {expenses.length === 0 ? (
          <p>No expenses yet.</p>
        ) : (
          <ul>
            {expenses.map((exp) => (
              <li
                key={exp._id}
                className="flex justify-between items-center border-b py-2"
              >
                {editingId === exp._id ? (
                  <form
                    onSubmit={handleUpdate}
                    className="flex gap-2 flex-wrap w-full"
                  >
                    <input
                      type="number"
                      value={editAmount}
                      onChange={(e) => setEditAmount(e.target.value)}
                      className="border p-1 rounded w-20"
                    />
                    <select
                      value={editCategory}
                      onChange={(e) => setEditCategory(e.target.value)}
                      className="border p-1 rounded"
                    >
                      <option>Food</option>
                      <option>Travel</option>
                      <option>Shopping</option>
                      <option>Bills</option>
                      <option>Other</option>
                    </select>
                    <input
                      type="text"
                      value={editDescription}
                      onChange={(e) => setEditDescription(e.target.value)}
                      className="border p-1 rounded flex-1"
                    />
                    <button className="bg-blue-500 text-white px-2 py-1 rounded text-sm">
                      Save
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingId(null)}
                      className="bg-gray-400 text-white px-2 py-1 rounded text-sm"
                    >
                      Cancel
                    </button>
                  </form>
                ) : (
                  <>
                    <span>
                      {exp.category} - ₹{exp.amount} ({exp.description})
                    </span>
                    <div className="flex gap-2">
                      <button
                        onClick={() => startEdit(exp)}
                        className="bg-yellow-500 text-white px-2 py-1 rounded text-sm"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleDelete(exp._id)}
                        className="bg-red-500 text-white px-2 py-1 rounded text-sm"
                      >
                        Delete
                      </button>
                    </div>
                  </>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Chart */}
      <div className="bg-white p-6 rounded shadow-md">
        <h2 className="text-xl font-bold mb-4">Expense Breakdown</h2>
        {chartData.length === 0 ? (
          <p>No data for chart.</p>
        ) : (
          <PieChart width={400} height={300}>
            <Pie
              data={chartData}
              dataKey="value"
              nameKey="name"
              cx="50%"
              cy="50%"
              outerRadius={100}
              label
            >
              {chartData.map((_, index) => (
                <Cell key={index} fill={COLORS[index % COLORS.length]} />
              ))}
            </Pie>
            <Tooltip />
            <Legend />
          </PieChart>
        )}
      </div>
    </div>
  );
}
