import mongoose from "mongoose";

const { Schema } = mongoose;

const ProductFeatureSchema = new Schema(
  {
    title: {
      type: String,
      required: [true, "عنوان ویژگی الزامی است"],
      trim: true,
      maxlength: 120,
    },
    value: {
      type: String,
      required: [true, "مقدار ویژگی الزامی است"],
      trim: true,
      maxlength: 500,
    },
  },
  { _id: false }
);

const ProductSeoSchema = new Schema(
  {
    title: {
      type: String,
      trim: true,
      maxlength: 70,
      default: "",
    },
    description: {
      type: String,
      trim: true,
      maxlength: 170,
      default: "",
    },
  },
  { _id: false }
);

const ProductRatingSchema = new Schema(
  {
    // Store only genuine ratings submitted by customers.
    average: {
      type: Number,
      min: 0,
      max: 5,
      default: null,
    },
    count: {
      type: Number,
      min: 0,
      default: 0,
    },
  },
  { _id: false }
);

const ProductSchema = new Schema(
  {
    name: {
      type: String,
      required: [true, "نام محصول الزامی است"],
      trim: true,
      maxlength: 200,
    },

    // A readable slug improves URL clarity but does not guarantee rankings.
    slug: {
      type: String,
      required: [true, "اسلاگ محصول الزامی است"],
      trim: true,
      lowercase: true,
      maxlength: 220,
    },

    description: {
      type: String,
      trim: true,
      default: "",
      maxlength: 10000,
    },

    summary: {
      type: String,
      trim: true,
      default: "",
      maxlength: 500,
    },

    seo: {
      type: ProductSeoSchema,
      default: () => ({}),
    },

    // Accepts relative paths (/uploads/...) or full URLs (http:// or https://)
    images: {
      type: [
        {
          type: String,
          trim: true,
        },
      ],
      default: [],
      validate: {
        validator(images) {
          if (!Array.isArray(images)) return false;
          return images.every((image) => {
            if (typeof image !== "string" || !image.trim()) return false;
            
            // پذیرش مسیرهای نسبی آپلود شده در سرور
            if (image.startsWith("/")) return true;

            // پذیرش URL‌های کامل اینترنتی
            try {
              const url = new URL(image);
              return url.protocol === "https:" || url.protocol === "http:";
            } catch {
              return false;
            }
          });
        },
        message: "آدرس تصاویر باید URL معتبر یا مسیر معتبر در سرور باشد",
      },
    },

    // Prices are stored in IRR (rial), not toman.
    price: {
      type: Number,
      required: [true, "قیمت محصول الزامی است"],
      min: [0, "قیمت نمی‌تواند منفی باشد"],
    },

    // Set this only when a real active sale price exists.
    salePrice: {
      type: Number,
      default: null,
      min: [0, "قیمت تخفیف نمی‌تواند منفی باشد"],
      validate: {
        validator(value) {
          return value == null || value < this.price;
        },
        message: "قیمت تخفیف باید کمتر از قیمت اصلی باشد",
      },
    },

    stock: {
      type: Number,
      required: [true, "موجودی محصول الزامی است"],
      default: 0,
      min: [0, "موجودی نمی‌تواند منفی باشد"],
      validate: {
        validator(value) {
          return Number.isInteger(value);
        },
        message: "موجودی باید عدد صحیح باشد",
      },
    },

    // Category is optional here; make it required if every product must have one.
    category: {
      type: Schema.Types.ObjectId,
      ref: "Category",
      required: [true, "دسته‌بندی محصول الزامی است"],
      default: null,
      index: true,
    },

    // Keep this empty when the brand is unknown; do not invent a brand.
    brand: {
      type: String,
      trim: true,
      default: "",
      maxlength: 120,
    },

    sku: {
      type: String,
      trim: true,
      default: "",
      maxlength: 100,
    },

    features: {
      type: [ProductFeatureSchema],
      default: [],
    },

    // These values should be calculated from genuine customer reviews.
    rating: {
      type: ProductRatingSchema,
      default: () => ({}),
    },

    isActive: {
      type: Boolean,
      default: true,
      index: true,
    },

    sold: {
      type: Number,
      default: 0,
      min: 0,
    },

    createdBy: {
      type: Schema.Types.ObjectId,
      ref: "Users",
      required: [true, "کاربر ثبت‌کننده الزامی است"],
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

// Enforce unique product URLs.
ProductSchema.index({ slug: 1 }, { unique: true });

// Support common product listing queries.
ProductSchema.index({ isActive: 1, createdAt: -1 });
ProductSchema.index({ isActive: 1, category: 1, createdAt: -1 });

const Product =
  mongoose.models.Product || mongoose.model("Product", ProductSchema);

export default Product;
