
import express from "express";
import cors from "cors";
import helmet from "helmet";
import dotenv from "dotenv";
import rateLimit from "express-rate-limit";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import pool from "./db.js";
import multer from "multer";
import path from "path";
import fs from "fs";
dotenv.config();
console.log("DATABASE_URL available:", Boolean(process.env.DATABASE_URL));
const app = express();
// Banner image upload configuration
const uploadDir = path.join(process.cwd(), "uploads");

if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

app.use("/uploads", express.static(uploadDir));

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },

  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const filename = `${Date.now()}-${Math.round(
      Math.random() * 1e9
    )}${ext}`;

    cb(null, filename);
  },
});

const upload = multer({
  storage,
  limits: {
    fileSize: 5 * 1024 * 1024,
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp",
    ];

    if (!allowedTypes.includes(file.mimetype)) {
      return cb(
        new Error("Only JPG, PNG and WEBP images are allowed.")
      );
    }

    cb(null, true);
  },
});

app.use(helmet());

// app.use(
//   cors({
//     origin: process.env.CLIENT_URL || "http://localhost:5173",
//   })
// );


// const allowedOrigins = (
//   process.env.CLIENT_URL || "http://localhost:5173"
// )
//   .split(",")
//   .map((url) => url.trim());


const allowedOrigins = (
  process.env.CLIENT_URL ||
  "http://localhost:5173,https://taxi-react-demo.netlify.app"
)
  .split(",")
  .map((url) => url.trim());

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }

      return callback(new Error("Not allowed by CORS"));
    },
    credentials: true,
  })
);


app.use(express.json());

app.use(
  "/api",
  rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 200,
  })
);

app.get("/", (req, res) => {
  res.send("Taxi website backend is running!");
});


app.get("/api/health", async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT current_database() AS database"
    );

    res.json({
      success: true,
      message: "Taxi backend and database connected successfully!",
      database: result.rows[0].database,
    });
  } catch (error) {
    console.error("Database connection error:", error.message);

    res.status(500).json({
      success: false,
      message: "Database connection failed",
    });
  }
});

app.get("/api/hero", async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT subtitle, heading, description,
              background_image, primary_button_text, booking_title
       FROM public.site_hero
       WHERE id = 1`
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Hero content not found",
      });
    }

    res.json({
      success: true,
      hero: result.rows[0],
    });
  } catch (error) {
    console.error("Hero API error:", error.message);
    res.status(500).json({
      success: false,
      message: "Failed to load hero content",
    });
  }
});


function verifyAdmin(req, res, next) {
  const authHeader = req.headers.authorization;

  if (!authHeader?.startsWith("Bearer ")) {
    return res.status(401).json({
      success: false,
      message: "Authentication required. Please log in.",
    });
  }

  const token = authHeader.split(" ")[1];

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    if (decoded.role !== "admin" || !decoded.id) {
      return res.status(403).json({
        success: false,
        message: "Admin access required.",
      });
    }

    req.admin = decoded;
    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: "Session expired or invalid. Please log in again.",
    });
  }
}


app.get("/api/admin/bookings", verifyAdmin, async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT id, customer_name, phone,
              pickup_location, drop_location,
              pickup_datetime, vehicle_type, message,
              status, created_at
       FROM public.bookings
       ORDER BY created_at DESC, id DESC`
    );

    return res.json({
      success: true,
      bookings: result.rows,
    });
  } catch (error) {
    console.error("Admin bookings error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Could not load bookings.",
    });
  }
});



app.put("/api/admin/bookings/:id", verifyAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const allowedStatuses = [
      "Pending",
      "Confirmed",
      "Completed",
      "Cancelled",
    ];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid booking status.",
      });
    }

    const result = await pool.query(
      `UPDATE public.bookings
       SET status = $1
       WHERE id = $2
       RETURNING *`,
      [status, id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Booking not found.",
      });
    }

    return res.json({
      success: true,
      message: "Booking status updated successfully.",
      booking: result.rows[0],
    });
  } catch (error) {
    console.error("Booking status update error:", error);

    return res.status(500).json({
      success: false,
      message: "Could not update booking status.",
    });
  }
});


app.post("/api/admin/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email?.trim() || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required.",
      });
    }

    if (!process.env.JWT_SECRET) {
      console.error("JWT_SECRET is missing in .env");

      return res.status(500).json({
        success: false,
        message: "Server configuration error.",
      });
    }

    const result = await pool.query(
      `SELECT id, email, password_hash
       FROM public.admin_users
       WHERE LOWER(email) = LOWER($1)
       LIMIT 1`,
      [email.trim()]
    );

    if (result.rows.length === 0) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password.",
      });
    }

    const admin = result.rows[0];

    const passwordMatches = await bcrypt.compare(
      password,
      admin.password_hash
    );

    if (!passwordMatches) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password.",
      });
    }

    const token = jwt.sign(
      {
        id: admin.id,
        email: admin.email,
        role: "admin",
      },
      process.env.JWT_SECRET,
      { expiresIn: "2h" }
    );

    return res.json({
      success: true,
      message: "Admin login successful!",
      token,
      admin: {
        id: admin.id,
        email: admin.email,
      },
    });
  } catch (error) {
    console.error("Admin login error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Login failed due to a server error.",
    });
  }
});



app.post("/api/bookings", async (req, res) => {
  try {
    const {
      customer_name,
      phone,
      pickup_location,
      drop_location,
      pickup_datetime,
      vehicle_type,
      message = "",
    } = req.body;

    if (
      !customer_name?.trim() ||
      !phone?.trim() ||
      !pickup_location?.trim() ||
      !drop_location?.trim() ||
      !pickup_datetime ||
      !vehicle_type?.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide all required booking details.",
      });
    }

    const pickupDate = new Date(pickup_datetime);

    if (Number.isNaN(pickupDate.getTime())) {
      return res.status(400).json({
        success: false,
        message: "Invalid pickup date or time.",
      });
    }

    const result = await pool.query(
      `INSERT INTO public.bookings
       (
         customer_name,
         phone,
         pickup_location,
         drop_location,
         pickup_datetime,
         vehicle_type,
         message
       )
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING *`,
      [
        customer_name.trim(),
        phone.trim(),
        pickup_location.trim(),
        drop_location.trim(),
        pickupDate.toISOString(),
        vehicle_type.trim(),
        message.trim(),
      ]
    );

    return res.status(201).json({
      success: true,
      message: "Taxi booking created successfully!",
      booking: result.rows[0],
    });
  } catch (error) {
   console.error("Booking creation error:", error);

    return res.status(500).json({
      success: false,
      message: "Could not create booking. Please try again.",
    });
  }
});


