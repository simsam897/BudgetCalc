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
  ArrowRight,
  Trash2,
  ChevronDown,
  Tag,
} from "lucide-react";

const CreateBudget = () => {
  const [categories, setCategories] = useState([]);
  const [categoryLoader, setCategoryLoader] = useState(true);

  // Category modal state
  const [createCategory, setCreateCategory] = useState(false);
  const [createCategoryData, setCreateCategoryData] = useState({
    category: "",
  });
  const [isCategorySubmitting, setIsCategorySubmitting] = useState(false);

  // Dropdown state
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [deletingCategory, setDeletingCategory] = useState(null);

  // Budget form state
  const [budgetData, setBudgetData] = useState({
    category: "",
    amount: "",
    month: "",
    year: new Date().getFullYear().toString(),
  });

  // Status message
  const [statusMessage, setStatusMessage] = useState({
    type: "",
    text: "",
  });

  const [isSubmitting, setIsSubmitting] = useState(false);

  // Common field styling
  const inputWrapperClass =
    "group flex h-[52px] items-center gap-3 rounded-xl border border-slate-700 bg-slate-950/70 px-4 transition duration-200 focus-within:border-indigo-400 focus-within:ring-4 focus-within:ring-indigo-500/10";

  const inputClass =
    "h-full w-full min-w-0 bg-transparent text-sm text-white outline-none placeholder:text-slate-600";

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

  // Fetch categories belonging to the logged-in user
  const getCategories = async () => {
    try {
      const response = await API.get("/category/get");

      const categoryList = response.data.data || [];

      setCategories(categoryList);

      // Keep the selected category if it still exists
      setBudgetData((prev) => {
        const selectedCategoryExists = categoryList.some(
          (cat) => cat._id === prev.category,
        );

        return {
          ...prev,
          category: selectedCategoryExists
            ? prev.category
            : categoryList[0]?._id || "",
        };
      });

      return categoryList;
    } catch (err) {
      console.log(
        "Category fetching error:",
        err.response?.data || err.message,
      );

      setStatusMessage({
        type: "error",
        text:
          err.response?.data?.message ||
          "Unable to load categories. Please try again.",
      });

      return [];
    } finally {
      setCategoryLoader(false);
    }
  };

  useEffect(() => {
    getCategories();
  }, []);

  // Handle budget input changes
  const handleChange = (e) => {
    const { name, value } = e.target;

    setBudgetData((prev) => ({
      ...prev,
      [name]: value,
    }));

    setStatusMessage({
      type: "",
      text: "",
    });
  };

  // Handle category input changes
  const handleCategoryChange = (e) => {
    const { name, value } = e.target;

    setCreateCategoryData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Open category modal
  const openCategoryModal = () => {
    setDropdownOpen(false);
    setCreateCategoryData({ category: "" });
    setStatusMessage({ type: "", text: "" });
    setCreateCategory(true);
  };

  // Close category modal
  const closeCategoryModal = () => {
    if (isCategorySubmitting) return;

    setCreateCategory(false);
    setCreateCategoryData({ category: "" });
  };

  // Create new category
  const handleCategorySubmit = async (e) => {
    e.preventDefault();

    const categoryName = createCategoryData.category.trim();

    if (!categoryName) {
      setStatusMessage({
        type: "error",
        text: "Please enter a category name.",
      });
      return;
    }

    try {
      setIsCategorySubmitting(true);
      setStatusMessage({ type: "", text: "" });

      // Backend gets user ID from req.user._id
      await API.post("/category/create", {
        category: categoryName,
      });

      // Fetch updated categories
      const updatedCategories = await getCategories();

      // Find newly created category
      const newCategory = updatedCategories.find(
        (cat) => cat.category?.toLowerCase() === categoryName.toLowerCase(),
      );

      // Automatically select the new category
      if (newCategory) {
        setBudgetData((prev) => ({
          ...prev,
          category: newCategory._id,
        }));
      }

      setCreateCategoryData({ category: "" });
      setCreateCategory(false);

      setStatusMessage({
        type: "success",
        text: "New category created successfully!",
      });
    } catch (err) {
      console.log(
        "Category creation error:",
        err.response?.data || err.message,
      );

      setStatusMessage({
        type: "error",
        text: err.response?.data?.message || "Failed to create category.",
      });
    } finally {
      setIsCategorySubmitting(false);
    }
  };

  // Delete category
  const handleDeleteCategory = async (categoryId) => {
    const shouldDelete = window.confirm(
      "Are you sure you want to delete this category?",
    );

    if (!shouldDelete) return;

    try {
      setDeletingCategory(categoryId);
      setStatusMessage({ type: "", text: "" });

      // Delete category using its MongoDB ID
      await API.delete(`/category/delete/${categoryId}`);

      // Update frontend category list
      const updatedCategories = categories.filter(
        (cat) => cat._id !== categoryId,
      );

      setCategories(updatedCategories);

      // If deleted category was selected, select another one
      if (budgetData.category === categoryId) {
        setBudgetData((prev) => ({
          ...prev,
          category: updatedCategories[0]?._id || "",
        }));
      }

      setStatusMessage({
        type: "success",
        text: "Category deleted successfully!",
      });
    } catch (err) {
      console.log(
        "Category deletion error:",
        err.response?.data || err.message,
      );

      setStatusMessage({
        type: "error",
        text: err.response?.data?.message || "Failed to delete category.",
      });
    } finally {
      setDeletingCategory(null);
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

      setBudgetData((prev) => ({
        ...prev,
        amount: "",
        month: "",
        year: new Date().getFullYear().toString(),
      }));
    } catch (err) {
      console.log("Budget creation error:", err.response?.data || err.message);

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

    if (
      !budgetData.amount ||
      !Number.isFinite(Number(budgetData.amount)) ||
      Number(budgetData.amount) <= 0
    ) {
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

    const year = Number(budgetData.year);

    if (
      !budgetData.year ||
      !Number.isInteger(year) ||
      year < 2020 ||
      year > 2100
    ) {
      setStatusMessage({
        type: "error",
        text: "Please enter a valid year between 2020 and 2100.",
      });
      return;
    }

    createBudget({
      ...budgetData,
      amount: Number(budgetData.amount),
      month: Number(budgetData.month),
      year,
    });
  };

  const selectedCategory = categories.find(
    (cat) => cat._id === budgetData.category,
  );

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
          {/* Header */}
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
                  <label className={labelClass}>Budget Category</label>

                  <motion.button
                    type="button"
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.96 }}
                    onClick={openCategoryModal}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-indigo-400/20 bg-indigo-500/10 px-3 py-2 text-xs font-semibold text-indigo-300 transition hover:bg-indigo-500/20"
                  >
                    <Plus size={15} />
                    New Category
                  </motion.button>
                </div>

                {/* Custom category dropdown */}
                <div className="relative">
                  <button
                    type="button"
                    disabled={categoryLoader || categories.length === 0}
                    onClick={() => setDropdownOpen((prev) => !prev)}
                    className={`${inputWrapperClass} w-full cursor-pointer text-left disabled:cursor-not-allowed disabled:opacity-60`}
                  >
                    <Layers size={19} className="shrink-0 text-slate-500" />

                    <span className="flex-1 truncate text-left text-sm text-white">
                      {categoryLoader
                        ? "Loading categories..."
                        : selectedCategory?.category || "Select a category"}
                    </span>

                    <ChevronDown
                      size={18}
                      className={`shrink-0 text-slate-400 transition-transform ${
                        dropdownOpen ? "rotate-180" : ""
                      }`}
                    />
                  </button>

                  {/* Dropdown options */}
                  <AnimatePresence>
                    {dropdownOpen && (
                      <motion.div
                        initial={{ opacity: 0, y: -8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -8 }}
                        className="absolute left-0 right-0 top-full z-30 mt-2 max-h-64 overflow-y-auto rounded-xl border border-slate-700 bg-slate-900 p-2 shadow-2xl"
                      >
                        {categories.map((cat) => (
                          <div
                            key={cat._id}
                            className={`mb-1 flex items-center justify-between gap-2 rounded-lg px-3 py-2 transition ${
                              budgetData.category === cat._id
                                ? "bg-indigo-500/15"
                                : "hover:bg-white/5"
                            }`}
                          >
                            {/* Select category */}
                            <button
                              type="button"
                              onClick={() => {
                                setBudgetData((prev) => ({
                                  ...prev,
                                  category: cat._id,
                                }));

                                setDropdownOpen(false);
                              }}
                              className="flex min-w-0 flex-1 items-center gap-2 text-left text-sm text-slate-200"
                            >
                              <span className="truncate">{cat.category}</span>

                              {budgetData.category === cat._id && (
                                <Check
                                  size={16}
                                  className="shrink-0 text-indigo-400"
                                />
                              )}
                            </button>

                            {/* Delete category */}
                            <button
                              type="button"
                              disabled={deletingCategory === cat._id}
                              onClick={() => handleDeleteCategory(cat._id)}
                              title="Delete category"
                              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-rose-400 transition hover:bg-rose-500/15 hover:text-rose-300 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                              {deletingCategory === cat._id ? (
                                <span className="h-4 w-4 animate-spin rounded-full border-2 border-rose-400/30 border-t-rose-400" />
                              ) : (
                                <Trash2 size={16} />
                              )}
                            </button>
                          </div>
                        ))}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                {!categoryLoader && categories.length === 0 && (
                  <p className="mt-2 text-xs text-amber-400">
                    No categories found. Create a new category to continue.
                  </p>
                )}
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

      {/* New Category Modal */}
      <AnimatePresence>
        {createCategory && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeCategoryModal}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 px-4 py-6 backdrop-blur-sm"
          >
            <motion.div
              initial={{ opacity: 0, y: 25, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 20, scale: 0.95 }}
              transition={{ duration: 0.2 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md overflow-hidden rounded-2xl border border-white/10 bg-slate-900 shadow-2xl shadow-black/50"
            >
              {/* Modal header */}
              <div className="flex items-center justify-between border-b border-white/10 px-5 py-5 sm:px-6">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-500/15 text-indigo-400">
                    <Tag size={20} />
                  </div>

                  <div>
                    <h2 className="text-lg font-semibold text-white">
                      New Category
                    </h2>

                    <p className="mt-0.5 text-xs text-slate-400">
                      Add a category for your budget.
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={closeCategoryModal}
                  disabled={isCategorySubmitting}
                  className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-400 transition hover:bg-white/10 hover:text-white disabled:opacity-50"
                >
                  <X size={19} />
                </button>
              </div>

              {/* Modal form */}
              <form
                onSubmit={handleCategorySubmit}
                className="space-y-5 p-5 sm:p-6"
              >
                <div>
                  <label htmlFor="new-category" className={labelClass}>
                    Category Name
                  </label>

                  <div className={inputWrapperClass}>
                    <Tag size={18} className="shrink-0 text-slate-500" />

                    <input
                      id="new-category"
                      type="text"
                      name="category"
                      value={createCategoryData.category}
                      onChange={handleCategoryChange}
                      placeholder="e.g. Groceries"
                      maxLength={40}
                      autoFocus
                      required
                      className={inputClass}
                    />
                  </div>

                  <p className="mt-2 text-xs text-slate-500">
                    Choose a short, easy-to-recognize category name.
                  </p>
                </div>

                {/* Modal actions */}
                <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                  <button
                    type="button"
                    onClick={closeCategoryModal}
                    disabled={isCategorySubmitting}
                    className="rounded-xl border border-slate-700 px-5 py-3 text-sm font-medium text-slate-300 transition hover:bg-white/5 disabled:opacity-50"
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    disabled={
                      isCategorySubmitting ||
                      !createCategoryData.category.trim()
                    }
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-500 to-violet-600 px-5 py-3 text-sm font-semibold text-white transition hover:from-indigo-400 hover:to-violet-500 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {isCategorySubmitting ? (
                      <>
                        <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                        Creating...
                      </>
                    ) : (
                      <>
                        <Plus size={17} />
                        Create Category
                      </>
                    )}
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default CreateBudget;
