import { useEffect, useState } from "react";
import API from "../apiclient/API";
import { Link, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "motion/react";
import {
  Wallet,
  Plus,
  Calendar,
  Layers,
  ArrowRight,
  CheckCircle,
  Clock,
  IndianRupee,
  TrendingUp,
  Sparkles,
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
    transition: { staggerChildren: 0.1 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.45, ease: "easeOut" },
  },
};

const Budget = () => {
  const [budget, setBudget] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const getBudget = async () => {
    try {
      setLoading(true);
      const response = await API.get("/budget/getallbudgets");
      setBudget(response.data.budget || []);
    } catch (err) {
      console.log(err.message);
      setBudget([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getBudget();
  }, []);

  const handleClick = (budgetId) => {
    navigate(`/budget/${budgetId}`);
  };

  const totalAllocated = budget.reduce(
    (acc, item) => acc + (Number(item.amount) || 0),
    0,
  );

  const activeCount = budget.filter((b) => !b.isDone).length;
  const completedCount = budget.filter((b) => b.isDone).length;

  const formatAmount = (amount) => Number(amount || 0).toLocaleString("en-IN");

  const primaryButton =
    "inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-500 to-violet-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-950/40 transition-all duration-300 hover:-translate-y-0.5 hover:from-indigo-400 hover:to-violet-500 hover:shadow-indigo-500/20";

  const statCard =
    "rounded-2xl border border-slate-700/80 bg-slate-900/70 p-5 shadow-xl shadow-black/10 backdrop-blur-xl transition-all duration-300 hover:border-indigo-500/40 hover:shadow-indigo-950/30";

  return (
    <div className="relative min-h-screen overflow-hidden bg-slate-950 px-4 py-8 text-white sm:px-6 lg:px-8">
      {/* Background decoration */}
      <div className="pointer-events-none absolute -left-40 top-20 h-96 w-96 rounded-full bg-indigo-600/10 blur-[120px]" />
      <div className="pointer-events-none absolute -right-40 top-80 h-96 w-96 rounded-full bg-violet-600/10 blur-[120px]" />

      <div className="relative z-10 mx-auto max-w-7xl">
        {/* Header */}
        <motion.div
          variants={itemVariants}
          initial="hidden"
          animate="visible"
          className="mb-9 flex flex-col justify-between gap-5 sm:flex-row sm:items-center"
        >
          <div>
            <div className="mb-3 flex items-center gap-2">
              <span className="rounded-full border border-indigo-500/30 bg-indigo-500/10 px-3 py-1 text-xs font-semibold text-indigo-300">
                Your finances
              </span>
              <Sparkles size={15} className="text-violet-400" />
            </div>

            <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
              Budget Overview
            </h1>

            <p className="mt-2 text-sm text-slate-400 sm:text-base">
              Review and manage all your category spending targets.
            </p>
          </div>

          <Link to="/createbudget" className={primaryButton}>
            <Plus size={18} />
            New Budget
          </Link>
        </motion.div>

        {/* Statistics */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="mb-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3"
        >
          {/* Total Allocated */}
          <motion.div
            variants={itemVariants}
            whileHover={{ y: -5 }}
            className={statCard}
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-400">
                  Total Allocated
                </p>
                <h2 className="mt-2 text-2xl font-bold text-white">
                  ₹{formatAmount(totalAllocated)}
                </h2>
              </div>

              <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-indigo-500/20 bg-indigo-500/10 text-indigo-400">
                <IndianRupee size={23} />
              </div>
            </div>

            <div className="mt-4 flex items-center gap-2 text-xs font-medium text-indigo-400">
              <TrendingUp size={14} />
              Across all your budgets
            </div>
          </motion.div>

          {/* Total Budgets */}
          <motion.div
            variants={itemVariants}
            whileHover={{ y: -5 }}
            className={statCard}
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-400">
                  Total Budgets
                </p>
                <h2 className="mt-2 text-2xl font-bold text-white">
                  {budget.length}
                </h2>
              </div>

              <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-violet-500/20 bg-violet-500/10 text-violet-400">
                <Layers size={23} />
              </div>
            </div>

            <div className="mt-4 text-xs font-medium text-slate-500">
              All created budget plans
            </div>
          </motion.div>

          {/* Active Budgets */}
          <motion.div
            variants={itemVariants}
            whileHover={{ y: -5 }}
            className={statCard}
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-400">
                  Active Budgets
                </p>
                <h2 className="mt-2 text-2xl font-bold text-white">
                  {activeCount}
                </h2>
              </div>

              <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-cyan-500/20 bg-cyan-500/10 text-cyan-400">
                <Clock size={23} />
              </div>
            </div>

            <div className="mt-4 text-xs font-medium text-slate-500">
              {completedCount} completed budgets
            </div>
          </motion.div>
        </motion.div>

        {/* Budget Section */}
        <div>
          <div className="mb-6 flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-white">Your Budgets</h2>
              <p className="mt-1 text-sm text-slate-400">
                {budget.length} budget{budget.length !== 1 ? "s" : ""} available
              </p>
            </div>

            {budget.length > 0 && (
              <div className="hidden items-center gap-2 rounded-lg border border-slate-700 bg-slate-900/70 px-3 py-2 text-xs font-medium text-slate-400 sm:flex">
                <Layers size={14} className="text-indigo-400" />
                Budget collection
              </div>
            )}
          </div>

          <AnimatePresence mode="wait">
            {loading ? (
              <motion.div
                key="loading"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex min-h-[300px] flex-col items-center justify-center rounded-2xl border border-slate-700/80 bg-slate-900/70"
              >
                <div className="h-10 w-10 animate-spin rounded-full border-4 border-indigo-500/20 border-t-indigo-500" />
                <p className="mt-4 text-sm font-medium text-slate-400">
                  Loading your budgets...
                </p>
              </motion.div>
            ) : budget.length === 0 ? (
              <motion.div
                key="empty"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="flex min-h-[350px] flex-col items-center justify-center rounded-2xl border border-dashed border-indigo-500/30 bg-slate-900/70 px-6 py-12 text-center shadow-xl shadow-black/10"
              >
                <div className="flex h-20 w-20 items-center justify-center rounded-2xl border border-indigo-500/20 bg-gradient-to-br from-indigo-500/10 to-violet-500/10 text-indigo-400">
                  <Wallet size={36} />
                </div>

                <h3 className="mt-5 text-xl font-bold text-white">
                  No Budgets Created Yet
                </h3>

                <p className="mt-2 max-w-md text-sm leading-6 text-slate-400">
                  You haven't set up any budget targets. Create a budget for
                  groceries, bills, or entertainment to track your spending.
                </p>

                <Link to="/createbudget" className={`${primaryButton} mt-6`}>
                  <Plus size={18} />
                  Create Your First Budget
                </Link>
              </motion.div>
            ) : (
              <motion.div
                key="budgets"
                variants={containerVariants}
                initial="hidden"
                animate="visible"
                className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3"
              >
                {budget.map((bud) => {
                  const monthName =
                    MONTH_NAMES[bud.month] || `Month ${bud.month}`;

                  const categoryName =
                    bud.category?.category ||
                    bud.category?.name ||
                    "Uncategorized";

                  return (
                    <motion.div
                      key={bud._id}
                      variants={itemVariants}
                      whileHover={{ y: -6, scale: 1.01 }}
                      whileTap={{ scale: 0.99 }}
                      onClick={() => handleClick(bud._id)}
                      className="group cursor-pointer overflow-hidden rounded-2xl border border-slate-700/80 bg-slate-900/70 shadow-xl shadow-black/10 backdrop-blur-xl transition-all duration-300 hover:border-indigo-500/50 hover:shadow-lg hover:shadow-indigo-950/40"
                    >
                      {/* Top accent */}
                      <div
                        className={`h-1.5 w-full ${
                          bud.isDone
                            ? "bg-gradient-to-r from-emerald-500 to-teal-400"
                            : "bg-gradient-to-r from-indigo-500 to-violet-600"
                        }`}
                      />

                      <div className="p-5">
                        {/* Category and period */}
                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <span className="inline-flex items-center gap-1.5 rounded-lg border border-indigo-500/20 bg-indigo-500/10 px-3 py-1.5 text-xs font-semibold text-indigo-300">
                            <Layers size={13} />
                            {categoryName}
                          </span>

                          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-400">
                            <Calendar size={14} className="text-slate-500" />
                            {monthName} {bud.year}
                          </span>
                        </div>

                        {/* Amount */}
                        <div className="mt-7">
                          <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
                            Allocated Limit
                          </p>

                          <div className="mt-2 flex items-center gap-1 text-3xl font-bold tracking-tight text-white">
                            <span className="text-xl text-slate-400">₹</span>
                            {formatAmount(bud.amount)}
                          </div>
                        </div>

                        <div className="my-5 border-t border-slate-700/70" />

                        {/* Footer */}
                        <div className="flex items-center justify-between gap-2">
                          <span
                            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold ${
                              bud.isDone
                                ? "border-emerald-500/20 bg-emerald-500/10 text-emerald-400"
                                : "border-amber-500/20 bg-amber-500/10 text-amber-400"
                            }`}
                          >
                            {bud.isDone ? (
                              <>
                                <CheckCircle size={13} />
                                Completed
                              </>
                            ) : (
                              <>
                                <Clock size={13} />
                                Active
                              </>
                            )}
                          </span>

                          <span className="inline-flex items-center gap-1 text-sm font-semibold text-indigo-400 transition-all group-hover:gap-2 group-hover:text-violet-400">
                            View Details
                            <ArrowRight
                              size={15}
                              className="transition-transform group-hover:translate-x-1"
                            />
                          </span>
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
};

export default Budget;