app.post("/api/enquiries", async (req, res) => {
  try {
    const { name, phone, email, message } = req.body;

    if (
      !name?.trim() ||
      !phone?.trim() ||
      !email?.trim() ||
      !message?.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Please fill all required fields.",
      });
    }

    const result = await pool.query(
      `INSERT INTO public.enquiries
       (name, phone, email, message)
       VALUES ($1, $2, $3, $4)
       RETURNING *`,
      [
        name.trim(),
        phone.trim(),
        email.trim(),
        message.trim(),
      ]
    );

    return res.status(201).json({
      success: true,
      message: "Enquiry submitted successfully!",
      enquiry: result.rows[0],
    });
  } catch (error) {
    console.error("Enquiry creation error:", error);

    return res.status(500).json({
      success: false,
      message: "Could not submit enquiry.",
    });
  }
});


app.get("/api/admin/enquiries", verifyAdmin, async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT id, name, phone, email, message, created_at
       FROM public.enquiries
       ORDER BY created_at DESC, id DESC`
    );

    return res.json({
      success: true,
      enquiries: result.rows,
    });
  } catch (error) {
    console.error("Admin enquiries error:", error);

    return res.status(500).json({
      success: false,
      message: "Could not load enquiries.",
    });
  }
});


/* Get Hero Content */
app.get("/api/admin/hero", verifyAdmin, async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT * FROM public.site_hero WHERE id = 1"
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Hero content not found",
      });
    }

    res.json({
      success: true,
      hero: result.rows[0],
    });
  } catch (error) {
    console.error("Get hero error:", error.message);
    res.status(500).json({
      success: false,
      message: "Could not load hero content",
    });
  }
});

/* Update Hero Content */
app.put("/api/admin/hero", verifyAdmin, async (req, res) => {
  try {
    const {
      subtitle,
      heading,
      description,
      background_image,
      primary_button_text,
      booking_title,
    } = req.body;

    if (
      !subtitle?.trim() ||
      !heading?.trim() ||
      !description?.trim() ||
      !background_image?.trim() ||
      !primary_button_text?.trim() ||
      !booking_title?.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Please fill in all hero fields.",
      });
    }

    const result = await pool.query(
      `UPDATE public.site_hero
       SET subtitle = $1,
           heading = $2,
           description = $3,
           background_image = $4,
           primary_button_text = $5,
           booking_title = $6,
           updated_at = NOW()
       WHERE id = 1
       RETURNING *`,
      [
        subtitle.trim(),
        heading.trim(),
        description.trim(),
        background_image.trim(),
        primary_button_text.trim(),
        booking_title.trim(),
      ]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Hero record not found in database.",
      });
    }

    res.json({
      success: true,
      message: "Hero content updated successfully!",
      hero: result.rows[0],
    });
  } catch (error) {
    console.error("Update hero error:", error.message);
    res.status(500).json({
      success: false,
      message: "Could not update hero content.",
    });
  }
});




/* PUBLIC: Get All Active Banners */
app.get("/api/banners/active", async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT id, title, subtitle, description, image_path,
              button_text, button_link, is_active
       FROM public.banners
       WHERE is_active = TRUE
       ORDER BY id ASC`
    );

    res.json({
      success: true,
      banners: result.rows,
    });
  } catch (error) {
    console.error("Active banners error:", error.message);

    res.status(500).json({
      success: false,
      message: "Could not load active banners.",
    });
  }
});


/* ADMIN: View All Banners */
app.get("/api/admin/banners", verifyAdmin, async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT * FROM public.banners ORDER BY id DESC"
    );

    res.json({ success: true, banners: result.rows });
  } catch (error) {
    console.error("List banners error:", error.message);
    res.status(500).json({
      success: false,
      message: "Could not load banners.",
    });
  }
});


/* ADMIN: Create Banner */
app.post("/api/admin/banners", verifyAdmin, async (req, res) => {
  try {
    const {
      title,
      subtitle = "",
      description = "",
      image_path,
      button_text = "Contact Us",
      button_link = "#rentForm",
      is_active = false,
    } = req.body;

    if (!title?.trim() || !image_path?.trim()) {
      return res.status(400).json({
        success: false,
        message: "Title and image path are required.",
      });
    }

    const result = await pool.query(
      `INSERT INTO public.banners
       (title, subtitle, description, image_path,
        button_text, button_link, is_active)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING *`,
      [
        title.trim(),
        subtitle,
        description,
        image_path.trim(),
        button_text,
        button_link,
        is_active === true,
      ]
    );

    res.status(201).json({
      success: true,
      message: "Banner created successfully.",
      banner: result.rows[0],
    });
  } catch (error) {
    if (error.code === "23505") {
      return res.status(409).json({
        success: false,
        message: "Another active banner already exists. Deactivate it first.",
      });
    }

    console.error("Create banner error:", error.message);
    res.status(500).json({
      success: false,
      message: "Could not create banner.",
    });
  }
});


/* ADMIN: Update Banner */
app.put("/api/admin/banners/:id", verifyAdmin, async (req, res) => {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id < 1) {
      return res.status(400).json({
        success: false,
        message: "Invalid banner ID.",
      });
    }

    const {
      title,
      subtitle = "",
      description = "",
      image_path,
      button_text = "Contact Us",
      button_link = "#rentForm",
      is_active = false,
    } = req.body;

    if (!title?.trim() || !image_path?.trim()) {
      return res.status(400).json({
        success: false,
        message: "Title and image path are required.",
      });
    }

    const result = await pool.query(
      `UPDATE public.banners
       SET title = $1,
           subtitle = $2,
           description = $3,
           image_path = $4,
           button_text = $5,
           button_link = $6,
           is_active = $7,
           updated_at = NOW()
       WHERE id = $8
       RETURNING *`,
      [
        title.trim(),
        subtitle,
        description,
        image_path.trim(),
        button_text,
        button_link,
        is_active === true,
        id,
      ]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Banner not found.",
      });
    }

    res.json({
      success: true,
      message: "Banner updated successfully.",
      banner: result.rows[0],
    });
  } catch (error) {
    if (error.code === "23505") {
      return res.status(409).json({
        success: false,
        message: "Another active banner already exists. Deactivate it first.",
      });
    }

    console.error("Update banner error:", error.message);
    res.status(500).json({
      success: false,
      message: "Could not update banner.",
    });
  }
});


/* ADMIN: Delete Banner */
app.delete("/api/admin/banners/:id", verifyAdmin, async (req, res) => {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id < 1) {
      return res.status(400).json({
        success: false,
        message: "Invalid banner ID.",
      });
    }

    const result = await pool.query(
      "DELETE FROM public.banners WHERE id = $1 RETURNING id",
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Banner not found.",
      });
    }

    res.json({
      success: true,
      message: "Banner deleted successfully.",
    });
  } catch (error) {
    console.error("Delete banner error:", error.message);
    res.status(500).json({
      success: false,
      message: "Could not delete banner.",
    });
  }
});

