import mongoose from "mongoose";

// Optional overrides for category page metadata.
const CategorySeoSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      trim: true,
      maxlength: [200, "عنوان سئو حداکثر 200 کاراکتر است"],
    },
    description: {
      type: String,
      trim: true,
      maxlength: [500, "توضیحات سئو حداکثر 5۰۰ کاراکتر است"],
    },
  },
  { _id: false },
);

const CategorySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "نام دسته‌بندی الزامی است"],
      trim: true,
      minlength: [2, "نام دسته‌بندی حداقل ۲ کاراکتر است"],
      maxlength: [100, "نام دسته‌بندی حداکثر ۱۰۰ کاراکتر است"],
    },

    // A globally unique slug identifies the public category URL.
    slug: {
      type: String,
      required: [true, "اسلاگ دسته‌بندی الزامی است"],
      unique: true,
      lowercase: true,
      trim: true,
    },

    description: {
      type: String,
      trim: true,
      default: "",
      maxlength: [900, "توضیحات دسته‌بندی حداکثر 900 کاراکتر است"],
    },

    image: {
      type: String,
      default: "",
    },

    isActive: {
      type: Boolean,
      default: true,
    },

    // Root categories have no parent. The index supports child lookups.
    parent: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Category",
      default: null,
      index: true,
    },

    seo: {
      type: CategorySeoSchema,
      default: undefined,
    },
  },
  { timestamps: true },
);

// Reuse the model during Next.js development hot reloads.
export default mongoose.models.Category ||
  mongoose.model("Category", CategorySchema);
