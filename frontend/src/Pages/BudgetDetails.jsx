import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { motion, AnimatePresence } from "motion/react";
import API from "../apiclient/API";

import {
  ArrowLeft,
  Calendar,
  Layers,
  CheckCircle2,
  Clock,
  IndianRupee,
  User,
  Plus,
  AlertCircle,
  TrendingUp,
  ShoppingBag,
  Trash2,
  X,
  Check,
  AlertTriangle,
  Wallet,
  Receipt,
  Loader2,
  Package,
  RefreshCw,
} from "lucide-react";

const MONTH_NAMES = [
  "",
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.08 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.4, ease: "easeOut" },
  },
};

const BudgetDetails = () => {
  const { id: budgetId } = useParams();

  // Budget states
  const [budget, setBudget] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Purchase states
  const [purchases, setPurchases] = useState([]);
  const [purchasesLoading, setPurchasesLoading] = useState(true);
  const [showAddPurchase, setShowAddPurchase] = useState(false);
  const [purchaseSubmitting, setPurchaseSubmitting] = useState(false);
  const [purchaseMessage, setPurchaseMessage] = useState({
    type: "",
    text: "",
  });

  const [purchaseForm, setPurchaseForm] = useState({
    title: "",
    amount: "",
    note: "",
  });

  // Fetch selected budget
  const getBudgetDetails = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await API.get(`/budget/getbudgetbyid/${budgetId}`);

      setBudget(response.data.budget);
    } catch (err) {
      console.error("Budget fetching error:", err.response?.data || err);

      setError(err.response?.data?.message || "Failed to load budget details.");
    } finally {
      setLoading(false);
    }
  };

  // Fetch purchases belonging to selected budget
  const getPurchases = async () => {
    try {
      setPurchasesLoading(true);

      const response = await API.get(`/purchase/get/${budgetId}`);

      setPurchases(response.data.purchases || []);
    } catch (err) {
      console.error("Purchase fetching error:", err.response?.data || err);
    } finally {
      setPurchasesLoading(false);
    }
  };

  useEffect(() => {
    if (!budgetId) return;

    getBudgetDetails();
    getPurchases();
  }, [budgetId]);

  // Handle purchase form changes
  const handlePurchaseChange = (e) => {
    const { name, value } = e.target;

    setPurchaseForm((prev) => ({
      ...prev,
      [name]: value,
    }));

    if (purchaseMessage.text) {
      setPurchaseMessage({ type: "", text: "" });
    }
  };

  // Create purchase
  const handlePurchaseSubmit = async (e) => {
    e.preventDefault();

    if (
      !purchaseForm.title.trim() ||
      !purchaseForm.amount ||
      Number(purchaseForm.amount) <= 0
    ) {
      setPurchaseMessage({
        type: "error",
        text: "Please enter a valid item name and amount.",
      });
      return;
    }

    try {
      setPurchaseSubmitting(true);
      setPurchaseMessage({ type: "", text: "" });

      await API.post("/purchase/create", {
        ...purchaseForm,
        amount: Number(purchaseForm.amount),
        budgetId,
      });

      setPurchaseMessage({
        type: "success",
        text: "Purchase recorded successfully!",
      });

      setPurchaseForm({
        title: "",
        amount: "",
        note: "",
      });

      setShowAddPurchase(false);

      await getPurchases();
    } catch (err) {
      console.error("Purchase creation error:", err.response?.data || err);

      setPurchaseMessage({
        type: "error",
        text: err.response?.data?.message || "Failed to record purchase.",
      });
    } finally {
      setPurchaseSubmitting(false);
    }
  };

  // Delete purchase
  const handleDeletePurchase = async (purchaseId) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this purchase?",
    );

    if (!confirmed) return;

    try {
      await API.delete(`/purchase/delete/${purchaseId}`);

      setPurchaseMessage({
        type: "success",
        text: "Purchase deleted successfully!",
      });

      await getPurchases();
    } catch (err) {
      console.error("Purchase deletion error:", err.response?.data || err);

      setPurchaseMessage({
        type: "error",
        text: err.response?.data?.message || "Failed to delete purchase.",
      });
    }
  };

  // Budget calculations
  const totalLimit = Number(budget?.amount) || 0;

  const totalSpent = purchases.reduce(
    (acc, purchase) => acc + (Number(purchase.amount) || 0),
    0,
  );

  const remaining = totalLimit - totalSpent;

  const percentUsed = totalLimit > 0 ? (totalSpent / totalLimit) * 100 : 0;

  const clampedPercent = Math.min(Math.max(percentUsed, 0), 100);

  const monthName = budget
    ? MONTH_NAMES[budget.month] || `Month ${budget.month}`
    : "";

  const categoryName =
    budget?.category?.category || budget?.category?.name || "General";

  const formatCurrency = (amount) =>
    `₹${Number(amount || 0).toLocaleString("en-IN")}`;

  const getProgressColor = () => {
    if (percentUsed > 100) return "bg-rose-500";
    if (percentUsed >= 80) return "bg-amber-500";
    return "bg-emerald-500";
  };

  // Loading screen
  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center px-4">
        <div className="text-center">
          <Loader2
            size={42}
            className="animate-spin text-indigo-400 mx-auto mb-4"
          />
          <p className="text-slate-300 font-medium">
            Fetching budget details...
          </p>
          <p className="text-slate-500 text-sm mt-2">Please wait a moment</p>
        </div>
      </div>
    );
  }

  // Error screen
  if (error || !budget) {
    return (
      <div className="min-h-screen bg-slate-950 px-4 py-16 flex items-center justify-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-md w-full bg-slate-900 border border-slate-800 rounded-2xl p-8 text-center"
        >
          <div className="w-16 h-16 rounded-2xl bg-rose-500/10 flex items-center justify-center mx-auto mb-5">
            <AlertCircle size={30} className="text-rose-400" />
          </div>

          <h2 className="text-xl font-bold text-white mb-2">
            Budget Not Found
          </h2>

          <p className="text-slate-400 text-sm mb-7">
            {error || "The requested budget could not be found."}
          </p>

          <Link
            to="/budget"
            className="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white px-5 py-3 rounded-xl font-semibold transition"
          >
            <ArrowLeft size={17} />
            Back to Budgets
          </Link>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-white px-4 sm:px-6 lg:px-8 py-8">
      <div className="max-w-7xl mx-auto">
        {/* Back navigation */}
        <motion.div
          initial={{ opacity: 0, x: -15 }}
          animate={{ opacity: 1, x: 0 }}
        >
          <Link
            to="/budget"
            className="inline-flex items-center gap-2 text-slate-400 hover:text-indigo-400 transition-colors mb-8 group"
          >
            <ArrowLeft
              size={18}
              className="group-hover:-translate-x-1 transition-transform"
            />
            <span className="text-sm font-medium">Back to All Budgets</span>
          </Link>
        </motion.div>

        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="space-y-7"
        >
          {/* Budget hero */}
          <motion.section
            variants={itemVariants}
            className="relative overflow-hidden rounded-3xl border border-slate-800 bg-gradient-to-br from-slate-900 via-slate-900 to-indigo-950/60 p-6 sm:p-8 shadow-2xl shadow-black/20"
          >
            <div className="absolute -top-24 -right-20 w-72 h-72 bg-indigo-500/10 blur-3xl rounded-full pointer-events-none" />
            <div className="absolute -bottom-24 -left-20 w-64 h-64 bg-violet-500/10 blur-3xl rounded-full pointer-events-none" />

            <div className="relative z-10">
              <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-6">
                <div>
                  <span className="inline-flex items-center gap-2 bg-indigo-500/10 border border-indigo-400/20 text-indigo-300 px-3 py-1.5 rounded-full text-xs font-semibold mb-4">
                    <Layers size={14} />
                    {categoryName}
                  </span>

                  <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight">
                    {categoryName} Budget
                  </h1>

                  <p className="text-slate-400 mt-2">
                    Your spending overview for{" "}
                    <span className="text-indigo-300 font-semibold">
                      {monthName} {budget.year}
                    </span>
                  </p>
                </div>

                <div
                  className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold border ${
                    remaining < 0
                      ? "bg-rose-500/10 text-rose-300 border-rose-500/20"
                      : budget.isDone
                        ? "bg-emerald-500/10 text-emerald-300 border-emerald-500/20"
                        : "bg-indigo-500/10 text-indigo-300 border-indigo-500/20"
                  }`}
                >
                  {remaining < 0 ? (
                    <>
                      <AlertTriangle size={16} />
                      Budget Exceeded
                    </>
                  ) : budget.isDone ? (
                    <>
                      <CheckCircle2 size={16} />
                      Completed Target
                    </>
                  ) : (
                    <>
                      <Clock size={16} />
                      Active Budget
                    </>
                  )}
                </div>
              </div>

              <div className="mt-9 flex flex-col sm:flex-row sm:items-end justify-between gap-5">
                <div>
                  <p className="text-sm text-slate-400 mb-2">
                    Allocated Budget
                  </p>

                  <div className="flex items-center gap-1">
                    <span className="text-3xl sm:text-4xl font-bold text-indigo-300">
                      ₹
                    </span>
                    <h2 className="text-4xl sm:text-5xl font-extrabold tracking-tight">
                      {totalLimit.toLocaleString("en-IN")}
                    </h2>
                  </div>
                </div>

                <div className="flex items-center gap-2 text-sm text-cyan-300 bg-cyan-400/10 border border-cyan-400/20 px-4 py-3 rounded-xl w-fit">
                  <Wallet size={18} />
                  Monthly Allocation
                </div>
              </div>
            </div>
          </motion.section>

          {/* Metadata cards */}
          <motion.section
            variants={itemVariants}
            className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4"
          >
            {[
              {
                label: "Category",
                value: categoryName,
                icon: Layers,
                color: "text-indigo-400",
                bg: "bg-indigo-500/10",
              },
              {
                label: "Budget Period",
                value: `${monthName} ${budget.year}`,
                icon: Calendar,
                color: "text-cyan-400",
                bg: "bg-cyan-500/10",
              },
              {
                label: "Total Limit",
                value: formatCurrency(totalLimit),
                icon: IndianRupee,
                color: "text-emerald-400",
                bg: "bg-emerald-500/10",
              },
              {
                label: "Created By",
                value:
                  budget.user?.userName ||
                  budget.user?.email ||
                  "Account Holder",
                icon: User,
                color: "text-violet-400",
                bg: "bg-violet-500/10",
              },
            ].map((item) => {
              const Icon = item.icon;

              return (
                <motion.div
                  key={item.label}
                  whileHover={{ y: -4 }}
                  className="bg-slate-900/70 border border-slate-800 rounded-2xl p-5 hover:border-slate-700 transition-colors"
                >
                  <div
                    className={`w-11 h-11 rounded-xl ${item.bg} flex items-center justify-center mb-4`}
                  >
                    <Icon size={21} className={item.color} />
                  </div>

                  <p className="text-xs text-slate-500 font-semibold uppercase tracking-wider">
                    {item.label}
                  </p>

                  <p className="text-white font-semibold mt-1 truncate">
                    {item.value}
                  </p>
                </motion.div>
              );
            })}
          </motion.section>

          {/* Spending overview */}
          <motion.section
            variants={itemVariants}
            className="bg-slate-900/70 border border-slate-800 rounded-2xl p-5 sm:p-7"
          >
            <div className="flex items-center justify-between gap-3 mb-7">
              <div>
                <h2 className="text-lg sm:text-xl font-bold flex items-center gap-2">
                  <TrendingUp size={21} className="text-indigo-400" />
                  Spending Overview
                </h2>

                <p className="text-sm text-slate-500 mt-1">
                  Monitor your budget utilization
                </p>
              </div>

              <span className="text-sm font-bold text-indigo-300 bg-indigo-500/10 px-3 py-2 rounded-lg">
                {percentUsed.toFixed(1)}%
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 mb-7">
              <div className="bg-slate-800/60 rounded-xl p-4">
                <p className="text-sm text-slate-400 mb-2">Total Budget</p>
                <p className="text-xl font-bold text-white">
                  {formatCurrency(totalLimit)}
                </p>
              </div>

              <div className="bg-slate-800/60 rounded-xl p-4">
                <p className="text-sm text-slate-400 mb-2">Total Spent</p>
                <p className="text-xl font-bold text-rose-400">
                  {formatCurrency(totalSpent)}
                </p>
              </div>

              <div className="bg-slate-800/60 rounded-xl p-4">
                <p className="text-sm text-slate-400 mb-2">
                  {remaining >= 0 ? "Remaining Balance" : "Over Budget"}
                </p>
                <p
                  className={`text-xl font-bold ${
                    remaining >= 0 ? "text-emerald-400" : "text-rose-400"
                  }`}
                >
                  {remaining < 0 ? "-" : ""}
                  {formatCurrency(Math.abs(remaining))}
                </p>
              </div>
            </div>

            <div className="h-3 bg-slate-800 rounded-full overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${clampedPercent}%` }}
                transition={{ duration: 0.9, ease: "easeOut" }}
                className={`h-full rounded-full ${getProgressColor()}`}
              />
            </div>

            <div className="flex flex-col sm:flex-row sm:justify-between gap-2 mt-3 text-xs sm:text-sm text-slate-400">
              <span>{percentUsed.toFixed(1)}% of budget utilized</span>

              <span
                className={
                  remaining >= 0 ? "text-emerald-400" : "text-rose-400"
                }
              >
                {remaining >= 0
                  ? `${formatCurrency(remaining)} left to spend`
                  : `Exceeded by ${formatCurrency(Math.abs(remaining))}`}
              </span>
            </div>
          </motion.section>

          {/* Purchase section */}
          <motion.section variants={itemVariants} className="space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-xl sm:text-2xl font-bold flex items-center gap-2">
                  <ShoppingBag size={23} className="text-cyan-400" />
                  Purchases & Expenses
                </h2>

                <p className="text-sm text-slate-500 mt-1">
                  Track every transaction under this budget.
                </p>
              </div>

              <motion.button
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.96 }}
                type="button"
                onClick={() => {
                  setShowAddPurchase((prev) => !prev);
                  setPurchaseMessage({ type: "", text: "" });
                }}
                className="inline-flex items-center justify-center gap-2 bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white px-5 py-3 rounded-xl font-semibold shadow-lg shadow-indigo-950/40 transition"
              >
                {showAddPurchase ? (
                  <>
                    <X size={17} />
                    Cancel
                  </>
                ) : (
                  <>
                    <Plus size={17} />
                    Record Purchase
                  </>
                )}
              </motion.button>
            </div>

            {/* Purchase notification */}
            <AnimatePresence>
              {purchaseMessage.text && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className={`flex items-center gap-3 p-4 rounded-xl border ${
                    purchaseMessage.type === "success"
                      ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-300"
                      : "bg-rose-500/10 border-rose-500/20 text-rose-300"
                  }`}
                >
                  {purchaseMessage.type === "success" ? (
                    <CheckCircle2 size={19} />
                  ) : (
                    <AlertCircle size={19} />
                  )}

                  <p className="text-sm font-medium">{purchaseMessage.text}</p>

                  <button
                    type="button"
                    onClick={() => setPurchaseMessage({ type: "", text: "" })}
                    className="ml-auto text-current opacity-70 hover:opacity-100"
                  >
                    <X size={17} />
                  </button>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Add purchase form */}
            <AnimatePresence>
              {showAddPurchase && (
                <motion.div
                  initial={{ opacity: 0, height: 0, y: 15 }}
                  animate={{ opacity: 1, height: "auto", y: 0 }}
                  exit={{ opacity: 0, height: 0, y: 10 }}
                  transition={{ duration: 0.3 }}
                  className="overflow-hidden"
                >
                  <div className="bg-slate-900 border border-indigo-500/20 rounded-2xl p-5 sm:p-7 shadow-xl shadow-black/10">
                    <div className="flex items-center gap-3 mb-6">
                      <div className="w-10 h-10 bg-indigo-500/10 rounded-xl flex items-center justify-center">
                        <Receipt size={20} className="text-indigo-400" />
                      </div>

                      <div>
                        <h3 className="font-bold text-lg">
                          New Purchase Entry
                        </h3>
                        <p className="text-xs text-slate-500">
                          Add an expense to this budget
                        </p>
                      </div>
                    </div>

                    <form onSubmit={handlePurchaseSubmit}>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                        <div>
                          <label
                            htmlFor="purchase-title"
                            className="block text-sm font-medium text-slate-300 mb-2"
                          >
                            Item / Description
                          </label>

                          <input
                            id="purchase-title"
                            type="text"
                            name="title"
                            value={purchaseForm.title}
                            onChange={handlePurchaseChange}
                            placeholder="e.g. Grocery, Shirt, Dinner"
                            required
                            className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-white placeholder:text-slate-500 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 transition"
                          />
                        </div>

                        <div>
                          <label
                            htmlFor="purchase-amount"
                            className="block text-sm font-medium text-slate-300 mb-2"
                          >
                            Amount (₹)
                          </label>

                          <input
                            id="purchase-amount"
                            type="number"
                            name="amount"
                            min="1"
                            step="any"
                            value={purchaseForm.amount}
                            onChange={handlePurchaseChange}
                            placeholder="e.g. 900"
                            required
                            className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-white placeholder:text-slate-500 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 transition"
                          />
                        </div>

                        <div className="md:col-span-2">
                          <label
                            htmlFor="purchase-note"
                            className="block text-sm font-medium text-slate-300 mb-2"
                          >
                            Note (Optional)
                          </label>

                          <input
                            id="purchase-note"
                            type="text"
                            name="note"
                            value={purchaseForm.note}
                            onChange={handlePurchaseChange}
                            placeholder="Add some details about this purchase..."
                            className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-white placeholder:text-slate-500 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 transition"
                          />
                        </div>
                      </div>

                      <div className="flex flex-col-reverse sm:flex-row justify-end gap-3 mt-6">
                        <button
                          type="button"
                          onClick={() => setShowAddPurchase(false)}
                          className="px-5 py-3 rounded-xl border border-slate-700 text-slate-300 hover:bg-slate-800 transition font-medium"
                        >
                          Cancel
                        </button>

                        <motion.button
                          whileTap={{ scale: 0.97 }}
                          type="submit"
                          disabled={purchaseSubmitting}
                          className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-60 disabled:cursor-not-allowed text-white font-semibold transition"
                        >
                          {purchaseSubmitting ? (
                            <>
                              <Loader2 size={17} className="animate-spin" />
                              Saving...
                            </>
                          ) : (
                            <>
                              <Check size={17} />
                              Save Purchase
                            </>
                          )}
                        </motion.button>
                      </div>
                    </form>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Purchases list */}
            <div className="bg-slate-900/70 border border-slate-800 rounded-2xl overflow-hidden">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-5 border-b border-slate-800">
                <div>
                  <h3 className="font-bold text-white">Transaction History</h3>
                  <p className="text-xs text-slate-500 mt-1">
                    {purchases.length}{" "}
                    {purchases.length === 1 ? "transaction" : "transactions"}{" "}
                    recorded
                  </p>
                </div>

                <button
                  type="button"
                  onClick={getPurchases}
                  disabled={purchasesLoading}
                  className="inline-flex items-center gap-2 text-sm text-indigo-400 hover:text-indigo-300 disabled:opacity-50 transition"
                >
                  <RefreshCw
                    size={15}
                    className={purchasesLoading ? "animate-spin" : ""}
                  />
                  Refresh
                </button>
              </div>

              {purchasesLoading ? (
                <div className="py-16 flex flex-col items-center">
                  <Loader2
                    size={32}
                    className="animate-spin text-indigo-400 mb-3"
                  />
                  <p className="text-sm text-slate-400">Loading purchases...</p>
                </div>
              ) : purchases.length === 0 ? (
                <div className="py-16 px-5 text-center">
                  <div className="w-16 h-16 rounded-2xl bg-slate-800 flex items-center justify-center mx-auto mb-4">
                    <Package size={30} className="text-slate-500" />
                  </div>

                  <h3 className="text-white font-semibold mb-2">
                    No Purchases Yet
                  </h3>

                  <p className="text-sm text-slate-500 max-w-sm mx-auto mb-6">
                    You haven't recorded any purchases for this budget. Start
                    tracking your expenses now.
                  </p>

                  <button
                    type="button"
                    onClick={() => setShowAddPurchase(true)}
                    className="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white px-5 py-3 rounded-xl text-sm font-semibold transition"
                  >
                    <Plus size={16} />
                    Record Your First Purchase
                  </button>
                </div>
              ) : (
                <>
                  {/* Mobile purchase cards */}
                  <div className="md:hidden divide-y divide-slate-800">
                    {purchases.map((item, index) => (
                      <motion.div
                        key={item._id}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.04 }}
                        className="p-5 flex items-center justify-between gap-3"
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <div className="w-9 h-9 rounded-lg bg-indigo-500/10 flex items-center justify-center shrink-0">
                              <ShoppingBag
                                size={16}
                                className="text-indigo-400"
                              />
                            </div>

                            <div className="min-w-0">
                              <p className="font-semibold text-white truncate">
                                {item.title}
                              </p>

                              <p className="text-xs text-slate-500 mt-1">
                                {item.date
                                  ? new Date(item.date).toLocaleDateString(
                                      "en-IN",
                                      {
                                        day: "numeric",
                                        month: "short",
                                        year: "numeric",
                                      },
                                    )
                                  : "N/A"}
                              </p>
                            </div>
                          </div>

                          {item.note && (
                            <p className="text-xs text-slate-500 mt-2 ml-11">
                              {item.note}
                            </p>
                          )}

                          <p className="text-emerald-400 font-bold mt-2 ml-11">
                            {formatCurrency(item.amount)}
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleDeletePurchase(item._id)}
                          className="p-2.5 rounded-xl text-rose-400 hover:bg-rose-500/10 transition shrink-0"
                          title="Delete purchase"
                        >
                          <Trash2 size={17} />
                        </button>
                      </motion.div>
                    ))}
                  </div>

                  {/* Desktop purchase table */}
                  <div className="hidden md:block overflow-x-auto">
                    <table className="w-full text-left">
                      <thead className="bg-slate-800/50">
                        <tr>
                          <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-slate-400">
                            Item Description
                          </th>
                          <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-slate-400">
                            Date
                          </th>
                          <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-slate-400">
                            Amount
                          </th>
                          <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-slate-400 text-right">
                            Actions
                          </th>
                        </tr>
                      </thead>

                      <tbody className="divide-y divide-slate-800">
                        {purchases.map((item, index) => (
                          <motion.tr
                            key={item._id}
                            initial={{ opacity: 0, y: 8 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: index * 0.04 }}
                            className="hover:bg-slate-800/40 transition-colors"
                          >
                            <td className="px-6 py-4">
                              <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-xl bg-indigo-500/10 flex items-center justify-center shrink-0">
                                  <ShoppingBag
                                    size={17}
                                    className="text-indigo-400"
                                  />
                                </div>

                                <div>
                                  <p className="text-sm font-semibold text-white">
                                    {item.title}
                                  </p>

                                  {item.note && (
                                    <p className="text-xs text-slate-500 mt-1">
                                      {item.note}
                                    </p>
                                  )}
                                </div>
                              </div>
                            </td>

                            <td className="px-6 py-4 text-sm text-slate-400">
                              {item.date
                                ? new Date(item.date).toLocaleDateString(
                                    "en-IN",
                                    {
                                      day: "numeric",
                                      month: "short",
                                      year: "numeric",
                                    },
                                  )
                                : "N/A"}
                            </td>

                            <td className="px-6 py-4 text-sm font-bold text-emerald-400">
                              {formatCurrency(item.amount)}
                            </td>

                            <td className="px-6 py-4 text-right">
                              <button
                                type="button"
                                onClick={() => handleDeletePurchase(item._id)}
                                className="inline-flex items-center justify-center p-2.5 rounded-lg text-rose-400 hover:bg-rose-500/10 transition"
                                title="Delete purchase"
                              >
                                <Trash2 size={17} />
                              </button>
                            </td>
                          </motion.tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </>
              )}
            </div>
          </motion.section>
        </motion.div>
      </div>
    </div>
  );
};

export default BudgetDetails;