app.post(
  "/api/admin/banners/upload",
  verifyAdmin,
  upload.single("image"),
  (req, res) => {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Please select an image.",
      });
    }

    res.status(201).json({
      success: true,
      image_path: `/uploads/${req.file.filename}`,
      message: "Image uploaded successfully.",
    });
  }
);




// PUBLIC: Get About Us content
app.get("/api/about", async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT * FROM public.about_content WHERE id = 1"
    );

    res.json({
      success: true,
      about: result.rows[0] || null,
    });
  } catch (error) {
    console.error("Get About error:", error);
    res.status(500).json({
      success: false,
      message: "Unable to load About content.",
    });
  }
});

// ADMIN: Get About Us content
app.get("/api/admin/about", verifyAdmin, async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT * FROM public.about_content WHERE id = 1"
    );

    res.json({
      success: true,
      about: result.rows[0] || null,
    });
  } catch (error) {
    console.error("Admin About error:", error);
    res.status(500).json({
      success: false,
      message: "Unable to load About content.",
    });
  }
});

// ADMIN: Update About Us content
app.put("/api/admin/about", verifyAdmin, async (req, res) => {
  try {
    const {
      heading,
      description,
      image_path,
      button_text,
      button_link,
    } = req.body;

    if (!heading?.trim() || !image_path?.trim()) {
      return res.status(400).json({
        success: false,
        message: "Heading and image are required.",
      });
    }

    const result = await pool.query(
      `INSERT INTO public.about_content
        (id, heading, description, image_path, button_text, button_link, updated_at)
       VALUES (1, $1, $2, $3, $4, $5, NOW())
       ON CONFLICT (id) DO UPDATE SET
         heading = EXCLUDED.heading,
         description = EXCLUDED.description,
         image_path = EXCLUDED.image_path,
         button_text = EXCLUDED.button_text,
         button_link = EXCLUDED.button_link,
         updated_at = NOW()
       RETURNING *`,
      [
        heading.trim(),
        description || "",
        image_path.trim(),
        button_text || "More About",
        button_link || "/about",
      ]
    );

    res.json({
      success: true,
      message: "About Us updated successfully.",
      about: result.rows[0],
    });
  } catch (error) {
    console.error("Update About error:", error);
    res.status(500).json({
      success: false,
      message: "Unable to update About content.",
    });
  }
});




/* PUBLIC: Get all services + heading */
app.get("/api/services", async (req, res) => {
  try {
    const [settings, result] = await Promise.all([
      pool.query(
        `SELECT section_heading, section_description
         FROM public.services_settings
         WHERE id = 1`
      ),
      pool.query(
        `SELECT id, title, description, image,
                link, button_text
         FROM public.services
         ORDER BY id ASC`
      ),
    ]);

    res.json({
      success: true,
      section_heading: settings.rows[0]?.section_heading || "",
      section_description: settings.rows[0]?.section_description || "",
      services: result.rows,
    });
  } catch (error) {
    console.error("Get services error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to load services",
    });
  }
});


/* ADMIN: Get all services + heading */
app.get("/api/admin/services", verifyAdmin, async (req, res) => {
  try {
    const [settings, result] = await Promise.all([
      pool.query(
        `SELECT section_heading, section_description
         FROM public.services_settings
         WHERE id = 1`
      ),
      pool.query(
        `SELECT id, title, description, image,
                link, button_text
         FROM public.services
         ORDER BY id ASC`
      ),
    ]);

    res.json({
      success: true,
      section_heading: settings.rows[0]?.section_heading || "",
      section_description: settings.rows[0]?.section_description || "",
      services: result.rows,
    });
  } catch (error) {
    console.error("Admin get services error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to load services",
    });
  }
});


/* ADMIN: Update services heading and description */
app.put("/api/admin/services/heading", verifyAdmin, async (req, res) => {
  try {
    const {
      section_heading = "",
      section_description = "",
    } = req.body;

    const result = await pool.query(
      `INSERT INTO public.services_settings
       (id, section_heading, section_description, updated_at)
       VALUES (1, $1, $2, NOW())
       ON CONFLICT (id)
       DO UPDATE SET
         section_heading = EXCLUDED.section_heading,
         section_description = EXCLUDED.section_description,
         updated_at = NOW()
       RETURNING section_heading, section_description`,
      [section_heading.trim(), section_description.trim()]
    );

    res.json({
      success: true,
      message: "Services heading updated successfully!",
      settings: result.rows[0],
    });
  } catch (error) {
    console.error("Update services heading error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to update services heading",
    });
  }
});


/* ADMIN: Add a service */
app.post("/api/admin/services", verifyAdmin, async (req, res) => {
  try {
    const {
      title,
      description = "",
      image = "",
      link = "/booking",
      button_text = "Book Now",
    } = req.body;

    if (!title?.trim()) {
      return res.status(400).json({
        success: false,
        message: "Service title is required",
      });
    }

    const result = await pool.query(
      `INSERT INTO public.services
       (title, description, image, link, button_text)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING *`,
      [title.trim(), description, image, link, button_text]
    );

    res.status(201).json({
      success: true,
      service: result.rows[0],
      message: "Service added successfully",
    });
  } catch (error) {
    console.error("Add service error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to add service",
    });
  }
});


/* ADMIN: Update a service */
app.put("/api/admin/services/:id", verifyAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const {
      title,
      description = "",
      image = "",
      link = "/booking",
      button_text = "Book Now",
    } = req.body;

    if (!title?.trim()) {
      return res.status(400).json({
        success: false,
        message: "Service title is required",
      });
    }

    const result = await pool.query(
      `UPDATE public.services
       SET title = $1,
           description = $2,
           image = $3,
           link = $4,
           button_text = $5,
           updated_at = NOW()
       WHERE id = $6
       RETURNING *`,
      [title.trim(), description, image, link, button_text, id]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({
        success: false,
        message: "Service not found",
      });
    }

    res.json({
      success: true,
      service: result.rows[0],
      message: "Service updated successfully",
    });
  } catch (error) {
    console.error("Update service error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to update service",
    });
  }
});


/* ADMIN: Delete a service */
app.delete("/api/admin/services/:id", verifyAdmin, async (req, res) => {
  try {
    const result = await pool.query(
      "DELETE FROM public.services WHERE id = $1 RETURNING id",
      [req.params.id]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({
        success: false,
        message: "Service not found",
      });
    }

    res.json({
      success: true,
      message: "Service deleted successfully",
    });
  } catch (error) {
    console.error("Delete service error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to delete service",
    });
  }
});


