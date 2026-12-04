import React, { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "motion/react";
import { useAuth } from "../Context/AuthContext";
import API from "../apiclient/API";

import {
  Wallet,
  Plus,
  Calendar,
  Layers,
  ArrowRight,
  TrendingUp,
  CheckCircle2,
  Activity,
  ShoppingBag,
  Sparkles,
  PieChart,
  RefreshCw,
  AlertTriangle,
  X,
  CreditCard,
  ShieldCheck,
  Zap,
  IndianRupee,
  Loader2,
  ArrowUpRight,
  Clock,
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

const CATEGORY_COLORS = [
  "bg-indigo-500",
  "bg-cyan-500",
  "bg-emerald-500",
  "bg-amber-500",
  "bg-violet-500",
  "bg-pink-500",
  "bg-blue-500",
  "bg-teal-500",
];

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.08 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 18 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.4, ease: "easeOut" },
  },
};

const Dashboard = () => {
  // Important: use authLoading, not loading
  const { user, isAuthenticated, authLoading } = useAuth();

  const navigate = useNavigate();

  const [data, setData] = useState({
    totalBudget: 0,
    totalSpent: 0,
    remaining: 0,
    totalBudgets: 0,
    totalPurchases: 0,
    burnRate: 0,
    activeBudgetsCount: 0,
    budgets: [],
    recentPurchases: [],
    categoryBreakdown: [],
  });

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  // Add expense modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalSubmitting, setModalSubmitting] = useState(false);
  const [modalError, setModalError] = useState("");
  const [modalSuccess, setModalSuccess] = useState("");

  const [modalForm, setModalForm] = useState({
    budgetId: "",
    title: "",
    amount: "",
    note: "",
    date: new Date().toISOString().split("T")[0],
  });

  // Fetch dashboard data
  const fetchDashboard = async (isManualRefresh = false) => {
    if (!isAuthenticated) {
      setLoading(false);
      return;
    }

    try {
      if (isManualRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError("");

      const response = await API.get("/dashboard/stats");

      setData({
        totalBudget: Number(response.data.totalBudget) || 0,
        totalSpent: Number(response.data.totalSpent) || 0,
        remaining: Number(response.data.remaining) || 0,
        totalBudgets: Number(response.data.totalBudgets) || 0,
        totalPurchases: Number(response.data.totalPurchases) || 0,
        burnRate: Number(response.data.burnRate) || 0,
        activeBudgetsCount: Number(response.data.activeBudgetsCount) || 0,
        budgets: response.data.budgets || [],
        recentPurchases: response.data.recentPurchases || [],
        categoryBreakdown: response.data.categoryBreakdown || [],
      });
    } catch (err) {
      console.error("Dashboard fetch error:", err);

      setError(
        err.response?.data?.message ||
          "Failed to load dashboard data. Please try again.",
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    if (!authLoading) {
      fetchDashboard();
    }
  }, [isAuthenticated, authLoading]);

  // Dynamic greeting
  const greeting = useMemo(() => {
    const hour = new Date().getHours();

    if (hour < 12) return "Good morning";
    if (hour < 18) return "Good afternoon";

    return "Good evening";
  }, []);

  const currentPeriod = useMemo(() => {
    const now = new Date();

    return `${now.toLocaleString("default", {
      month: "long",
    })} ${now.getFullYear()}`;
  }, []);

  const displayName =
    user?.username || user?.userName || user?.email?.split("@")[0] || "Friend";

  const topCategory = data.categoryBreakdown[0] || null;

  const formatCurrency = (amount) =>
    `₹${Number(amount || 0).toLocaleString("en-IN")}`;

  // Open expense modal
  const handleOpenModal = () => {
    const firstBudget =
      data.budgets.find((budget) => !budget.isDone) || data.budgets[0];

    setModalForm({
      budgetId: firstBudget?._id || "",
      title: "",
      amount: "",
      note: "",
      date: new Date().toISOString().split("T")[0],
    });

    setModalError("");
    setModalSuccess("");
    setIsModalOpen(true);
  };

  // Create expense
  const handleModalSubmit = async (e) => {
    e.preventDefault();

    if (!modalForm.budgetId) {
      setModalError("Please select a budget.");
      return;
    }

    if (!modalForm.title.trim()) {
      setModalError("Please enter an expense title.");
      return;
    }

    if (!modalForm.amount || Number(modalForm.amount) <= 0) {
      setModalError("Please enter a valid amount.");
      return;
    }

    try {
      setModalSubmitting(true);
      setModalError("");

      await API.post("/purchase/create", {
        budgetId: modalForm.budgetId,
        title: modalForm.title.trim(),
        amount: Number(modalForm.amount),
        note: modalForm.note.trim(),
        date: modalForm.date ? new Date(modalForm.date) : new Date(),
      });

      setModalSuccess("Expense recorded successfully!");

      await fetchDashboard(true);

      setModalForm({
        budgetId: "",
        title: "",
        amount: "",
        note: "",
        date: new Date().toISOString().split("T")[0],
      });

      setIsModalOpen(false);
      setModalSuccess("");
    } catch (err) {
      console.error("Add purchase error:", err);

      setModalError(
        err.response?.data?.message ||
          "Failed to record expense. Please try again.",
      );
    } finally {
      setModalSubmitting(false);
    }
  };

  // Authentication loading screen
  if (authLoading) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center">
        <div className="text-center">
          <Loader2
            size={38}
            className="mx-auto mb-4 animate-spin text-indigo-400"
          />
          <p className="text-slate-300 font-medium">Checking your account...</p>
        </div>
      </div>
    );
  }

  // Guest dashboard
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-slate-950 px-4 py-12 text-white sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <motion.section
            initial={{ opacity: 0, y: 25 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="relative overflow-hidden rounded-3xl border border-slate-800 bg-gradient-to-br from-slate-900 via-slate-900 to-indigo-950/60 p-7 text-center shadow-2xl shadow-black/20 sm:p-12"
          >
            <div className="pointer-events-none absolute -right-20 -top-20 h-72 w-72 rounded-full bg-indigo-500/10 blur-3xl" />
            <div className="pointer-events-none absolute -bottom-20 -left-20 h-72 w-72 rounded-full bg-violet-500/10 blur-3xl" />

            <div className="relative z-10 mx-auto max-w-3xl">
              <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-600 shadow-lg shadow-indigo-500/20">
                <Wallet size={30} />
              </div>

              <span className="mb-5 inline-flex items-center gap-2 rounded-full border border-indigo-400/20 bg-indigo-500/10 px-4 py-2 text-xs font-semibold text-indigo-300">
                <Sparkles size={15} />
                Smart Personal Finance
              </span>

              <h1 className="text-3xl font-extrabold leading-tight tracking-tight sm:text-5xl">
                Take Control of Every Rupee with{" "}
                <span className="bg-gradient-to-r from-indigo-400 to-violet-400 bg-clip-text text-transparent">
                  Budget Calc
                </span>
              </h1>

              <p className="mx-auto mt-5 max-w-2xl text-sm leading-7 text-slate-400 sm:text-base">
                Organize your budgets, track daily expenses and understand your
                spending habits with a simple financial dashboard.
              </p>

              <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
                <Link
                  to="/signup"
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-500 to-violet-600 px-6 py-3.5 font-semibold text-white shadow-lg shadow-indigo-600/20 transition hover:from-indigo-400 hover:to-violet-500"
                >
                  <Zap size={18} />
                  Get Started Free
                </Link>

                <Link
                  to="/signin"
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-700 bg-white/5 px-6 py-3.5 font-semibold text-slate-200 transition hover:bg-white/10"
                >
                  Sign In
                  <ArrowRight size={17} />
                </Link>
              </div>
            </div>
          </motion.section>

          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="mt-7 grid grid-cols-1 gap-4 md:grid-cols-3"
          >
            {[
              {
                icon: Layers,
                title: "Category Budgets",
                description:
                  "Set spending limits for groceries, bills, travel and other categories.",
                color: "text-indigo-400",
                bg: "bg-indigo-500/10",
              },
              {
                icon: ShoppingBag,
                title: "Expense Tracking",
                description:
                  "Record purchases and keep track of where your money goes.",
                color: "text-cyan-400",
                bg: "bg-cyan-500/10",
              },
              {
                icon: Activity,
                title: "Financial Insights",
                description:
                  "Monitor your budget utilization and spending patterns.",
                color: "text-emerald-400",
                bg: "bg-emerald-500/10",
              },
            ].map((feature) => {
              const Icon = feature.icon;

              return (
                <motion.div
                  key={feature.title}
                  variants={itemVariants}
                  className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6"
                >
                  <div
                    className={`mb-4 flex h-12 w-12 items-center justify-center rounded-xl ${feature.bg}`}
                  >
                    <Icon size={23} className={feature.color} />
                  </div>

                  <h3 className="font-bold text-white">{feature.title}</h3>

                  <p className="mt-2 text-sm leading-6 text-slate-400">
                    {feature.description}
                  </p>
                </motion.div>
              );
            })}
          </motion.div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 px-4 py-8 text-white sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="space-y-7"
        >
          {/* Dashboard header */}
          <motion.section
            variants={itemVariants}
            className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center"
          >
            <div className="flex items-center gap-4">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-600 text-lg font-bold text-white shadow-lg shadow-indigo-500/20">
                {displayName.substring(0, 2).toUpperCase()}
              </div>

              <div>
                <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
                  {greeting},{" "}
                  <span className="text-indigo-400">{displayName}</span>
                </h1>

                <div className="mt-2 flex flex-wrap items-center gap-2 text-sm text-slate-400">
                  <span>Financial overview</span>
                  <span className="text-slate-600">•</span>
                  <span className="inline-flex items-center gap-1.5 text-cyan-400">
                    <Calendar size={14} />
                    {currentPeriod}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <motion.button
                whileHover={{ scale: 1.04 }}
                whileTap={{ scale: 0.95 }}
                type="button"
                onClick={() => fetchDashboard(true)}
                disabled={refreshing || loading}
                className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-slate-700 bg-slate-900 px-4 text-sm font-medium text-slate-300 transition hover:border-indigo-500/40 hover:text-indigo-300 disabled:opacity-50"
              >
                <RefreshCw
                  size={17}
                  className={refreshing ? "animate-spin" : ""}
                />
                Refresh
              </motion.button>

              <motion.button
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.96 }}
                type="button"
                onClick={handleOpenModal}
                className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-500 to-violet-600 px-5 text-sm font-semibold text-white shadow-lg shadow-indigo-600/20 transition hover:from-indigo-400 hover:to-violet-500"
              >
                <Plus size={18} />
                Add Expense
              </motion.button>

              <Link
                to="/createbudget"
                className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-indigo-400/20 bg-indigo-500/10 px-4 text-sm font-semibold text-indigo-300 transition hover:bg-indigo-500/20"
              >
                <Layers size={17} />
                New Budget
              </Link>
            </div>
          </motion.section>

          {/* Loading / Error / Dashboard content */}
          {loading ? (
            <div className="flex min-h-[350px] flex-col items-center justify-center rounded-2xl border border-slate-800 bg-slate-900/60">
              <Loader2
                size={38}
                className="mb-4 animate-spin text-indigo-400"
              />
              <p className="font-medium text-slate-300">
                Syncing your financial dashboard...
              </p>
              <p className="mt-2 text-sm text-slate-500">
                Please wait a moment
              </p>
            </div>
          ) : error ? (
            <div className="rounded-2xl border border-rose-500/20 bg-rose-500/5 px-5 py-12 text-center">
              <AlertTriangle size={38} className="mx-auto mb-4 text-rose-400" />

              <h2 className="text-xl font-bold text-white">
                Unable to Load Dashboard
              </h2>

              <p className="mt-2 text-sm text-slate-400">{error}</p>

              <button
                onClick={() => fetchDashboard()}
                className="mt-6 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-500"
              >
                <RefreshCw size={16} />
                Try Again
              </button>
            </div>
          ) : (
            <>
              {/* Statistics cards */}
              <motion.section
                variants={itemVariants}
                className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
              >
                {[
                  {
                    title: "Total Budget",
                    value: formatCurrency(data.totalBudget),
                    description: `${data.totalBudgets} budgets created`,
                    badge: `${data.activeBudgetsCount} Active`,
                    icon: IndianRupee,
                    iconStyle: "bg-indigo-500/10 text-indigo-400",
                    badgeStyle:
                      "border-indigo-400/20 bg-indigo-500/10 text-indigo-300",
                  },
                  {
                    title: "Total Spent",
                    value: formatCurrency(data.totalSpent),
                    description: `${data.totalPurchases} purchases recorded`,
                    badge: "Outflow",
                    icon: TrendingUp,
                    iconStyle: "bg-amber-500/10 text-amber-400",
                    badgeStyle:
                      "border-amber-400/20 bg-amber-500/10 text-amber-300",
                  },
                  {
                    title: "Remaining Balance",
                    value: formatCurrency(data.remaining),
                    description:
                      data.remaining >= 0
                        ? "Within your budget limits"
                        : "You have exceeded your budget",
                    badge: data.remaining >= 0 ? "On Track" : "Exceeded",
                    icon: Wallet,
                    iconStyle:
                      data.remaining >= 0
                        ? "bg-emerald-500/10 text-emerald-400"
                        : "bg-rose-500/10 text-rose-400",
                    badgeStyle:
                      data.remaining >= 0
                        ? "border-emerald-400/20 bg-emerald-500/10 text-emerald-300"
                        : "border-rose-400/20 bg-rose-500/10 text-rose-300",
                  },
                  {
                    title: "Budget Utilization",
                    value: `${data.burnRate}%`,
                    description:
                      data.burnRate > 100
                        ? "Budget limit exceeded"
                        : `${Math.max(0, 100 - data.burnRate)}% margin remaining`,
                    badge:
                      data.burnRate > 100
                        ? "Exceeded"
                        : data.burnRate >= 80
                          ? "Caution"
                          : "Healthy",
                    icon: Activity,
                    iconStyle: "bg-cyan-500/10 text-cyan-400",
                    badgeStyle:
                      data.burnRate > 100
                        ? "border-rose-400/20 bg-rose-500/10 text-rose-300"
                        : data.burnRate >= 80
                          ? "border-amber-400/20 bg-amber-500/10 text-amber-300"
                          : "border-cyan-400/20 bg-cyan-500/10 text-cyan-300",
                  },
                ].map((stat) => {
                  const Icon = stat.icon;

                  return (
                    <motion.div
                      key={stat.title}
                      whileHover={{ y: -5 }}
                      transition={{ duration: 0.2 }}
                      className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5 shadow-lg shadow-black/10 transition hover:border-slate-700"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div
                          className={`flex h-11 w-11 items-center justify-center rounded-xl ${stat.iconStyle}`}
                        >
                          <Icon size={21} />
                        </div>

                        <span
                          className={`rounded-full border px-2.5 py-1 text-xs font-semibold ${stat.badgeStyle}`}
                        >
                          {stat.badge}
                        </span>
                      </div>

                      <p className="mt-5 text-sm font-medium text-slate-400">
                        {stat.title}
                      </p>

                      <h2 className="mt-1 break-words text-2xl font-extrabold tracking-tight text-white">
                        {stat.value}
                      </h2>

                      <p className="mt-2 text-xs text-slate-500">
                        {stat.description}
                      </p>

                      {stat.title === "Budget Utilization" && (
                        <div className="mt-4 h-2 overflow-hidden rounded-full bg-slate-800">
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{
                              width: `${Math.min(data.burnRate, 100)}%`,
                            }}
                            transition={{ duration: 0.8 }}
                            className={`h-full rounded-full ${
                              data.burnRate > 100
                                ? "bg-rose-500"
                                : data.burnRate >= 80
                                  ? "bg-amber-500"
                                  : "bg-cyan-500"
                            }`}
                          />
                        </div>
                      )}
                    </motion.div>
                  );
                })}
              </motion.section>

              {/* Main dashboard layout */}
              <section className="grid grid-cols-1 items-start gap-6 xl:grid-cols-3">
                {/* Left column */}
                <div className="space-y-6 xl:col-span-2">
                  {/* Category budgets */}
                  <motion.div
                    variants={itemVariants}
                    className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/70"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 p-5 sm:p-6">
                      <div>
                        <h2 className="flex items-center gap-2 text-lg font-bold">
                          <Layers size={20} className="text-indigo-400" />
                          Category Budgets
                        </h2>
                        <p className="mt-1 text-xs text-slate-500">
                          Monitor your category-wise spending
                        </p>
                      </div>

                      <Link
                        to="/budget"
                        className="inline-flex items-center gap-1.5 text-sm font-semibold text-indigo-400 transition hover:text-indigo-300"
                      >
                        View All
                        <ArrowRight size={15} />
                      </Link>
                    </div>

                    {data.budgets.length === 0 ? (
                      <div className="px-5 py-12 text-center">
                        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-500/10">
                          <Wallet size={27} className="text-indigo-400" />
                        </div>

                        <h3 className="font-bold text-white">No Budgets Yet</h3>

                        <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-slate-500">
                          Create your first category budget to start tracking
                          your expenses.
                        </p>

                        <Link
                          to="/createbudget"
                          className="mt-5 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-500"
                        >
                          <Plus size={17} />
                          Create Budget
                        </Link>
                      </div>
                    ) : (
                      <div className="divide-y divide-slate-800">
                        {data.budgets.slice(0, 5).map((budget, index) => {
                          const categoryName =
                            budget.category?.category ||
                            budget.category?.name ||
                            "General";

                          const monthName =
                            MONTH_NAMES[budget.month] ||
                            `Month ${budget.month}`;

                          const spent = Number(budget.spent) || 0;
                          const limit = Number(budget.amount) || 0;
                          const remaining = limit - spent;

                          const percentage =
                            limit > 0 ? Math.round((spent / limit) * 100) : 0;

                          return (
                            <motion.div
                              key={budget._id}
                              whileHover={{
                                backgroundColor: "rgba(255,255,255,0.025)",
                              }}
                              onClick={() => navigate(`/budget/${budget._id}`)}
                              className="cursor-pointer p-5 transition sm:px-6"
                            >
                              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                                <div className="flex min-w-0 items-center gap-3">
                                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-indigo-500/10">
                                    <Layers
                                      size={19}
                                      className="text-indigo-400"
                                    />
                                  </div>

                                  <div className="min-w-0">
                                    <h3 className="truncate font-semibold text-white">
                                      {categoryName}
                                    </h3>

                                    <p className="mt-1 text-xs text-slate-500">
                                      {monthName} {budget.year}
                                    </p>
                                  </div>
                                </div>

                                <div className="flex items-center justify-between gap-3 sm:justify-end">
                                  <span
                                    className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
                                      remaining < 0
                                        ? "bg-rose-500/10 text-rose-300"
                                        : percentage >= 80
                                          ? "bg-amber-500/10 text-amber-300"
                                          : "bg-emerald-500/10 text-emerald-300"
                                    }`}
                                  >
                                    {remaining < 0
                                      ? `Over by ${formatCurrency(Math.abs(remaining))}`
                                      : `${formatCurrency(remaining)} left`}
                                  </span>

                                  <ArrowUpRight
                                    size={17}
                                    className="text-slate-500"
                                  />
                                </div>
                              </div>

                              <div className="mt-4 flex items-center justify-between gap-3 text-xs">
                                <p className="text-slate-400">
                                  <span className="font-semibold text-white">
                                    {formatCurrency(spent)}
                                  </span>
                                  {" / "}
                                  {formatCurrency(limit)}
                                </p>

                                <span
                                  className={`font-bold ${
                                    percentage > 100
                                      ? "text-rose-400"
                                      : percentage >= 80
                                        ? "text-amber-400"
                                        : "text-cyan-400"
                                  }`}
                                >
                                  {percentage}%
                                </span>
                              </div>

                              <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-800">
                                <motion.div
                                  initial={{ width: 0 }}
                                  animate={{
                                    width: `${Math.min(percentage, 100)}%`,
                                  }}
                                  transition={{
                                    duration: 0.7,
                                    delay: index * 0.08,
                                  }}
                                  className={`h-full rounded-full ${
                                    percentage > 100
                                      ? "bg-rose-500"
                                      : percentage >= 80
                                        ? "bg-amber-500"
                                        : "bg-emerald-500"
                                  }`}
                                />
                              </div>
                            </motion.div>
                          );
                        })}
                      </div>
                    )}
                  </motion.div>

                  {/* Recent purchases */}
                  <motion.div
                    variants={itemVariants}
                    className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/70"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 p-5 sm:p-6">
                      <div>
                        <h2 className="flex items-center gap-2 text-lg font-bold">
                          <ShoppingBag size={20} className="text-cyan-400" />
                          Recent Transactions
                        </h2>

                        <p className="mt-1 text-xs text-slate-500">
                          Your latest recorded expenses
                        </p>
                      </div>

                      <button
                        onClick={handleOpenModal}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-indigo-400/20 bg-indigo-500/10 px-3 py-2 text-xs font-semibold text-indigo-300 transition hover:bg-indigo-500/20"
                      >
                        <Plus size={15} />
                        Log Expense
                      </button>
                    </div>

                    {data.recentPurchases.length === 0 ? (
                      <div className="px-5 py-12 text-center">
                        <ShoppingBag
                          size={30}
                          className="mx-auto mb-3 text-slate-600"
                        />

                        <h3 className="font-semibold text-white">
                          No Transactions Recorded
                        </h3>

                        <p className="mt-2 text-sm text-slate-500">
                          Your recent purchases will appear here.
                        </p>

                        <button
                          onClick={handleOpenModal}
                          className="mt-5 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-500"
                        >
                          <Plus size={16} />
                          Add First Expense
                        </button>
                      </div>
                    ) : (
                      <div className="overflow-x-auto">
                        <table className="w-full min-w-[580px] text-left">
                          <thead className="bg-slate-800/50">
                            <tr>
                              {[
                                "Item & Note",
                                "Category",
                                "Date",
                                "Amount",
                              ].map((heading) => (
                                <th
                                  key={heading}
                                  className={`px-5 py-4 text-xs font-semibold uppercase tracking-wider text-slate-500 ${
                                    heading === "Amount" ? "text-right" : ""
                                  }`}
                                >
                                  {heading}
                                </th>
                              ))}
                            </tr>
                          </thead>

                          <tbody className="divide-y divide-slate-800">
                            {data.recentPurchases.map((purchase) => {
                              const categoryName =
                                purchase.category?.category ||
                                purchase.category?.name ||
                                "General";

                              const budgetId =
                                purchase.budget?._id || purchase.budget;

                              return (
                                <tr
                                  key={purchase._id}
                                  onClick={() => {
                                    if (budgetId) {
                                      navigate(`/budget/${budgetId}`);
                                    }
                                  }}
                                  className="cursor-pointer transition hover:bg-white/[0.03]"
                                >
                                  <td className="px-5 py-4">
                                    <p className="text-sm font-semibold text-white">
                                      {purchase.title}
                                    </p>

                                    {purchase.note && (
                                      <p className="mt-1 max-w-[200px] truncate text-xs text-slate-500">
                                        {purchase.note}
                                      </p>
                                    )}
                                  </td>

                                  <td className="px-5 py-4">
                                    <span className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-500/10 px-2.5 py-1.5 text-xs font-medium text-indigo-300">
                                      <Layers size={12} />
                                      {categoryName}
                                    </span>
                                  </td>

                                  <td className="px-5 py-4 text-sm text-slate-400">
                                    {purchase.date
                                      ? new Date(
                                          purchase.date,
                                        ).toLocaleDateString("en-IN", {
                                          day: "numeric",
                                          month: "short",
                                          year: "numeric",
                                        })
                                      : "N/A"}
                                  </td>

                                  <td className="px-5 py-4 text-right text-sm font-bold text-rose-400">
                                    - {formatCurrency(purchase.amount)}
                                  </td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </motion.div>
                </div>

                {/* Right column */}
                <div className="space-y-6">
                  {/* Category breakdown */}
                  <motion.div
                    variants={itemVariants}
                    className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5 sm:p-6"
                  >
                    <div className="mb-6">
                      <h2 className="flex items-center gap-2 text-lg font-bold">
                        <PieChart size={20} className="text-indigo-400" />
                        Category Breakdown
                      </h2>

                      <p className="mt-1 text-xs text-slate-500">
                        Spending by category
                      </p>
                    </div>

                    {data.categoryBreakdown.length === 0 ? (
                      <div className="py-8 text-center">
                        <PieChart
                          size={30}
                          className="mx-auto mb-3 text-slate-600"
                        />

                        <p className="text-sm text-slate-400">
                          No category expenditures yet.
                        </p>
                      </div>
                    ) : (
                      <div className="space-y-5">
                        {data.categoryBreakdown.map((item, index) => (
                          <div key={item.category}>
                            <div className="mb-2 flex items-center justify-between gap-3">
                              <div className="flex min-w-0 items-center gap-2">
                                <span
                                  className={`h-2.5 w-2.5 shrink-0 rounded-full ${
                                    CATEGORY_COLORS[
                                      index % CATEGORY_COLORS.length
                                    ]
                                  }`}
                                />

                                <span className="truncate text-sm font-medium text-slate-300">
                                  {item.category}
                                </span>
                              </div>

                              <div className="text-right">
                                <p className="text-sm font-semibold text-white">
                                  {formatCurrency(item.amount)}
                                </p>
                                <p className="text-xs text-slate-500">
                                  {item.percentage}%
                                </p>
                              </div>
                            </div>

                            <div className="h-2 overflow-hidden rounded-full bg-slate-800">
                              <motion.div
                                initial={{ width: 0 }}
                                animate={{
                                  width: `${Math.min(
                                    Number(item.percentage) || 0,
                                    100,
                                  )}%`,
                                }}
                                transition={{
                                  duration: 0.7,
                                  delay: index * 0.08,
                                }}
                                className={`h-full rounded-full ${
                                  CATEGORY_COLORS[
                                    index % CATEGORY_COLORS.length
                                  ]
                                }`}
                              />
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </motion.div>

                  {/* Financial insights */}
                  <motion.div
                    variants={itemVariants}
                    className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5 sm:p-6"
                  >
                    <div className="mb-6 flex items-center justify-between gap-2">
                      <div>
                        <h2 className="flex items-center gap-2 text-lg font-bold">
                          <Sparkles size={20} className="text-cyan-400" />
                          Financial Insights
                        </h2>

                        <p className="mt-1 text-xs text-slate-500">
                          Your spending overview
                        </p>
                      </div>

                      <span className="rounded-full border border-indigo-400/20 bg-indigo-500/10 px-2.5 py-1 text-xs font-semibold text-indigo-300">
                        Insights
                      </span>
                    </div>

                    <div className="space-y-5">
                      <div className="flex gap-3">
                        <div
                          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                            data.burnRate >= 85
                              ? "bg-rose-500/10 text-rose-400"
                              : "bg-emerald-500/10 text-emerald-400"
                          }`}
                        >
                          {data.burnRate >= 85 ? (
                            <AlertTriangle size={19} />
                          ) : (
                            <ShieldCheck size={19} />
                          )}
                        </div>

                        <div>
                          <h3 className="text-sm font-semibold text-white">
                            {data.burnRate > 100
                              ? "Budget Limit Exceeded"
                              : data.burnRate >= 85
                                ? "High Spending"
                                : "Good Spending Discipline"}
                          </h3>

                          <p className="mt-1 text-xs leading-5 text-slate-400">
                            {data.burnRate > 100
                              ? "Your spending has exceeded your total budget. Consider reducing non-essential expenses."
                              : data.burnRate >= 85
                                ? `You have used ${data.burnRate}% of your allocated budget. Monitor your remaining expenses.`
                                : `You still have ${formatCurrency(
                                    Math.max(0, data.remaining),
                                  )} available. Keep tracking your expenses.`}
                          </p>
                        </div>
                      </div>

                      {topCategory && (
                        <div className="flex gap-3 border-t border-slate-800 pt-5">
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-500/10 text-indigo-400">
                            <TrendingUp size={19} />
                          </div>

                          <div>
                            <h3 className="text-sm font-semibold text-white">
                              Highest Spending Category
                            </h3>

                            <p className="mt-1 text-xs leading-5 text-slate-400">
                              <span className="font-semibold text-indigo-300">
                                {topCategory.category}
                              </span>{" "}
                              accounts for {topCategory.percentage}% of your
                              recorded spending.
                            </p>
                          </div>
                        </div>
                      )}

                      <div className="flex gap-3 border-t border-slate-800 pt-5">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-cyan-500/10 text-cyan-400">
                          <Zap size={19} />
                        </div>

                        <div>
                          <h3 className="text-sm font-semibold text-white">
                            Smart Tip
                          </h3>

                          <p className="mt-1 text-xs leading-5 text-slate-400">
                            Record your purchases regularly to keep your budget
                            calculations accurate.
                          </p>
                        </div>
                      </div>
                    </div>
                  </motion.div>

                  {/* Quick shortcuts */}
                  <motion.div
                    variants={itemVariants}
                    className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5 sm:p-6"
                  >
                    <h2 className="mb-5 flex items-center gap-2 text-lg font-bold">
                      <Zap size={20} className="text-amber-400" />
                      Quick Shortcuts
                    </h2>

                    <div className="grid grid-cols-2 gap-3">
                      <button
                        onClick={handleOpenModal}
                        className="flex flex-col items-center gap-2 rounded-xl border border-slate-800 bg-slate-950/70 p-4 text-center transition hover:border-indigo-500/40 hover:bg-indigo-500/5"
                      >
                        <Plus size={21} className="text-indigo-400" />
                        <span className="text-xs font-semibold text-slate-300">
                          Add Expense
                        </span>
                      </button>

                      <Link
                        to="/createbudget"
                        className="flex flex-col items-center gap-2 rounded-xl border border-slate-800 bg-slate-950/70 p-4 text-center transition hover:border-violet-500/40 hover:bg-violet-500/5"
                      >
                        <Layers size={21} className="text-violet-400" />
                        <span className="text-xs font-semibold text-slate-300">
                          New Budget
                        </span>
                      </Link>

                      <Link
                        to="/budget"
                        className="flex flex-col items-center gap-2 rounded-xl border border-slate-800 bg-slate-950/70 p-4 text-center transition hover:border-cyan-500/40 hover:bg-cyan-500/5"
                      >
                        <Wallet size={21} className="text-cyan-400" />
                        <span className="text-xs font-semibold text-slate-300">
                          All Budgets
                        </span>
                      </Link>

                      <button
                        onClick={() => fetchDashboard(true)}
                        disabled={refreshing}
                        className="flex flex-col items-center gap-2 rounded-xl border border-slate-800 bg-slate-950/70 p-4 text-center transition hover:border-emerald-500/40 hover:bg-emerald-500/5 disabled:opacity-50"
                      >
                        <RefreshCw
                          size={21}
                          className={`text-emerald-400 ${
                            refreshing ? "animate-spin" : ""
                          }`}
                        />
                        <span className="text-xs font-semibold text-slate-300">
                          Sync Stats
                        </span>
                      </button>
                    </div>
                  </motion.div>
                </div>
              </section>
            </>
          )}
        </motion.div>
      </div>

      {/* Add Expense Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={(e) => {
              if (e.target === e.currentTarget) {
                setIsModalOpen(false);
              }
            }}
            className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-black/70 px-4 py-8 backdrop-blur-sm"
          >
            <motion.div
              initial={{ opacity: 0, y: 25, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 20, scale: 0.97 }}
              transition={{ duration: 0.25 }}
              className="my-auto w-full max-w-xl overflow-hidden rounded-2xl border border-slate-700 bg-slate-900 shadow-2xl shadow-black/40"
            >
              {/* Modal header */}
              <div className="flex items-center justify-between border-b border-slate-800 bg-gradient-to-r from-indigo-500/10 to-violet-500/10 p-5 sm:p-6">
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-500/10">
                    <ReceiptIcon />
                  </div>

                  <div>
                    <h2 className="text-lg font-bold text-white">
                      Quick Log Expense
                    </h2>
                    <p className="mt-1 text-xs text-slate-500">
                      Record a purchase against your budget
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="rounded-lg p-2 text-slate-400 transition hover:bg-white/5 hover:text-white"
                >
                  <X size={20} />
                </button>
              </div>

              <form
                onSubmit={handleModalSubmit}
                className="space-y-5 p-5 sm:p-6"
              >
                {modalError && (
                  <div className="flex items-center gap-2 rounded-xl border border-rose-500/20 bg-rose-500/10 p-3 text-sm text-rose-300">
                    <AlertTriangle size={17} />
                    {modalError}
                  </div>
                )}

                {/* Budget select */}
                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-300">
                    Select Budget
                  </label>

                  <div className="flex items-center gap-3 rounded-xl border border-slate-700 bg-slate-950/70 px-4 focus-within:border-indigo-500">
                    <Layers size={18} className="shrink-0 text-slate-500" />

                    <select
                      value={modalForm.budgetId}
                      onChange={(e) =>
                        setModalForm((prev) => ({
                          ...prev,
                          budgetId: e.target.value,
                        }))
                      }
                      required
                      className="w-full bg-transparent py-3.5 text-sm text-white outline-none"
                    >
                      <option value="" disabled className="bg-slate-900">
                        Choose a budget
                      </option>

                      {data.budgets.map((budget) => {
                        const categoryName =
                          budget.category?.category ||
                          budget.category?.name ||
                          "General";

                        const remaining =
                          (Number(budget.amount) || 0) -
                          (Number(budget.spent) || 0);

                        return (
                          <option
                            key={budget._id}
                            value={budget._id}
                            className="bg-slate-900"
                          >
                            {categoryName} — {formatCurrency(remaining)} left
                          </option>
                        );
                      })}
                    </select>
                  </div>
                </div>

                {/* Expense title */}
                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-300">
                    Expense Title
                  </label>

                  <div className="flex items-center gap-3 rounded-xl border border-slate-700 bg-slate-950/70 px-4 focus-within:border-indigo-500">
                    <ShoppingBag
                      size={18}
                      className="shrink-0 text-slate-500"
                    />

                    <input
                      type="text"
                      value={modalForm.title}
                      onChange={(e) =>
                        setModalForm((prev) => ({
                          ...prev,
                          title: e.target.value,
                        }))
                      }
                      placeholder="e.g. Grocery, Dinner, Shopping"
                      required
                      className="w-full bg-transparent py-3.5 text-sm text-white outline-none placeholder:text-slate-600"
                    />
                  </div>
                </div>

                {/* Amount and date */}
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <div>
                    <label className="mb-2 block text-sm font-medium text-slate-300">
                      Amount (₹)
                    </label>

                    <div className="flex items-center gap-3 rounded-xl border border-slate-700 bg-slate-950/70 px-4 focus-within:border-indigo-500">
                      <IndianRupee
                        size={18}
                        className="shrink-0 text-slate-500"
                      />

                      <input
                        type="number"
                        min="1"
                        step="any"
                        value={modalForm.amount}
                        onChange={(e) =>
                          setModalForm((prev) => ({
                            ...prev,
                            amount: e.target.value,
                          }))
                        }
                        placeholder="0.00"
                        required
                        className="w-full min-w-0 bg-transparent py-3.5 text-sm text-white outline-none placeholder:text-slate-600"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-medium text-slate-300">
                      Date
                    </label>

                    <div className="flex items-center gap-3 rounded-xl border border-slate-700 bg-slate-950/70 px-4 focus-within:border-indigo-500">
                      <Calendar size={18} className="shrink-0 text-slate-500" />

                      <input
                        type="date"
                        value={modalForm.date}
                        onChange={(e) =>
                          setModalForm((prev) => ({
                            ...prev,
                            date: e.target.value,
                          }))
                        }
                        required
                        className="w-full min-w-0 bg-transparent py-3.5 text-sm text-white outline-none"
                      />
                    </div>
                  </div>
                </div>

                {/* Optional note */}
                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-300">
                    Note (Optional)
                  </label>

                  <div className="flex items-center gap-3 rounded-xl border border-slate-700 bg-slate-950/70 px-4 focus-within:border-indigo-500">
                    <CreditCard size={18} className="shrink-0 text-slate-500" />

                    <input
                      type="text"
                      value={modalForm.note}
                      onChange={(e) =>
                        setModalForm((prev) => ({
                          ...prev,
                          note: e.target.value,
                        }))
                      }
                      placeholder="Add a short note..."
                      className="w-full bg-transparent py-3.5 text-sm text-white outline-none placeholder:text-slate-600"
                    />
                  </div>
                </div>

                {/* Modal actions */}
                <div className="flex flex-col-reverse gap-3 border-t border-slate-800 pt-5 sm:flex-row sm:justify-end">
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="rounded-xl border border-slate-700 px-5 py-3 text-sm font-semibold text-slate-300 transition hover:bg-white/5"
                  >
                    Cancel
                  </button>

                  <motion.button
                    whileTap={{ scale: 0.97 }}
                    type="submit"
                    disabled={modalSubmitting || data.budgets.length === 0}
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-500 to-violet-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-600/20 transition hover:from-indigo-400 hover:to-violet-500 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {modalSubmitting ? (
                      <>
                        <Loader2 size={17} className="animate-spin" />
                        Saving...
                      </>
                    ) : (
                      <>
                        <Plus size={17} />
                        Record Expense
                      </>
                    )}
                  </motion.button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

// Small icon component for modal heading
const ReceiptIcon = () => (
  <div className="flex items-center justify-center text-indigo-400">
    <ShoppingBag size={21} />
  </div>
);

export default Dashboard;
