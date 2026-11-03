import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import API from "../apiclient/API";

import {
  Layers,
  Plus,
  X,
  Check,
  IndianRupee,
  Calendar,
  CalendarDays,
  Sparkles,
  AlertCircle,
  CheckCircle2,
  Wallet,
  Tag,
  ArrowRight,
} from "lucide-react";

const CreateBudget = () => {
  const [categories, setCategories] = useState([]);
  const [categoryLoader, setCategoryLoader] = useState(true);
  const [createCategory, setCreateCategory] = useState(false);

  const [createCategoryData, setCreateCategoryData] = useState({
    category: "",
  });

  // Budget form state
  const [budgetData, setBudgetData] = useState({
    category: "",
    amount: "",
    month: "",
    year: new Date().getFullYear().toString(),
  });

  const [statusMessage, setStatusMessage] = useState({
    type: "",
    text: "",
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isCategorySubmitting, setIsCategorySubmitting] = useState(false);

  // Common input styling
  const inputWrapperClass =
    "group flex items-center gap-3 rounded-xl border border-slate-700 bg-slate-950/70 px-4 transition duration-200 focus-within:border-indigo-400 focus-within:ring-4 focus-within:ring-indigo-500/10";

  const inputClass =
    "w-full min-w-0 bg-transparent py-3.5 text-sm text-white outline-none placeholder:text-slate-600";

  const labelClass = "mb-2 block text-sm font-medium text-slate-300";

  // Month options
  const months = [
    { value: 1, name: "January" },
    { value: 2, name: "February" },
    { value: 3, name: "March" },
    { value: 4, name: "April" },
    { value: 5, name: "May" },
    { value: 6, name: "June" },
    { value: 7, name: "July" },
    { value: 8, name: "August" },
    { value: 9, name: "September" },
    { value: 10, name: "October" },
    { value: 11, name: "November" },
    { value: 12, name: "December" },
  ];

  // Fetch categories
  const getCategories = async () => {
    try {
      const response = await API.get("/category/get");

      const categoryList = response.data.data || [];

      setCategories(categoryList);

      // Select first category automatically
      if (categoryList.length > 0) {
        setBudgetData((prev) => ({
          ...prev,
          category: prev.category || categoryList[0]._id,
        }));
      }
    } catch (err) {
      console.log(err.message);

      setStatusMessage({
        type: "error",
        text:
          err.response?.data?.message ||
          "Unable to load categories. Please try again.",
      });
    } finally {
      setCategoryLoader(false);
    }
  };

  useEffect(() => {
    getCategories();
  }, []);

  // Handle new category input
  const handleCategoryChange = (e) => {
    const { name, value } = e.target;

    setCreateCategoryData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Create new category
  const handleCategorySubmit = async (e) => {
    e.preventDefault();

    if (!createCategoryData.category.trim()) return;

    try {
      setIsCategorySubmitting(true);

      await API.post("/category/create", createCategoryData);

      await getCategories();

      setCreateCategoryData({
        category: "",
      });

      setCreateCategory(false);

      setStatusMessage({
        type: "success",
        text: "New category created successfully!",
      });
    } catch (err) {
      console.log(err.message);

      setStatusMessage({
        type: "error",
        text: err.response?.data?.message || "Failed to create category.",
      });
    } finally {
      setIsCategorySubmitting(false);
    }
  };

  // Handle budget input changes
  const handleChange = (e) => {
    const { name, value } = e.target;

    setBudgetData((prev) => ({
      ...prev,
      [name]: value,
    }));

    if (statusMessage.text) {
      setStatusMessage({
        type: "",
        text: "",
      });
    }
  };

  // Create budget API request
  const createBudget = async (dataToSubmit) => {
    try {
      setIsSubmitting(true);

      await API.post("/budget/create", dataToSubmit);

      setStatusMessage({
        type: "success",
        text: "Budget created successfully!",
      });

      setBudgetData({
        category: categories.length > 0 ? categories[0]._id : "",
        amount: "",
        month: "",
        year: new Date().getFullYear().toString(),
      });
    } catch (err) {
      console.log(err.message);

      setStatusMessage({
        type: "error",
        text: err.response?.data?.message || "Failed to create budget.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  // Validate and submit budget
  const submitBudget = (e) => {
    e.preventDefault();

    if (!budgetData.category) {
      setStatusMessage({
        type: "error",
        text: "Please select a category.",
      });
      return;
    }

    if (!budgetData.amount || Number(budgetData.amount) <= 0) {
      setStatusMessage({
        type: "error",
        text: "Please enter a valid amount.",
      });
      return;
    }

    if (!budgetData.month) {
      setStatusMessage({
        type: "error",
        text: "Please select a month.",
      });
      return;
    }

    if (!budgetData.year) {
      setStatusMessage({
        type: "error",
        text: "Please specify a year.",
      });
      return;
    }

    createBudget(budgetData);
  };

  return (
    <div className="relative min-h-screen overflow-hidden bg-slate-950 px-4 py-10 text-white sm:px-6 lg:px-10">
      {/* Background decoration */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -left-32 top-20 h-96 w-96 rounded-full bg-indigo-600/10 blur-[120px]" />

        <div className="absolute -bottom-32 -right-20 h-96 w-96 rounded-full bg-violet-600/10 blur-[120px]" />
      </div>

      {/* Main content */}
      <div className="relative mx-auto max-w-3xl">
        <motion.div
          initial={{ opacity: 0, y: 25 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: "easeOut" }}
          className="overflow-hidden rounded-3xl border border-white/10 bg-slate-900/70 shadow-2xl shadow-black/30 backdrop-blur-xl"
        >
          {/* Card header */}
          <div className="border-b border-white/10 bg-gradient-to-r from-indigo-500/10 via-transparent to-violet-500/10 px-5 py-7 sm:px-8 sm:py-8">
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-600 shadow-lg shadow-indigo-500/20">
              <Wallet size={24} className="text-white" />
            </div>

            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-indigo-400/20 bg-indigo-400/10 px-3 py-1.5 text-xs font-medium text-indigo-300">
              <Sparkles size={14} />
              Manage your finances
            </div>

            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
              Create Budget
            </h1>

            <p className="mt-2 max-w-lg text-sm leading-6 text-slate-400">
              Define spending limits for different categories and stay
              financially on track.
            </p>
          </div>

          {/* Form content */}
          <div className="p-5 sm:p-8">
            {/* Status message */}
            <AnimatePresence>
              {statusMessage.text && (
                <motion.div
                  initial={{ opacity: 0, y: -10, height: 0 }}
                  animate={{ opacity: 1, y: 0, height: "auto" }}
                  exit={{ opacity: 0, y: -10, height: 0 }}
                  transition={{ duration: 0.25 }}
                  className="mb-6 overflow-hidden"
                >
                  <div
                    role="alert"
                    className={`flex items-start gap-3 rounded-xl border p-4 text-sm ${
                      statusMessage.type === "success"
                        ? "border-emerald-500/20 bg-emerald-500/10 text-emerald-300"
                        : "border-rose-500/20 bg-rose-500/10 text-rose-300"
                    }`}
                  >
                    {statusMessage.type === "success" ? (
                      <CheckCircle2 size={19} className="mt-0.5 shrink-0" />
                    ) : (
                      <AlertCircle size={19} className="mt-0.5 shrink-0" />
                    )}

                    <span>{statusMessage.text}</span>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <form onSubmit={submitBudget} className="space-y-6">
              {/* Category selection */}
              <div>
                <div className="mb-2 flex flex-wrap items-center justify-between gap-3">
                  <label htmlFor="budget-category" className={labelClass}>
                    Budget Category
                  </label>

                  <motion.button
                    type="button"
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.96 }}
                    onClick={() => setCreateCategory((prev) => !prev)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-indigo-400/20 bg-indigo-500/10 px-3 py-2 text-xs font-semibold text-indigo-300 transition hover:bg-indigo-500/20"
                  >
                    {createCategory ? (
                      <>
                        <X size={15} />
                        Close
                      </>
                    ) : (
                      <>
                        <Plus size={15} />
                        New Category
                      </>
                    )}
                  </motion.button>
                </div>

                <div className={inputWrapperClass}>
                  <Layers
                    size={19}
                    className="shrink-0 text-slate-500 group-focus-within:text-indigo-400"
                  />

                  {categoryLoader ? (
                    <select
                      id="budget-category"
                      disabled
                      value=""
                      className={`${inputClass} cursor-not-allowed`}
                    >
                      <option value="">Loading categories...</option>
                    </select>
                  ) : categories.length === 0 ? (
                    <select
                      id="budget-category"
                      disabled
                      value=""
                      className={`${inputClass} cursor-not-allowed`}
                    >
                      <option value="">
                        No categories found. Create one first!
                      </option>
                    </select>
                  ) : (
                    <select
                      id="budget-category"
                      name="category"
                      value={budgetData.category}
                      onChange={handleChange}
                      required
                      className={`${inputClass} cursor-pointer`}
                    >
                      <option value="" disabled className="bg-slate-900">
                        Select a category
                      </option>

                      {categories.map((cat) => (
                        <option
                          key={cat._id}
                          value={cat._id}
                          className="bg-slate-900 text-white"
                        >
                          {cat.category}
                        </option>
                      ))}
                    </select>
                  )}
                </div>

                {/* Inline category creation */}
                <AnimatePresence>
                  {createCategory && (
                    <motion.div
                      initial={{ opacity: 0, height: 0, y: -8 }}
                      animate={{ opacity: 1, height: "auto", y: 0 }}
                      exit={{ opacity: 0, height: 0, y: -8 }}
                      transition={{ duration: 0.3 }}
                      className="overflow-hidden"
                    >
                      <div className="mt-4 rounded-2xl border border-indigo-400/20 bg-indigo-500/5 p-4 sm:p-5">
                        <div className="mb-3 flex items-center gap-2">
                          <Tag size={17} className="text-indigo-400" />

                          <span className="text-sm font-semibold text-slate-200">
                            Create a new category
                          </span>
                        </div>

                        <input
                          type="text"
                          name="category"
                          value={createCategoryData.category}
                          onChange={handleCategoryChange}
                          placeholder="e.g. Groceries, Entertainment, Rent"
                          minLength={2}
                          maxLength={40}
                          required
                          className="w-full rounded-xl border border-slate-700 bg-slate-950/80 px-4 py-3 text-sm text-white outline-none transition placeholder:text-slate-600 focus:border-indigo-400 focus:ring-4 focus:ring-indigo-500/10"
                        />

                        <div className="mt-4 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
                          <button
                            type="button"
                            onClick={() => {
                              setCreateCategory(false);
                              setCreateCategoryData({ category: "" });
                            }}
                            className="rounded-xl border border-slate-700 px-4 py-2.5 text-sm font-medium text-slate-300 transition hover:bg-white/5 hover:text-white"
                          >
                            Cancel
                          </button>

                          <motion.button
                            type="button"
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.97 }}
                            onClick={handleCategorySubmit}
                            disabled={
                              isCategorySubmitting ||
                              !createCategoryData.category.trim()
                            }
                            className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-500 to-violet-600 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-indigo-600/20 transition hover:from-indigo-400 hover:to-violet-500 disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            {isCategorySubmitting ? (
                              <>
                                <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                                Saving...
                              </>
                            ) : (
                              <>
                                <Check size={16} />
                                Save Category
                              </>
                            )}
                          </motion.button>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Budget amount */}
              <div>
                <label htmlFor="budget-amount" className={labelClass}>
                  Budget Amount
                </label>

                <div className={inputWrapperClass}>
                  <IndianRupee
                    size={19}
                    className="shrink-0 text-slate-500 group-focus-within:text-indigo-400"
                  />

                  <input
                    id="budget-amount"
                    type="number"
                    name="amount"
                    step="any"
                    min="1"
                    value={budgetData.amount}
                    onChange={handleChange}
                    placeholder="e.g. 5000"
                    required
                    className={inputClass}
                  />
                </div>

                <p className="mt-2 text-xs text-slate-500">
                  Enter the maximum amount you want to spend in this category.
                </p>
              </div>

              {/* Month and year */}
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                {/* Month */}
                <div>
                  <label htmlFor="budget-month" className={labelClass}>
                    Month
                  </label>

                  <div className={inputWrapperClass}>
                    <Calendar
                      size={19}
                      className="shrink-0 text-slate-500 group-focus-within:text-indigo-400"
                    />

                    <select
                      id="budget-month"
                      name="month"
                      value={budgetData.month}
                      onChange={handleChange}
                      required
                      className={`${inputClass} cursor-pointer`}
                    >
                      <option value="" disabled className="bg-slate-900">
                        Select Month
                      </option>

                      {months.map((m) => (
                        <option
                          key={m.value}
                          value={m.value}
                          className="bg-slate-900 text-white"
                        >
                          {m.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Year */}
                <div>
                  <label htmlFor="budget-year" className={labelClass}>
                    Year
                  </label>

                  <div className={inputWrapperClass}>
                    <CalendarDays
                      size={19}
                      className="shrink-0 text-slate-500 group-focus-within:text-indigo-400"
                    />

                    <input
                      id="budget-year"
                      type="number"
                      name="year"
                      min="2020"
                      max="2100"
                      value={budgetData.year}
                      onChange={handleChange}
                      placeholder="YYYY"
                      required
                      className={inputClass}
                    />
                  </div>
                </div>
              </div>

              {/* Submit budget */}
              <motion.button
                whileHover={!isSubmitting ? { scale: 1.01 } : {}}
                whileTap={!isSubmitting ? { scale: 0.98 } : {}}
                type="submit"
                disabled={isSubmitting || categoryLoader}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-500 to-violet-600 px-5 py-3.5 font-semibold text-white shadow-lg shadow-indigo-600/20 transition hover:from-indigo-400 hover:to-violet-500 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isSubmitting ? (
                  <>
                    <span className="h-5 w-5 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                    Creating Budget...
                  </>
                ) : (
                  <>
                    <Sparkles size={18} />
                    Create Budget
                    <ArrowRight size={18} />
                  </>
                )}
              </motion.button>
            </form>
          </div>
        </motion.div>

        {/* Bottom helper text */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4, duration: 0.5 }}
          className="mt-6 flex items-center justify-center gap-2 text-center text-xs text-slate-500"
        >
          <CheckCircle2 size={15} className="text-emerald-400" />
          Plan your spending and keep your finances organized.
        </motion.div>
      </div>
    </div>
  );
};

export default CreateBudget;