/* ADMIN: Get all services + heading */
app.get("/api/admin/services", verifyAdmin, async (req, res) => {
  try {
    const [settings, result] = await Promise.all([
      pool.query(
        `SELECT section_heading, section_description
         FROM public.services_settings
         WHERE id = 1`
      ),
      pool.query(
        `SELECT id, title, description, image,
                link, button_text
         FROM public.services
         ORDER BY id ASC`
      ),
    ]);

    res.json({
      success: true,
      section_heading: settings.rows[0]?.section_heading || "",
      section_description: settings.rows[0]?.section_description || "",
      services: result.rows,
    });
  } catch (error) {
    console.error("Admin get services error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to load services",
    });
  }
});


/* ADMIN: Update services heading and description */
app.put("/api/admin/services/heading", verifyAdmin, async (req, res) => {
  try {
    const {
      section_heading = "",
      section_description = "",
    } = req.body;

    const result = await pool.query(
      `INSERT INTO public.services_settings
       (id, section_heading, section_description, updated_at)
       VALUES (1, $1, $2, NOW())
       ON CONFLICT (id)
       DO UPDATE SET
         section_heading = EXCLUDED.section_heading,
         section_description = EXCLUDED.section_description,
         updated_at = NOW()
       RETURNING section_heading, section_description`,
      [section_heading.trim(), section_description.trim()]
    );

    res.json({
      success: true,
      message: "Services heading updated successfully!",
      settings: result.rows[0],
    });
  } catch (error) {
    console.error("Update services heading error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to update services heading",
    });
  }
});


/* ADMIN: Add a service */
app.post("/api/admin/services", verifyAdmin, async (req, res) => {
  try {
    const {
      title,
      description = "",
      image = "",
      link = "/booking",
      button_text = "Book Now",
    } = req.body;

    if (!title?.trim()) {
      return res.status(400).json({
        success: false,
        message: "Service title is required",
      });
    }

    const result = await pool.query(
      `INSERT INTO public.services
       (title, description, image, link, button_text)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING *`,
      [title.trim(), description, image, link, button_text]
    );

    res.status(201).json({
      success: true,
      service: result.rows[0],
      message: "Service added successfully",
    });
  } catch (error) {
    console.error("Add service error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to add service",
    });
  }
});


/* ADMIN: Update a service */
app.put("/api/admin/services/:id", verifyAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const {
      title,
      description = "",
      image = "",
      link = "/booking",
      button_text = "Book Now",
    } = req.body;

    if (!title?.trim()) {
      return res.status(400).json({
        success: false,
        message: "Service title is required",
      });
    }

    const result = await pool.query(
      `UPDATE public.services
       SET title = $1,
           description = $2,
           image = $3,
           link = $4,
           button_text = $5,
           updated_at = NOW()
       WHERE id = $6
       RETURNING *`,
      [title.trim(), description, image, link, button_text, id]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({
        success: false,
        message: "Service not found",
      });
    }

    res.json({
      success: true,
      service: result.rows[0],
      message: "Service updated successfully",
    });
  } catch (error) {
    console.error("Update service error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to update service",
    });
  }
});


/* ADMIN: Delete a service */
app.delete("/api/admin/services/:id", verifyAdmin, async (req, res) => {
  try {
    const result = await pool.query(
      "DELETE FROM public.services WHERE id = $1 RETURNING id",
      [req.params.id]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({
        success: false,
        message: "Service not found",
      });
    }

    res.json({
      success: true,
      message: "Service deleted successfully",
    });
  } catch (error) {
    console.error("Delete service error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to delete service",
    });
  }
});



// // Admin API: Taxis load karne ke liye
// app.get("/api/admin/taxis", verifyAdmin, async (req, res) => {
//   try {
//     const result = await pool.query(
//       `SELECT id, name, category, description, image,
//               link, button_text
//        FROM public.taxis
//        ORDER BY id ASC`
//     );

//     res.json({
//       success: true,
//       taxis: result.rows,
//     });
//   } catch (error) {
//     console.error("Admin get taxis error:", error);
//     res.status(500).json({
//       success: false,
//       message: "Failed to load taxis",
//     });
//   }
// });

// // Admin API: Nayi taxi add karne ke liye
// app.post("/api/admin/taxis", verifyAdmin, async (req, res) => {
//   try {
//     const {
//       name,
//       category = "",
//       description = "",
//       image = "",
//       link = "/booking",
//       button_text = "Book This Taxi",
//     } = req.body;

//     if (!name?.trim()) {
//       return res.status(400).json({
//         success: false,
//         message: "Taxi name is required",
//       });
//     }

//     const result = await pool.query(
//       `INSERT INTO public.taxis
//        (name, category, description, image, link, button_text)
//        VALUES ($1, $2, $3, $4, $5, $6)
//        RETURNING *`,
//       [
//         name.trim(),
//         category,
//         description,
//         image,
//         link,
//         button_text,
//       ]
//     );

//     res.status(201).json({
//       success: true,
//       taxi: result.rows[0],
//       message: "Taxi added successfully",
//     });
//   } catch (error) {
//     console.error("Add taxi error:", error);
//     res.status(500).json({
//       success: false,
//       message: "Failed to add taxi",
//     });
//   }
// });

// // Admin API: Taxi update karne ke liye
// app.put("/api/admin/taxis/:id", verifyAdmin, async (req, res) => {
//   try {
//     const {
//       name,
//       category = "",
//       description = "",
//       image = "",
//       link = "/booking",
//       button_text = "Book This Taxi",
//     } = req.body;

//     if (!name?.trim()) {
//       return res.status(400).json({
//         success: false,
//         message: "Taxi name is required",
//       });
//     }

//     const result = await pool.query(
//       `UPDATE public.taxis
//        SET name = $1,
//            category = $2,
//            description = $3,
//            image = $4,
//            link = $5,
//            button_text = $6,
//            updated_at = NOW()
//        WHERE id = $7
//        RETURNING *`,
//       [
//         name.trim(),
//         category,
//         description,
//         image,
//         link,
//         button_text,
//         req.params.id,
//       ]
//     );

//     if (result.rowCount === 0) {
//       return res.status(404).json({
//         success: false,
//         message: "Taxi not found",
//       });
//     }

//     res.json({
//       success: true,
//       taxi: result.rows[0],
//       message: "Taxi updated successfully",
//     });
//   } catch (error) {
//     console.error("Update taxi error:", error);
//     res.status(500).json({
//       success: false,
//       message: "Failed to update taxi",
//     });
//   }
// });

// // Admin API: Taxi delete karne ke liye
// app.delete("/api/admin/taxis/:id", verifyAdmin, async (req, res) => {
//   try {
//     const result = await pool.query(
//       "DELETE FROM public.taxis WHERE id = $1 RETURNING id",
//       [req.params.id]
//     );

//     if (result.rowCount === 0) {
//       return res.status(404).json({
//         success: false,
//         message: "Taxi not found",
//       });
//     }

//     res.json({
//       success: true,
//       message: "Taxi deleted successfully",
//     });
//   } catch (error) {
//     console.error("Delete taxi error:", error);
//     res.status(500).json({
//       success: false,
//       message: "Failed to delete taxi",
//     });
//   }
// });


// app.get("/api/taxis", async (req, res) => {
//   try {
//     const result = await pool.query(
//       `SELECT id, name, category, description, image,
//               link, button_text
//        FROM public.taxis
//        ORDER BY id ASC`
//     );

//     res.json({
//       success: true,
//       taxis: result.rows,
//     });
//   } catch (error) {
//     console.error("Get taxis error:", error);

//     res.status(500).json({
//       success: false,
//       message: "Failed to load taxis",
//     });
//   }
// });




// Taxi price validation
const getTaxiPrice = (value, fieldName) => {
  const price = Number(value ?? 0);

  if (!Number.isFinite(price) || price < 0) {
    throw new Error(`${fieldName} must be a valid non-negative number`);
  }

  return price;
};

// Admin API: Taxis load karne ke liye
app.get("/api/admin/taxis", verifyAdmin, async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT id, name, category, description, image,
              link, button_text, one_way_price,
              round_trip_price, driver_charge,
              vehicle_type, seat_capacity
       FROM public.taxis
       ORDER BY id ASC`
    );

    res.json({ success: true, taxis: result.rows });
  } catch (error) {
    console.error("Admin get taxis error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to load taxis",
    });
  }
});

// Admin API: Nayi taxi add karne ke liye
app.post("/api/admin/taxis", verifyAdmin, async (req, res) => {
  try {
    const {
      name,
      category = "",
      description = "",
      image = "",
      link = "/booking",
      button_text = "Book This Taxi",
      one_way_price = 0,
      round_trip_price = 0,
      driver_charge = 0,
      vehicle_type = "AC",
      seat_capacity = "6+1",
    } = req.body;

    if (!name?.trim()) {
      return res.status(400).json({
        success: false,
        message: "Taxi name is required",
      });
    }

    if (!["AC", "Non AC"].includes(vehicle_type)) {
      return res.status(400).json({
        success: false,
        message: "Invalid vehicle type",
      });
    }

    const oneWay = getTaxiPrice(one_way_price, "One way price");
    const roundTrip = getTaxiPrice(round_trip_price, "Round trip price");
    const driverCharge = getTaxiPrice(driver_charge, "Driver charge");

    const result = await pool.query(
      `INSERT INTO public.taxis
       (name, category, description, image, link, button_text,
        one_way_price, round_trip_price, driver_charge,
        vehicle_type, seat_capacity)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
       RETURNING *`,
      [
        name.trim(), category, description, image, link, button_text,
        oneWay, roundTrip, driverCharge, vehicle_type, seat_capacity,
      ]
    );

    res.status(201).json({
      success: true,
      taxi: result.rows[0],
      message: "Taxi added successfully",
    });
  } catch (error) {
    console.error("Add taxi error:", error);
    res.status(500).json({
      success: false,
      message: error.message || "Failed to add taxi",
    });
  }
});

// Admin API: Taxi update karne ke liye
app.put("/api/admin/taxis/:id", verifyAdmin, async (req, res) => {
  try {
    const {
      name,
      category = "",
      description = "",
      image = "",
      link = "/booking",
      button_text = "Book This Taxi",
      one_way_price = 0,
      round_trip_price = 0,
      driver_charge = 0,
      vehicle_type = "AC",
      seat_capacity = "6+1",
    } = req.body;

    if (!name?.trim()) {
      return res.status(400).json({
        success: false,
        message: "Taxi name is required",
      });
    }

    if (!["AC", "Non AC"].includes(vehicle_type)) {
      return res.status(400).json({
        success: false,
        message: "Invalid vehicle type",
      });
    }

    const oneWay = getTaxiPrice(one_way_price, "One way price");
    const roundTrip = getTaxiPrice(round_trip_price, "Round trip price");
    const driverCharge = getTaxiPrice(driver_charge, "Driver charge");

    const result = await pool.query(
      `UPDATE public.taxis
       SET name = $1,
           category = $2,
           description = $3,
           image = $4,
           link = $5,
           button_text = $6,
           one_way_price = $7,
           round_trip_price = $8,
           driver_charge = $9,
           vehicle_type = $10,
           seat_capacity = $11,
           updated_at = NOW()
       WHERE id = $12
       RETURNING *`,
      [
        name.trim(), category, description, image, link, button_text,
        oneWay, roundTrip, driverCharge, vehicle_type,
        seat_capacity, req.params.id,
      ]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({
        success: false,
        message: "Taxi not found",
      });
    }

    res.json({
      success: true,
      taxi: result.rows[0],
      message: "Taxi updated successfully",
    });
  } catch (error) {
    console.error("Update taxi error:", error);
    res.status(500).json({
      success: false,
      message: error.message || "Failed to update taxi",
    });
  }
});

// Admin API: Taxi delete karne ke liye
app.delete("/api/admin/taxis/:id", verifyAdmin, async (req, res) => {
  try {
    const result = await pool.query(
      "DELETE FROM public.taxis WHERE id = $1 RETURNING id",
      [req.params.id]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({
        success: false,
        message: "Taxi not found",
      });
    }

    res.json({
      success: true,
      message: "Taxi deleted successfully",
    });
  } catch (error) {
    console.error("Delete taxi error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to delete taxi",
    });
  }
});

// Public API: Taxis load karne ke liye
app.get("/api/taxis", async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT id, name, category, description, image,
              link, button_text, one_way_price,
              round_trip_price, driver_charge,
              vehicle_type, seat_capacity
       FROM public.taxis
       ORDER BY id ASC`
    );

    res.json({ success: true, taxis: result.rows });
  } catch (error) {
    console.error("Get taxis error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to load taxis",
    });
  }
});





/* ================================
   TESTIMONIALS APIs
================================ */

// PUBLIC: Website ke liye testimonials aur heading
app.get("/api/testimonials", async (req, res) => {
  try {
    const [settings, result] = await Promise.all([
      pool.query(
        "SELECT heading FROM public.testimonial_settings WHERE id = 1"
      ),
      pool.query(
        `SELECT id, name, location, review, image, rating
         FROM public.testimonials
         ORDER BY id ASC`
      ),
    ]);

    res.json({
      success: true,
      heading:
        settings.rows[0]?.heading ||
        "Stories of Smooth Journeys & Happy Customers",
      testimonials: result.rows,
    });
  } catch (error) {
    console.error("Get testimonials error:", error.message);
    res.status(500).json({
      success: false,
      message: "Failed to load testimonials.",
    });
  }
});

// ADMIN: Testimonials aur heading load karna
app.get("/api/admin/testimonials", verifyAdmin, async (req, res) => {
  try {
    const [settings, result] = await Promise.all([
      pool.query(
        "SELECT heading FROM public.testimonial_settings WHERE id = 1"
      ),
      pool.query(
        `SELECT id, name, location, review, image, rating
         FROM public.testimonials
         ORDER BY id ASC`
      ),
    ]);

    res.json({
      success: true,
      heading:
        settings.rows[0]?.heading ||
        "Stories of Smooth Journeys & Happy Customers",
      testimonials: result.rows,
    });
  } catch (error) {
    console.error("Admin testimonials error:", error.message);
    res.status(500).json({
      success: false,
      message: "Failed to load testimonials.",
    });
  }
});

// ADMIN: Heading update karna
app.put(
  "/api/admin/testimonials/heading",
  verifyAdmin,
  async (req, res) => {
    try {
      const { heading } = req.body;

      if (!heading?.trim()) {
        return res.status(400).json({
          success: false,
          message: "Heading is required.",
        });
      }

      const result = await pool.query(
        `INSERT INTO public.testimonial_settings (id, heading, updated_at)
         VALUES (1, $1, NOW())
         ON CONFLICT (id)
         DO UPDATE SET heading = EXCLUDED.heading, updated_at = NOW()
         RETURNING heading`,
        [heading.trim()]
      );

      res.json({
        success: true,
        heading: result.rows[0].heading,
        message: "Testimonials heading updated successfully.",
      });
    } catch (error) {
      console.error("Update testimonials heading error:", error.message);
      res.status(500).json({
        success: false,
        message: "Failed to update heading.",
      });
    }
  }
);

// ADMIN: Naya testimonial add karna
app.post("/api/admin/testimonials", verifyAdmin, async (req, res) => {
  try {
    const {
      name,
      location = "",
      review,
      image = "",
      rating = 5,
    } = req.body;

    const parsedRating = Number(rating);

    if (
      !name?.trim() ||
      !review?.trim() ||
      !Number.isInteger(parsedRating) ||
      parsedRating < 1 ||
      parsedRating > 5
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide a name, review and a rating from 1 to 5.",
      });
    }

    const result = await pool.query(
      `INSERT INTO public.testimonials
       (name, location, review, image, rating)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id, name, location, review, image, rating`,
      [
        name.trim(),
        location.trim(),
        review.trim(),
        image.trim(),
        parsedRating,
      ]
    );

    res.status(201).json({
      success: true,
      testimonial: result.rows[0],
      message: "Testimonial added successfully.",
    });
  } catch (error) {
    console.error("Add testimonial error:", error.message);
    res.status(500).json({
      success: false,
      message: "Failed to add testimonial.",
    });
  }
});

// ADMIN: Testimonial edit karna
app.put("/api/admin/testimonials/:id", verifyAdmin, async (req, res) => {
  try {
    const id = Number(req.params.id);
    const { name, location = "", review, image = "", rating = 5 } = req.body;
    const parsedRating = Number(rating);

    if (!Number.isInteger(id) || id < 1) {
      return res.status(400).json({
        success: false,
        message: "Invalid testimonial ID.",
      });
    }

    if (
      !name?.trim() ||
      !review?.trim() ||
      !Number.isInteger(parsedRating) ||
      parsedRating < 1 ||
      parsedRating > 5
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide a name, review and a rating from 1 to 5.",
      });
    }

    const result = await pool.query(
      `UPDATE public.testimonials
       SET name = $1,
           location = $2,
           review = $3,
           image = $4,
           rating = $5,
           updated_at = NOW()
       WHERE id = $6
       RETURNING id, name, location, review, image, rating`,
      [
        name.trim(),
        location.trim(),
        review.trim(),
        image.trim(),
        parsedRating,
        id,
      ]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({
        success: false,
        message: "Testimonial not found.",
      });
    }

    res.json({
      success: true,
      testimonial: result.rows[0],
      message: "Testimonial updated successfully.",
    });
  } catch (error) {
    console.error("Update testimonial error:", error.message);
    res.status(500).json({
      success: false,
      message: "Failed to update testimonial.",
    });
  }
});

// ADMIN: Testimonial delete karna
app.delete("/api/admin/testimonials/:id", verifyAdmin, async (req, res) => {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id < 1) {
      return res.status(400).json({
        success: false,
        message: "Invalid testimonial ID.",
      });
    }

    const result = await pool.query(
      "DELETE FROM public.testimonials WHERE id = $1 RETURNING id",
      [id]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({
        success: false,
        message: "Testimonial not found.",
      });
    }

    res.json({
      success: true,
      message: "Testimonial deleted successfully.",
    });
  } catch (error) {
    console.error("Delete testimonial error:", error.message);
    res.status(500).json({
      success: false,
      message: "Failed to delete testimonial.",
    });
  }
});





/* ADMIN: Update Testimonials Heading */
app.put(
  "/api/admin/testimonials/heading",
  verifyAdmin,
  async (req, res) => {
    try {
      const { heading } = req.body;

      if (!heading || !heading.trim()) {
        return res.status(400).json({
          success: false,
          message: "Heading is required.",
        });
      }

      const result = await pool.query(
        `INSERT INTO public.testimonial_settings
          (id, heading, updated_at)
         VALUES (1, $1, NOW())
         ON CONFLICT (id)
         DO UPDATE SET
           heading = EXCLUDED.heading,
           updated_at = NOW()
         RETURNING heading`,
        [heading.trim()]
      );

      return res.json({
        success: true,
        message: "Testimonials heading updated successfully.",
        heading: result.rows[0].heading,
      });
    } catch (error) {
      console.error("Update testimonials heading error:", error.message);

      return res.status(500).json({
        success: false,
        message: "Failed to update testimonials heading.",
      });
    }
  }
);


/* =====================================
   CONTACT US APIs
===================================== */


// ==========================================
// PUBLIC: GET CONTACT DETAILS
// ==========================================

app.get("/api/contact", async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT * FROM public.contact_settings WHERE id = 1"
    );

    res.json({
      success: true,
      contact: result.rows[0] || null,
    });

  } catch (error) {
    console.error("Get contact details error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to load contact details.",
    });
  }
});


// ==========================================
// ADMIN: GET CONTACT DETAILS
// ==========================================

app.get(
  "/api/admin/contact",
  verifyAdmin,
  async (req, res) => {
    try {
      const result = await pool.query(
        "SELECT * FROM public.contact_settings WHERE id = 1"
      );

      res.json({
        success: true,
        contact: result.rows[0] || null,
      });

    } catch (error) {
      console.error("Admin get contact error:", error);

      res.status(500).json({
        success: false,
        message: "Failed to load contact details.",
      });
    }
  }
);


// ==========================================
// ADMIN: UPDATE CONTACT DETAILS
// ==========================================

app.put(
  "/api/admin/contact",
  verifyAdmin,
  upload.single("logo"),
  async (req, res) => {

    let uploadedFile = null;

    try {

      // Get form data safely
      const company_name = String(
        req.body.company_name || ""
      ).trim();

      const company_description =
        req.body.company_description || "";

      const phone1 = req.body.phone1 || "";
      const phone2 = req.body.phone2 || "";
      const email = req.body.email || "";
      const address = req.body.address || "";

      const google_map_url =
        req.body.google_map_url || "";

      const facebook_url =
        req.body.facebook_url || "";

      const instagram_url =
        req.body.instagram_url || "";

      const youtube_url =
        req.body.youtube_url || "";

      const linkedin_url =
        req.body.linkedin_url || "";

      const x_url =
        req.body.x_url || "";

      const remove_logo =
        req.body.remove_logo || "";

      // Debug submitted data
      console.log("========== CONTACT FORM DATA ==========");

      console.log({
        company_name,
        company_description,
        phone1,
        phone2,
        email,
        address,
        google_map_url,
        facebook_url,
        instagram_url,
        youtube_url,
        linkedin_url,
        x_url,
        remove_logo,
      });

      console.log(
        "Uploaded Logo:",
        req.file ? req.file.filename : "No new logo"
      );

      // Validate company name
      if (!company_name) {

        if (req.file && fs.existsSync(req.file.path)) {
          fs.unlinkSync(req.file.path);
        }

        return res.status(400).json({
          success: false,
          message: "Company name is required.",
        });
      }

      uploadedFile = req.file?.path || null;

      // Get old logo
      const oldContact = await pool.query(
        "SELECT logo FROM public.contact_settings WHERE id = 1"
      );

      const oldLogo = oldContact.rows[0]?.logo || "";

      let logo = oldLogo;

      // New logo uploaded
      if (req.file) {
        logo = `/uploads/${req.file.filename}`;
      }

      // Remove existing logo
      else if (remove_logo === "true") {
        logo = "";
      }

      // Save all contact details
      const result = await pool.query(
        `
        INSERT INTO public.contact_settings (
          id,
          company_name,
          company_description,
          phone1,
          phone2,
          email,
          address,
          google_map_url,
          facebook_url,
          instagram_url,
          youtube_url,
          linkedin_url,
          x_url,
          logo,
          updated_at
        )
        VALUES (
          1,
          $1,
          $2,
          $3,
          $4,
          $5,
          $6,
          $7,
          $8,
          $9,
          $10,
          $11,
          $12,
          $13,
          NOW()
        )

        ON CONFLICT (id)
        DO UPDATE SET

          company_name = EXCLUDED.company_name,
          company_description = EXCLUDED.company_description,
          phone1 = EXCLUDED.phone1,
          phone2 = EXCLUDED.phone2,
          email = EXCLUDED.email,
          address = EXCLUDED.address,

          google_map_url = EXCLUDED.google_map_url,
          facebook_url = EXCLUDED.facebook_url,
          instagram_url = EXCLUDED.instagram_url,
          youtube_url = EXCLUDED.youtube_url,
          linkedin_url = EXCLUDED.linkedin_url,
          x_url = EXCLUDED.x_url,

          logo = EXCLUDED.logo,
          updated_at = NOW()

        RETURNING *
        `,
        [
          company_name,
          company_description,
          phone1,
          phone2,
          email,
          address,
          google_map_url,
          facebook_url,
          instagram_url,
          youtube_url,
          linkedin_url,
          x_url,
          logo,
        ]
      );

      // Delete old logo only after successful DB update
      if (
        oldLogo &&
        oldLogo !== logo &&
        oldLogo.startsWith("/uploads/")
      ) {

        const oldFilePath = path.join(
          uploadDir,
          path.basename(oldLogo)
        );

        if (fs.existsSync(oldFilePath)) {
          fs.unlinkSync(oldFilePath);
        }
      }

      // Debug database response
      console.log("========== CONTACT DATABASE RESULT ==========");
      console.log(result.rows[0]);

      return res.json({
        success: true,
        message: "Contact details saved successfully.",
        contact: result.rows[0],
      });

    } catch (error) {

      console.error(
        "Update contact details error:",
        error
      );

      // Delete newly uploaded file if DB operation failed
      if (
        uploadedFile &&
        fs.existsSync(uploadedFile)
      ) {
        fs.unlinkSync(uploadedFile);
      }

      return res.status(500).json({
        success: false,
        message: error.message || "Failed to save contact details.",
      });
    }
  }
);



/* =====================================
   GALLERY APIs
===================================== */

// PUBLIC: Get active gallery images
app.get("/api/gallery/active", async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT id, image_path, is_active
       FROM public.gallery
       WHERE is_active = TRUE
       ORDER BY id DESC`
    );

    return res.json({
      success: true,
      gallery: result.rows,
    });
  } catch (error) {
    console.error("Get gallery error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to load gallery images.",
    });
  }
});


// ADMIN: Get all gallery images
app.get("/api/admin/gallery", verifyAdmin, async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT id, image_path, is_active, created_at
       FROM public.gallery
       ORDER BY id DESC`
    );

    return res.json({
      success: true,
      gallery: result.rows,
    });
  } catch (error) {
    console.error("Admin gallery error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to load gallery.",
    });
  }
});


// ADMIN: Upload and add gallery image
app.post(
  "/api/admin/gallery",
  verifyAdmin,
  upload.single("image"),
  async (req, res) => {
    let uploadedFile = null;

    try {
      if (!req.file) {
        return res.status(400).json({
          success: false,
          message: "Please select an image.",
        });
      }

      uploadedFile = req.file.path;

      const imagePath = `/uploads/${req.file.filename}`;

      const isActive =
        req.body.is_active === undefined
          ? true
          : req.body.is_active === "true";

      const result = await pool.query(
        `INSERT INTO public.gallery
         (image_path, is_active)
         VALUES ($1, $2)
         RETURNING *`,
        [imagePath, isActive]
      );

      return res.status(201).json({
        success: true,
        message: "Gallery image uploaded successfully.",
        gallery: result.rows[0],
      });
    } catch (error) {
      console.error("Add gallery error:", error.message);

      // Remove uploaded file if database insert fails
      if (uploadedFile && fs.existsSync(uploadedFile)) {
        fs.unlinkSync(uploadedFile);
      }

      return res.status(500).json({
        success: false,
        message: "Unable to upload gallery image.",
      });
    }
  }
);


// ADMIN: Activate / Deactivate gallery image
app.put("/api/admin/gallery/:id", verifyAdmin, async (req, res) => {
  try {
    const id = Number(req.params.id);
    const { is_active } = req.body;

    if (!Number.isInteger(id) || id < 1) {
      return res.status(400).json({
        success: false,
        message: "Invalid gallery image ID.",
      });
    }

    if (typeof is_active !== "boolean") {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid active status.",
      });
    }

    const result = await pool.query(
      `UPDATE public.gallery
       SET is_active = $1,
           updated_at = NOW()
       WHERE id = $2
       RETURNING *`,
      [is_active, id]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({
        success: false,
        message: "Gallery image not found.",
      });
    }

    return res.json({
      success: true,
      message: "Gallery status updated successfully.",
      gallery: result.rows[0],
    });
  } catch (error) {
    console.error("Update gallery error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to update gallery status.",
    });
  }
});


// ADMIN: Delete gallery image
app.delete("/api/admin/gallery/:id", verifyAdmin, async (req, res) => {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id < 1) {
      return res.status(400).json({
        success: false,
        message: "Invalid gallery image ID.",
      });
    }

    const result = await pool.query(
      `DELETE FROM public.gallery
       WHERE id = $1
       RETURNING id, image_path`,
      [id]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({
        success: false,
        message: "Gallery image not found.",
      });
    }

    const imagePath = result.rows[0].image_path;

    // Delete only files stored in the uploads folder
    if (imagePath && imagePath.startsWith("/uploads/")) {
      const filename = path.basename(imagePath);
      const filePath = path.join(uploadDir, filename);

      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
    }

    return res.json({
      success: true,
      message: "Gallery image deleted successfully.",
    });
  } catch (error) {
    console.error("Delete gallery error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to delete gallery image.",
    });
  }
});




/* =====================================
   OUR ROUTES APIs
===================================== */

// PUBLIC: Get all active routes
app.get("/api/routes", async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT id, title, slug, image_path, description
       FROM public.routes
       WHERE is_active = TRUE
       ORDER BY id DESC`
    );

    res.json({
      success: true,
      routes: result.rows,
    });
  } catch (error) {
    console.error("Get routes error:", error.message);
    res.status(500).json({
      success: false,
      message: "Failed to load routes.",
    });
  }
});

// PUBLIC: Get single route details by slug
app.get("/api/routes/:slug", async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT id, title, slug, image_path, description
       FROM public.routes
       WHERE slug = $1 AND is_active = TRUE
       LIMIT 1`,
      [req.params.slug]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({
        success: false,
        message: "Route not found.",
      });
    }

    res.json({
      success: true,
      route: result.rows[0],
    });
  } catch (error) {
    console.error("Get route details error:", error.message);
    res.status(500).json({
      success: false,
      message: "Failed to load route details.",
    });
  }
});

// ADMIN: Get all routes
app.get("/api/admin/routes", verifyAdmin, async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT * FROM public.routes
       ORDER BY id DESC`
    );

    res.json({
      success: true,
      routes: result.rows,
    });
  } catch (error) {
    console.error("Admin routes error:", error.message);
    res.status(500).json({
      success: false,
      message: "Failed to load routes.",
    });
  }
});

// ADMIN: Upload route image
app.post(
  "/api/admin/routes/upload",
  verifyAdmin,
  upload.single("image"),
  (req, res) => {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Please select an image.",
      });
    }

    res.status(201).json({
      success: true,
      image_path: `/uploads/${req.file.filename}`,
      message: "Route image uploaded successfully.",
    });
  }
);

// ADMIN: Add new route
app.post("/api/admin/routes", verifyAdmin, async (req, res) => {
  try {
    const {
      title,
      slug,
      image_path,
      description = "",
      is_active = true,
    } = req.body;

    if (!title?.trim() || !slug?.trim() || !image_path?.trim()) {
      return res.status(400).json({
        success: false,
        message: "Title, slug and image are required.",
      });
    }

    const result = await pool.query(
      `INSERT INTO public.routes
       (title, slug, image_path, description, is_active)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING *`,
      [
        title.trim(),
        slug.trim().toLowerCase(),
        image_path.trim(),
        description,
        is_active === true,
      ]
    );

    res.status(201).json({
      success: true,
      message: "Route added successfully.",
      route: result.rows[0],
    });
  } catch (error) {
    console.error("Add route error:", error.message);

    res.status(error.code === "23505" ? 409 : 500).json({
      success: false,
      message:
        error.code === "23505"
          ? "This route URL already exists."
          : "Failed to add route.",
    });
  }
});

// ADMIN: Update route
app.put("/api/admin/routes/:id", verifyAdmin, async (req, res) => {
  try {
    const id = Number(req.params.id);
    const {
      title,
      slug,
      image_path,
      description = "",
      is_active = true,
    } = req.body;

    if (!Number.isInteger(id) || id < 1) {
      return res.status(400).json({
        success: false,
        message: "Invalid route ID.",
      });
    }

    if (!title?.trim() || !slug?.trim() || !image_path?.trim()) {
      return res.status(400).json({
        success: false,
        message: "Title, slug and image are required.",
      });
    }

    const result = await pool.query(
      `UPDATE public.routes
       SET title = $1,
           slug = $2,
           image_path = $3,
           description = $4,
           is_active = $5,
           updated_at = NOW()
       WHERE id = $6
       RETURNING *`,
      [
        title.trim(),
        slug.trim().toLowerCase(),
        image_path.trim(),
        description,
        is_active === true,
        id,
      ]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({
        success: false,
        message: "Route not found.",
      });
    }

    res.json({
      success: true,
      message: "Route updated successfully.",
      route: result.rows[0],
    });
  } catch (error) {
    console.error("Update route error:", error.message);

    res.status(error.code === "23505" ? 409 : 500).json({
      success: false,
      message:
        error.code === "23505"
          ? "This route URL already exists."
          : "Failed to update route.",
    });
  }
});

// ADMIN: Delete route
app.delete("/api/admin/routes/:id", verifyAdmin, async (req, res) => {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id < 1) {
      return res.status(400).json({
        success: false,
        message: "Invalid route ID.",
      });
    }

    const result = await pool.query(
      `DELETE FROM public.routes
       WHERE id = $1
       RETURNING id, image_path`,
      [id]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({
        success: false,
        message: "Route not found.",
      });
    }

    const imagePath = result.rows[0].image_path;

    if (imagePath?.startsWith("/uploads/")) {
      const filePath = path.join(
        uploadDir,
        path.basename(imagePath)
      );

      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
    }

    res.json({
      success: true,
      message: "Route deleted successfully.",
    });
  } catch (error) {
    console.error("Delete route error:", error.message);
    res.status(500).json({
      success: false,
      message: "Failed to delete route.",
    });
  }
});


const PORT = Number(process.env.PORT || 5000);

app.listen(PORT, () => {
  console.log(`Backend running at http://localhost:${PORT}`);
});
